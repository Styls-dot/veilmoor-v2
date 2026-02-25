// Static game data mirroring server/gameData.js

export const ACTIONS = {
  mining: [
    { id: 'copper_rock',      name: 'Copper Rock',      reqLevel: 1,  xp: 17.5, duration: 3,  drop: 'copper_ore',      crystal: 'veil_crystal', crystalChance: 0.001,  skill: 'mining' },
    { id: 'tin_rock',         name: 'Tin Rock',          reqLevel: 1,  xp: 17.5, duration: 3,  drop: 'tin_ore',         crystal: 'veil_crystal', crystalChance: 0.001,  skill: 'mining' },
    { id: 'iron_rock',        name: 'Iron Rock',         reqLevel: 15, xp: 35,   duration: 5,  drop: 'iron_ore',        crystal: 'veil_crystal', crystalChance: 0.002,  skill: 'mining' },
    { id: 'silver_rock',      name: 'Silver Rock',       reqLevel: 20, xp: 40,   duration: 5,  drop: 'silver_ore',      crystal: 'veil_crystal', crystalChance: 0.003,  skill: 'mining' },
    { id: 'coal_rock',        name: 'Coal Rock',         reqLevel: 30, xp: 50,   duration: 6,  drop: 'coal',            crystal: 'veil_crystal', crystalChance: 0.004,  skill: 'mining' },
    { id: 'gold_rock',        name: 'Gold Rock',         reqLevel: 40, xp: 65,   duration: 7,  drop: 'gold_ore',        crystal: 'veil_crystal', crystalChance: 0.005,  skill: 'mining' },
    { id: 'ashveil_rock',  name: 'Ashveil Rock',  reqLevel: 55, xp: 80,  duration: 8,  drop: 'ashveil_ore',  crystal: 'veil_crystal', crystalChance: 0.0075, skill: 'mining' },
    { id: 'thornite_rock', name: 'Thornite Rock', reqLevel: 70, xp: 95,  duration: 9,  drop: 'thornite_ore', crystal: 'veil_crystal', crystalChance: 0.01,   skill: 'mining' },
    { id: 'morvite_rock',  name: 'Morvite Rock',  reqLevel: 85, xp: 125, duration: 12, drop: 'morvite_ore',  crystal: 'veil_crystal', crystalChance: 0.015,  skill: 'mining' },
    { id: 'voidstone_rock',name: 'Voidstone Rock',reqLevel: 95, xp: 150, duration: 15, drop: 'voidstone_ore',crystal: 'veil_crystal', crystalChance: 0.02,   skill: 'mining' },
  ],
  woodcutting: [
    { id: 'oak_tree',    name: 'Oak Tree',    reqLevel: 1,  xp: 25,   duration: 4, drop: 'oak_logs',    skill: 'woodcutting' },
    { id: 'willow_tree', name: 'Willow Tree', reqLevel: 20, xp: 67.5, duration: 5, drop: 'willow_logs', skill: 'woodcutting' },
  ],
  fishing: [
    { id: 'shrimp_spot', name: 'Shrimp Spot', reqLevel: 1,  xp: 10, duration: 4, drop: 'raw_shrimps', skill: 'fishing' },
    { id: 'trout_spot',  name: 'Trout Spot',  reqLevel: 20, xp: 50, duration: 5, drop: 'raw_trout',   skill: 'fishing' },
  ],
  cooking: [
    { id: 'cook_shrimps', name: 'Cook Shrimps', reqLevel: 1,  xp: 30, duration: 2,   input: 'raw_shrimps', drop: 'shrimps', skill: 'cooking' },
    { id: 'cook_trout',   name: 'Cook Trout',   reqLevel: 15, xp: 70, duration: 2.5, input: 'raw_trout',   drop: 'trout',   skill: 'cooking' },
  ],
  smithing: [
    { id: 'bronze_bar', name: 'Bronze Bar', reqLevel: 1,  xp: 6.25, duration: 2.5, input: 'copper_ore', drop: 'bronze_bar', skill: 'smithing' },
    { id: 'iron_bar',   name: 'Iron Bar',   reqLevel: 15, xp: 12.5, duration: 3,   input: 'iron_ore',   drop: 'iron_bar',   skill: 'smithing' },
  ],
  combat: [
    { id: 'rat',         name: 'Rat',         reqLevel: 1, xp: 5,   duration: 2,  hp: 8,   attack: 1,  strength: 1,  defence: 0,  goldMin: 0,   goldMax: 1   },
    { id: 'goblin',      name: 'Goblin',      reqLevel: 1, xp: 13,  duration: 3,  hp: 25,  attack: 1,  strength: 1,  defence: 1,  goldMin: 1,   goldMax: 3   },
    { id: 'skeleton',    name: 'Skeleton',    reqLevel: 1, xp: 40,  duration: 4,  hp: 35,  attack: 3,  strength: 3,  defence: 2,  goldMin: 3,   goldMax: 8   },
    { id: 'guard',       name: 'Guard',       reqLevel: 1, xp: 58,  duration: 4,  hp: 22,  attack: 5,  strength: 5,  defence: 5,  goldMin: 5,   goldMax: 15  },
    { id: 'dark_wizard', name: 'Dark Wizard', reqLevel: 1, xp: 75,  duration: 4,  hp: 30,  attack: 7,  strength: 7,  defence: 3,  goldMin: 10,  goldMax: 25  },
    { id: 'bandit',      name: 'Bandit',      reqLevel: 1, xp: 120, duration: 5,  hp: 55,  attack: 10, strength: 10, defence: 8,  goldMin: 15,  goldMax: 40  },
    { id: 'knight',      name: 'Knight',      reqLevel: 1, xp: 200, duration: 6,  hp: 80,  attack: 15, strength: 15, defence: 15, goldMin: 30,  goldMax: 70  },
    { id: 'ogre',        name: 'Ogre',        reqLevel: 1, xp: 320, duration: 7,  hp: 120, attack: 20, strength: 25, defence: 12, goldMin: 55,  goldMax: 110 },
    { id: 'troll',       name: 'Troll',       reqLevel: 1, xp: 460, duration: 8,  hp: 175, attack: 28, strength: 30, defence: 20, goldMin: 90,  goldMax: 160 },
    { id: 'vampire',     name: 'Vampire',     reqLevel: 1, xp: 650, duration: 10, hp: 220, attack: 32, strength: 32, defence: 30, goldMin: 110, goldMax: 220 },
    { id: 'voidborn',    name: 'Voidborn',    reqLevel: 1, xp: 950, duration: 12, hp: 320, attack: 42, strength: 42, defence: 40, goldMin: 160, goldMax: 320 },
  ],
};

export const ITEMS = {
  copper_ore:      { id: 'copper_ore',      name: 'Copper Ore' },
  tin_ore:         { id: 'tin_ore',         name: 'Tin Ore' },
  iron_ore:        { id: 'iron_ore',        name: 'Iron Ore' },
  silver_ore:      { id: 'silver_ore',      name: 'Silver Ore' },
  coal:            { id: 'coal',            name: 'Coal' },
  gold_ore:        { id: 'gold_ore',        name: 'Gold Ore' },
  ashveil_ore:  { id: 'ashveil_ore',  name: 'Ashveil Ore' },
  thornite_ore: { id: 'thornite_ore', name: 'Thornite Ore' },
  morvite_ore:  { id: 'morvite_ore',  name: 'Morvite Ore' },
  voidstone_ore:{ id: 'voidstone_ore',name: 'Voidstone Ore' },
  veil_crystal:    { id: 'veil_crystal',    name: 'Veil Crystal',    crystal: true },
  oak_logs:        { id: 'oak_logs',        name: 'Oak Logs' },
  willow_logs:     { id: 'willow_logs',     name: 'Willow Logs' },
  raw_shrimps:     { id: 'raw_shrimps',     name: 'Raw Shrimps' },
  raw_trout:       { id: 'raw_trout',       name: 'Raw Trout' },
  shrimps:         { id: 'shrimps',         name: 'Shrimps' },
  trout:           { id: 'trout',           name: 'Trout' },
  bronze_bar:      { id: 'bronze_bar',      name: 'Bronze Bar' },
  iron_bar:        { id: 'iron_bar',        name: 'Iron Bar' },
};

export const WEAPON_TYPES = {
  dagger: { id: 'dagger', name: 'Dagger', attackSpeed: 1.8 },
  sword:  { id: 'sword',  name: 'Sword',  attackSpeed: 2.4 },
  spear:  { id: 'spear',  name: 'Spear',  attackSpeed: 3.2 },
};

// ── Weapon damage formulas (mirrors server/game/weapons.js) ──────────────────

export const TYPE_BASE_DPS = {
  dagger: 5,
  sword:  6,
  spear:  7,
};

export const RARITY_DPS_MULT = {
  common:     1.00,
  rare:       1.25,
  epic:       1.60,
  legendary:  2.10,
  legendary1: 2.80,
  legendary2: 3.70,
  legendary3: 5.00,
};

export const SHINE_DPS_MULT = {
  shine1: 1.20,
  shine2: 1.50,
  shine3: 2.00,
  shine4: 3.00,
  shine5: 5.00,
};

export const FIST_DPS     = 2.0;
export const MAX_KILL_SEC = 15.0;

export function computeWeaponDPS(weapon) {
  const base  = TYPE_BASE_DPS[weapon.weaponType] || 6;
  const tier  = weapon.levelTier / 5;
  const rMult = RARITY_DPS_MULT[weapon.rarity] || 1;
  const sMult = SHINE_DPS_MULT[weapon.shine] || 1;
  return base * tier * rMult * sMult;
}

export function computeDamageRange(weapon) {
  const dps    = computeWeaponDPS(weapon);
  const avgDmg = dps * weapon.attackSpeed;
  return {
    min: Math.max(1, Math.floor(avgDmg * 0.5)),
    max: Math.ceil(avgDmg * 1.5),
  };
}

export function computeHitChance(playerAttackLevel, monsterDefence) {
  const atk = playerAttackLevel || 1;
  const def = monsterDefence    || 1;
  return Math.min(1.0, 0.40 + 0.60 * (atk / (atk + def)));
}

export function computeKillTime(monsterHp, monsterDefence, equippedWeapon, playerAttackLevel) {
  const hitChance = computeHitChance(playerAttackLevel, monsterDefence);
  if (!equippedWeapon) {
    return Math.min(monsterHp / (FIST_DPS * hitChance), MAX_KILL_SEC);
  }
  const avgDmgPerSwing = computeWeaponDPS(equippedWeapon) * equippedWeapon.attackSpeed;
  const effectiveDmg   = avgDmgPerSwing * hitChance;
  const swings         = Math.ceil(monsterHp / effectiveDmg);
  return swings * equippedWeapon.attackSpeed;
}

// Rarity sort weight (higher = rarer = shown first)
export const RARITY_WEIGHT = {
  legendary3: 7,
  legendary2: 6,
  legendary1: 5,
  legendary:  4,
  epic:       3,
  rare:       2,
  common:     1,
};

// Shine sort weight (higher = rarer = shown first; null = 0)
export const SHINE_WEIGHT = {
  shine5: 5,
  shine4: 4,
  shine3: 3,
  shine2: 2,
  shine1: 1,
};

export const SKILL_ORDER = ['mining', 'woodcutting', 'smithing', 'fishing', 'cooking', 'attack', 'strength', 'defence', 'hitpoints'];

export function getActionData(actionType, actionTarget) {
  const list = ACTIONS[actionType];
  if (!list) return null;
  return list.find(a => a.id === actionTarget) || null;
}
