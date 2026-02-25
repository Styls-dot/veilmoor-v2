'use strict';

/**
 * Basic sanity tests for the weapon system.
 * Run with: node server/game/weapons.test.js
 */

const { rollRarity, rollShine, rollTier, getLevelTier,
        generateWeaponDrop, RARITY_PROBS, SHINE_PROBS, SHINE_GATE } = require('./weapons');
const { seededRng } = require('./rng');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(`  ✗ ${label}`);
    failed++;
  }
}

// ── 1. Rarity roll returns a valid tier ───────────────────────
console.log('\n[1] Rarity rolls — valid tier & probability structure');
{
  const validTiers = new Set(Object.keys(RARITY_PROBS));
  const rng = seededRng('test-rarity');

  const counts = {};
  const N = 100_000;
  for (let i = 0; i < N; i++) {
    const t = rollRarity(rng);
    assert(validTiers.has(t), `rollRarity returns valid tier: ${t}`);
    counts[t] = (counts[t] || 0) + 1;
    if (i > 0) break; // only assert per-call once
  }

  // Full distribution run
  const dist = {};
  const rng2 = seededRng('test-rarity-dist');
  for (let i = 0; i < N; i++) {
    const t = rollRarity(rng2);
    dist[t] = (dist[t] || 0) + 1;
  }

  assert((dist.common || 0) > (dist.rare || 0), 'common > rare in distribution');
  assert((dist.rare || 0) > (dist.epic || 0), 'rare > epic in distribution');
  assert((dist.epic || 0) > (dist.legendary || 0), 'epic > legendary in distribution');
  assert((dist.legendary3 || 0) <= 5, `legendary3 is extremely rare (got ${dist.legendary3 || 0} / ${N})`);
}

// ── 2. Shine roll respects the 10% gate ───────────────────────
console.log('\n[2] Shine rolls — gate + valid tiers');
{
  const validShines = new Set(Object.keys(SHINE_PROBS));
  const rng = seededRng('test-shine');
  let shineCount = 0;
  const N = 50_000;

  for (let i = 0; i < N; i++) {
    const s = rollShine(rng);
    if (s !== null) {
      shineCount++;
      assert(validShines.has(s), `rollShine returns valid tier: ${s}`);
      if (i > 5) break; // only assert per-call a few times
    }
  }

  // Full gate check
  let gate = 0;
  const rng2 = seededRng('test-shine-gate');
  for (let i = 0; i < N; i++) {
    if (rollShine(rng2) !== null) gate++;
  }
  const gateRate = gate / N;
  assert(gateRate > 0.07 && gateRate < 0.13,
    `Shine gate rate ~10% (got ${(gateRate * 100).toFixed(1)}%)`);

  // shine1 should dominate among shines
  const shineDist = {};
  const rng3 = seededRng('test-shine-dist');
  for (let i = 0; i < N; i++) {
    const s = rollShine(rng3);
    if (s) shineDist[s] = (shineDist[s] || 0) + 1;
  }
  assert((shineDist.shine1 || 0) > (shineDist.shine5 || 0),
    'shine1 more common than shine5');
}

// ── 3. Level tier clamping ─────────────────────────────────────
console.log('\n[3] Weapon level tier calculation');
{
  assert(getLevelTier(1)   === 5,   'monsterLevel 1 → tier 5 (minimum clamp)');
  assert(getLevelTier(3)   === 5,   'monsterLevel 3 → tier 5');
  assert(getLevelTier(5)   === 5,   'monsterLevel 5 → tier 5');
  assert(getLevelTier(7)   === 5,   'monsterLevel 7 → tier 5');
  assert(getLevelTier(10)  === 10,  'monsterLevel 10 → tier 10');
  assert(getLevelTier(25)  === 25,  'monsterLevel 25 → tier 25');
  assert(getLevelTier(29)  === 25,  'monsterLevel 29 → tier 25');
  assert(getLevelTier(100) === 100, 'monsterLevel 100 → tier 100');
  assert(getLevelTier(150) === 100, 'monsterLevel 150 → tier 100 (max clamp)');
}

// ── 4. generateWeaponDrop output shape ────────────────────────
console.log('\n[4] generateWeaponDrop — output shape & derived fields');
{
  const rng = seededRng('test-gen');
  const w   = generateWeaponDrop(15, rng);

  assert(typeof w.weaponType   === 'string',  'has weaponType string');
  assert(typeof w.levelTier    === 'number',  'has levelTier number');
  assert(typeof w.minLevel     === 'number',  'has minLevel number');
  assert(typeof w.maxLevel     === 'number',  'has maxLevel number');
  assert(typeof w.rarity       === 'string',  'has rarity string');
  assert(w.shine === null || typeof w.shine === 'string', 'shine is null or string');
  assert(typeof w.attackSpeed  === 'number',  'has attackSpeed number');
  assert(w.minLevel === w.levelTier,          'minLevel === levelTier');
  assert(w.maxLevel === w.levelTier + 4,      'maxLevel === levelTier + 4');
}

// ── 5. Seeded reproducibility ─────────────────────────────────
console.log('\n[5] Seeded RNG reproducibility');
{
  const seed   = 'reproduce-me';
  const drop1  = generateWeaponDrop(20, seededRng(seed));
  const drop2  = generateWeaponDrop(20, seededRng(seed));

  assert(drop1.weaponType === drop2.weaponType, 'same weaponType with same seed');
  assert(drop1.rarity     === drop2.rarity,     'same rarity with same seed');
  assert(drop1.shine      === drop2.shine,      'same shine with same seed');
  assert(drop1.levelTier  === drop2.levelTier,  'same levelTier with same seed');
}

// ── Summary ───────────────────────────────────────────────────
console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
