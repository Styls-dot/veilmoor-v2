'use strict';

const crypto = require('crypto');
const db     = require('../db/database');
const { productionRng } = require('./rng');

// ─────────────────────────────────────────────────────────────────────────────
// TUNABLE CONSTANTS — change these to adjust the drop economy.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rarity tier drop probabilities.
 * Evaluated as cumulative thresholds — order matters (common first).
 * Must sum to ≤ 1.0.
 */
const RARITY_PROBS = {
  common:     0.80,
  rare:       0.18,
  epic:       0.019,
  legendary:  0.0009,
  legendary1: 0.00009,
  legendary2: 0.000009,
  legendary3: 0.000001,
};

/**
 * Probability that a dropped weapon has ANY shine at all.
 * Applied as an independent first gate before rolling shine tier.
 */
const SHINE_GATE = 0.10;

/**
 * Shine tier probabilities — only rolled if SHINE_GATE passes.
 * Must sum to ≤ 1.0.
 */
const SHINE_PROBS = {
  shine1: 0.80,
  shine2: 0.15,
  shine3: 0.04,
  shine4: 0.009,
  shine5: 0.001,
};

// ─────────────────────────────────────────────────────────────────────────────
// DAMAGE CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Base DPS at level-tier 5, common rarity, no shine.
 * Spear is highest per-swing but slowest; dagger is lowest per-swing but fastest.
 * All three types have roughly equal DPS at the same tier/rarity.
 */
const TYPE_BASE_DPS = {
  dagger: 5,   // ×1.8s swing = 9 avg dmg
  sword:  6,   // ×2.4s swing = 14.4 avg dmg
  spear:  7,   // ×3.2s swing = 22.4 avg dmg
};

/**
 * Rarity multiplier applied to DPS.
 * Each tier is roughly ×1.3 the previous.
 */
const RARITY_DPS_MULT = {
  common:     1.00,
  rare:       1.25,
  epic:       1.60,
  legendary:  2.10,
  legendary1: 2.80,
  legendary2: 3.70,
  legendary3: 5.00,
};

/**
 * Shine multiplier applied on top of rarity.
 * Intentionally large — shine is extremely rare and should feel it.
 */
const SHINE_DPS_MULT = {
  shine1: 1.20,   // +20%
  shine2: 1.50,   // +50%
  shine3: 2.00,   // ×2
  shine4: 3.00,   // ×3
  shine5: 5.00,   // ×5  (as powerful as legendary3 rarity alone)
};

const FIST_DPS     = 2.0;   // Unarmed — very slow combat
const MAX_KILL_SEC = 15.0;  // Hard cap for unarmed combat

/**
 * Total DPS for a given weapon instance.
 */
function computeWeaponDPS(weapon) {
  const base  = TYPE_BASE_DPS[weapon.weaponType] || 6;
  const tier  = weapon.levelTier / 5;
  const rMult = RARITY_DPS_MULT[weapon.rarity] || 1;
  const sMult = SHINE_DPS_MULT[weapon.shine] || 1;
  return base * tier * rMult * sMult;
}

/**
 * Min/max damage per swing for display purposes.
 * Average damage = DPS × attackSpeed; spread is ±50% around average.
 */
function computeDamageRange(weapon) {
  const dps    = computeWeaponDPS(weapon);
  const avgDmg = dps * weapon.attackSpeed;
  return {
    min: Math.max(1, Math.floor(avgDmg * 0.5)),
    max: Math.ceil(avgDmg * 1.5),
  };
}

/**
 * Hit chance based on player attack level vs monster defence.
 * Returns a value in [0.40, 1.0].
 */
function computeHitChance(playerAttackLevel, monsterDefence) {
  const atk = playerAttackLevel || 1;
  const def = monsterDefence    || 1;
  return Math.min(1.0, 0.40 + 0.60 * (atk / (atk + def)));
}

/**
 * How many seconds a kill takes, factoring in miss chance.
 *
 * With a weapon: tick-based — each swing happens every attackSpeed seconds.
 *   effectiveDmg = avgDmgPerSwing × hitChance
 *   swingsNeeded = ceil(monsterHp / effectiveDmg)
 *   killTime     = swingsNeeded × attackSpeed
 *
 * Unarmed: continuous DPS model capped at MAX_KILL_SEC.
 */
function computeKillTime(monsterHp, monsterDefence, equippedWeapon, playerAttackLevel) {
  const hitChance = computeHitChance(playerAttackLevel, monsterDefence);
  if (!equippedWeapon) {
    return Math.min(monsterHp / (FIST_DPS * hitChance), MAX_KILL_SEC);
  }
  const avgDmgPerSwing = computeWeaponDPS(equippedWeapon) * equippedWeapon.attackSpeed;
  const effectiveDmg   = avgDmgPerSwing * hitChance;
  const swings         = Math.ceil(monsterHp / effectiveDmg);
  return swings * equippedWeapon.attackSpeed;
}

// ─────────────────────────────────────────────────────────────────────────────
// WEAPON DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────

const WEAPON_TYPES = {
  dagger: { id: 'dagger', name: 'Dagger', attackSpeed: 1.8 },
  sword:  { id: 'sword',  name: 'Sword',  attackSpeed: 2.4 },
  spear:  { id: 'spear',  name: 'Spear',  attackSpeed: 3.2 },
};

const WEAPON_TYPE_KEYS = Object.keys(WEAPON_TYPES); // ['dagger','sword','spear']

// ─────────────────────────────────────────────────────────────────────────────
// ROLL HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Roll a tier from a { name: probability } map using cumulative thresholds.
 * Falls back to the last entry on float rounding edge cases.
 */
function rollTier(probs, rng) {
  const r = rng();
  let cum = 0;
  const entries = Object.entries(probs);
  for (const [tier, prob] of entries) {
    cum += prob;
    if (r < cum) return tier;
  }
  return entries[entries.length - 1][0];
}

/** Roll a rarity tier string. */
function rollRarity(rng) {
  return rollTier(RARITY_PROBS, rng);
}

/**
 * Roll shine: first checks the 10% gate, then rolls a tier.
 * Returns a shine tier string, or null if no shine.
 */
function rollShine(rng) {
  if (rng() >= SHINE_GATE) return null;
  return rollTier(SHINE_PROBS, rng);
}

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL TIER MATH
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Return the weapon level tier for a given monster level.
 * Rules: nearest lower multiple of 5, clamped to [5, 100].
 */
function getLevelTier(monsterLevel) {
  const raw = Math.floor(monsterLevel / 5) * 5;
  return Math.max(5, Math.min(100, raw || 5));
}

// ─────────────────────────────────────────────────────────────────────────────
// WEAPON DROP GENERATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generate a weapon drop descriptor (pure data, no DB write).
 *
 * @param {number}   monsterLevel
 * @param {Function} [rng]  - () => float in [0,1).  Defaults to Math.random.
 *                            Pass seededRng(seed) for reproducible results.
 * @returns {{ weaponType, levelTier, minLevel, maxLevel, rarity, shine, attackSpeed }}
 */
function generateWeaponDrop(monsterLevel, rng = productionRng()) {
  const idx        = Math.floor(rng() * WEAPON_TYPE_KEYS.length);
  const weaponType = WEAPON_TYPE_KEYS[idx];
  const levelTier  = getLevelTier(monsterLevel);
  const rarity     = rollRarity(rng);
  const shine      = rollShine(rng);

  return {
    weaponType,
    levelTier,
    minLevel:    levelTier,
    maxLevel:    levelTier + 4,
    rarity,
    shine,
    attackSpeed: WEAPON_TYPES[weaponType].attackSpeed,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PERSISTENCE
// ─────────────────────────────────────────────────────────────────────────────

// Lazy-initialised prepared statements (avoids errors if the table doesn't
// exist yet at module load time, e.g. when running unit tests).
let _insert   = null;
let _selectAll = null;
let _saveBatch = null;

function getInsert() {
  if (!_insert) {
    _insert = db.prepare(`
      INSERT INTO weapon_instances
        (id, player_id, weapon_type, level_tier, min_level, max_level,
         rarity, shine, attack_speed, created_at)
      VALUES
        (@id, @playerId, @weaponType, @levelTier, @minLevel, @maxLevel,
         @rarity, @shine, @attackSpeed, strftime('%Y-%m-%dT%H:%M:%SZ','now'))
    `);
  }
  return _insert;
}

function getSelectAll() {
  if (!_selectAll) {
    _selectAll = db.prepare(`
      SELECT id,
             weapon_type  AS weaponType,
             level_tier   AS levelTier,
             min_level    AS minLevel,
             max_level    AS maxLevel,
             rarity,
             shine,
             attack_speed AS attackSpeed,
             created_at   AS createdAt
      FROM   weapon_instances
      WHERE  player_id = ?
      ORDER  BY created_at DESC
    `);
  }
  return _selectAll;
}

/**
 * Write a weapon drop to the DB and return the full instance (with id).
 */
function saveWeaponInstance(playerId, drop) {
  const id = crypto.randomUUID();
  getInsert().run({ id, playerId, ...drop });
  return { id, playerId, ...drop };
}

/**
 * Save multiple weapon instances inside a single SQLite transaction.
 * Returns array of saved instances (each with id).
 */
function saveWeaponsBatch(playerId, drops) {
  if (!_saveBatch) {
    _saveBatch = db.transaction((pid, ds) => ds.map(d => saveWeaponInstance(pid, d)));
  }
  return _saveBatch(playerId, drops);
}

/**
 * Fetch all weapon instances for a player, newest first.
 */
function getPlayerWeapons(playerId) {
  return getSelectAll().all(playerId);
}

// ─────────────────────────────────────────────────────────────────────────────
// ACTIVITY LOG FORMATTING
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Format a weapon instance into an activity log string.
 * "+1 Sword (Lv 25) [epic, shine3]"  or  "+1 Dagger (Lv 10) [rare]"
 */
function formatWeaponLogEntry(weapon) {
  const name     = WEAPON_TYPES[weapon.weaponType].name;
  const shineTag = weapon.shine ? `, ${weapon.shine}` : '';
  return `+1 ${name} (Lv ${weapon.levelTier}) [${weapon.rarity}${shineTag}]`;
}

module.exports = {
  RARITY_PROBS,
  SHINE_GATE,
  SHINE_PROBS,
  WEAPON_TYPES,
  TYPE_BASE_DPS,
  RARITY_DPS_MULT,
  SHINE_DPS_MULT,
  FIST_DPS,
  MAX_KILL_SEC,
  rollRarity,
  rollShine,
  rollTier,
  getLevelTier,
  generateWeaponDrop,
  saveWeaponInstance,
  saveWeaponsBatch,
  getPlayerWeapons,
  formatWeaponLogEntry,
  computeWeaponDPS,
  computeDamageRange,
  computeHitChance,
  computeKillTime,
};
