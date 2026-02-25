const db = require('../db/database');
const { getActionData } = require('../gameData');
const { generateWeaponDrop, saveWeaponsBatch, formatWeaponLogEntry, computeKillTime } = require('./weapons');
const { seededRng, productionRng } = require('./rng');

const MAX_OFFLINE_SECONDS = 8 * 60 * 60; // 8 hours cap

// Level 100+ softcap: each level's XP increment grows ~10% per level above 99.
function xpForLevel(level) {
  let xp = 0;
  for (let l = 1; l < level; l++) {
    let increment = Math.floor(l + 300 * Math.pow(2, l / 7));
    if (l >= 100) {
      increment = Math.floor(increment * Math.pow(1.1, l - 99));
    }
    xp += increment;
  }
  return Math.floor(xp / 4);
}

function levelFromXp(xp) {
  for (let lvl = 1; lvl <= 500; lvl++) {
    if (xp < xpForLevel(lvl + 1)) return lvl;
  }
  return 500;
}

function getSkillXp(playerId, skillName) {
  const row = db.prepare('SELECT xp FROM skills WHERE player_id = ? AND skill_name = ?').get(playerId, skillName);
  return row ? row.xp : 0;
}

function addSkillXp(playerId, skillName, amount) {
  db.prepare(`
    INSERT INTO skills (player_id, skill_name, xp)
    VALUES (?, ?, ?)
    ON CONFLICT(player_id, skill_name) DO UPDATE SET xp = xp + excluded.xp
  `).run(playerId, skillName, amount);
}

function addInventoryItem(playerId, itemId, quantity) {
  db.prepare(`
    INSERT INTO inventory (player_id, item_id, quantity)
    VALUES (?, ?, ?)
    ON CONFLICT(player_id, item_id) DO UPDATE SET quantity = quantity + excluded.quantity
  `).run(playerId, itemId, quantity);
}

function removeInventoryItem(playerId, itemId, quantity) {
  const row = db.prepare('SELECT quantity FROM inventory WHERE player_id = ? AND item_id = ?').get(playerId, itemId);
  if (!row || row.quantity < quantity) return false;
  db.prepare('UPDATE inventory SET quantity = quantity - ? WHERE player_id = ? AND item_id = ?')
    .run(quantity, playerId, itemId);
  return true;
}

function simulateCombat(playerId, monster, actionsCompleted, rng, equippedWeapon) {
  // Each "action" = one full kill cycle
  const xpGained = actionsCompleted * monster.xp;
  const goldGained = actionsCompleted * (
    Math.floor(Math.random() * (monster.goldMax - monster.goldMin + 1)) + monster.goldMin
  );

  // Award XP split across attack, strength, defence, hitpoints
  addSkillXp(playerId, 'attack',    xpGained * 0.25);
  addSkillXp(playerId, 'strength',  xpGained * 0.25);
  addSkillXp(playerId, 'defence',   xpGained * 0.25);
  addSkillXp(playerId, 'hitpoints', xpGained * 0.25);

  db.prepare('UPDATE players SET gold = gold + ? WHERE id = ?').run(goldGained, playerId);

  // ── Weapon drops ───────────────────────────────────────────────
  const dropsChance = monster.weaponDropChance || 0;
  const weaponDrops = [];
  if (dropsChance > 0) {
    const roll = rng || productionRng();
    for (let i = 0; i < actionsCompleted; i++) {
      if (roll() < dropsChance) {
        weaponDrops.push(generateWeaponDrop(monster.monsterLevel || 5, roll));
      }
    }
    if (weaponDrops.length > 0) {
      saveWeaponsBatch(playerId, weaponDrops);
    }
  }

  return {
    xpGained,
    goldGained,
    weaponDrops: weaponDrops.map(formatWeaponLogEntry),
  };
}

function processOfflineProgress(playerId) {
  const action = db.prepare('SELECT * FROM current_action WHERE player_id = ?').get(playerId);
  if (!action) return null;

  const actionData = getActionData(action.action_type, action.action_target);
  if (!actionData) return null;

  const now = Date.now();
  // Normalize to ISO UTC: SQLite CURRENT_TIMESTAMP gives 'YYYY-MM-DD HH:MM:SS' (UTC, no Z)
  // which JS parses as local time — append Z to force UTC interpretation
  const raw = action.started_at;
  const normalized = raw.includes('Z') || raw.includes('+') ? raw : raw.replace(' ', 'T') + 'Z';
  const startedAt = new Date(normalized).getTime();
  let elapsed = (now - startedAt) / 1000; // seconds

  // Cap at 8 hours
  if (elapsed > MAX_OFFLINE_SECONDS) elapsed = MAX_OFFLINE_SECONDS;

  // For combat: kill time depends on equipped weapon
  let tickDuration = actionData.duration;
  let equippedWeapon = null;
  if (action.action_type === 'combat') {
    equippedWeapon = db.prepare(`
      SELECT wi.weapon_type AS weaponType, wi.level_tier AS levelTier,
             wi.rarity, wi.shine, wi.attack_speed AS attackSpeed
      FROM   player_equipment pe
      JOIN   weapon_instances wi ON wi.id = pe.item_id
      WHERE  pe.player_id = ? AND pe.slot = 'weapon'
    `).get(playerId);
    const attackXp    = getSkillXp(playerId, 'attack');
    const attackLevel = levelFromXp(attackXp);
    tickDuration = computeKillTime(actionData.hp, actionData.defence || 0, equippedWeapon, attackLevel);
  }

  if (elapsed < tickDuration) return null;

  const actionsCompleted = Math.floor(elapsed / tickDuration);
  if (actionsCompleted <= 0) return null;

  const gains = {};

  if (action.action_type === 'combat') {
    const rng = seededRng(`${playerId}:${action.started_at}`);
    const result = simulateCombat(playerId, actionData, actionsCompleted, rng, equippedWeapon);
    gains.xp          = result.xpGained;
    gains.gold         = result.goldGained;
    gains.skill        = 'combat';
    gains.weaponDrops  = result.weaponDrops;
  } else if (action.action_type === 'cooking' || action.action_type === 'smithing') {
    // Consume input items, produce output
    const canProduce = removeInventoryItem(playerId, actionData.input, actionsCompleted);
    if (canProduce) {
      addInventoryItem(playerId, actionData.drop, actionsCompleted);
      addSkillXp(playerId, action.action_type, actionsCompleted * actionData.xp);
      gains.xp = actionsCompleted * actionData.xp;
      gains.skill = action.action_type;
      gains.items = { [actionData.drop]: actionsCompleted };
    } else {
      // Produce as many as we have inputs for
      const inputRow = db.prepare('SELECT quantity FROM inventory WHERE player_id = ? AND item_id = ?')
        .get(playerId, actionData.input);
      const available = inputRow ? inputRow.quantity : 0;
      if (available > 0) {
        removeInventoryItem(playerId, actionData.input, available);
        addInventoryItem(playerId, actionData.drop, available);
        addSkillXp(playerId, action.action_type, available * actionData.xp);
        gains.xp = available * actionData.xp;
        gains.skill = action.action_type;
        gains.items = { [actionData.drop]: available };
      }
    }
  } else {
    // Mining, woodcutting, fishing
    addInventoryItem(playerId, actionData.drop, actionsCompleted);
    addSkillXp(playerId, action.action_type, actionsCompleted * actionData.xp);
    gains.xp = actionsCompleted * actionData.xp;
    gains.skill = action.action_type;
    gains.items = { [actionData.drop]: actionsCompleted };

    // Crystal RNG: roll once per completed action
    if (actionData.crystal && actionData.crystalChance) {
      let crystalCount = 0;
      for (let i = 0; i < actionsCompleted; i++) {
        if (Math.random() < actionData.crystalChance) crystalCount++;
      }
      if (crystalCount > 0) {
        addInventoryItem(playerId, actionData.crystal, crystalCount);
        gains.items[actionData.crystal] = crystalCount;
      }
    }
  }

  // Advance started_at by the completed ticks (use actual tick duration for combat)
  const newStartedAt = new Date(startedAt + actionsCompleted * tickDuration * 1000).toISOString();
  db.prepare('UPDATE current_action SET started_at = ? WHERE player_id = ?')
    .run(newStartedAt, playerId);

  // Update last_seen
  db.prepare('UPDATE players SET last_seen = CURRENT_TIMESTAMP WHERE id = ?').run(playerId);

  return gains;
}

module.exports = { processOfflineProgress, levelFromXp, xpForLevel, addSkillXp, addInventoryItem };
