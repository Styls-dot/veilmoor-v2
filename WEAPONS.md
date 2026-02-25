# Weapons — Veilmoor

## Overview

Weapons are non-stackable items that drop from monster kills during combat.
Each weapon instance is unique: it has a type, a level tier, a rarity, and an optional shine.

---

## Weapon Types

| Type   | Attack Speed | Style           |
|--------|-------------|-----------------|
| Dagger | 1.8 s       | Fast, light     |
| Sword  | 2.4 s       | Balanced        |
| Spear  | 3.2 s       | Slow, reach     |

Attack speed is the only stat that differs between types. Rarity and shine are independent.

---

## Level Tiers

Weapons exist in bands of 5 levels: 5, 10, 15, … up to 100.

**Rule:** weapon tier = `max(5, min(100, floor(monsterLevel / 5) * 5))`

| Monster Level | Weapon Tier | Min Level | Max Level |
|---------------|-------------|-----------|-----------|
| 1–4           | 5           | 5         | 9         |
| 5–9           | 5           | 5         | 9         |
| 10–14         | 10          | 10        | 14        |
| 25–29         | 25          | 25        | 29        |
| 100+          | 100         | 100       | 104       |

---

## Rarity System

Rarity is rolled on every weapon drop using cumulative probability thresholds.

| Tier        | Default Probability | ~1 in X drops |
|-------------|--------------------:|---------------|
| common      | 80.0000%            | 1.25          |
| rare        | 18.0000%            | 5.6           |
| epic        |  1.9000%            | 53            |
| legendary   |  0.0900%            | 1,111         |
| legendary1  |  0.0090%            | 11,111        |
| legendary2  |  0.0009%            | 111,111       |
| legendary3  |  0.0001%            | 1,000,000     |

### Tuning

Edit `RARITY_PROBS` in `server/game/weapons.js`:

```js
const RARITY_PROBS = {
  common:     0.80,
  rare:       0.18,
  // ...
};
```

Values are evaluated as cumulative thresholds in order. They do not need to sum to exactly 1.0 — the last tier acts as a catch-all.

---

## Shine System

Shine is **fully independent of rarity**. A legendary3 + shine5 is astronomically rare.

**Two-step roll:**

1. **Gate roll** — 10% chance the weapon has any shine at all (`SHINE_GATE = 0.10`).
2. **Tier roll** — if the gate passes, roll which shine tier:

| Tier   | Probability (within shine) | ~1 in X shiny weapons |
|--------|---------------------------:|-----------------------|
| shine1 | 80.0%                      | 1.25                  |
| shine2 | 15.0%                      | 6.7                   |
| shine3 |  4.0%                      | 25                    |
| shine4 |  0.9%                      | 111                   |
| shine5 |  0.1%                      | 1,000                 |

Combined probability of any shine on a dropped weapon: **~10%**.
Combined probability of shine5 specifically: **0.1% × 10% = 0.01%** per drop.

### Tuning

Edit `SHINE_GATE` and `SHINE_PROBS` in `server/game/weapons.js`:

```js
const SHINE_GATE  = 0.10;   // 10% chance a weapon has any shine

const SHINE_PROBS = {
  shine1: 0.80,
  shine5: 0.001,
  // ...
};
```

---

## Monster Drop Rates

Per-monster weapon drop chance is configured in `server/gameData.js`:

```js
combat: [
  { id: 'goblin', ..., monsterLevel: 5,  weaponDropChance: 0.008 },
  { id: 'guard',  ..., monsterLevel: 15, weaponDropChance: 0.015 },
  ...
]
```

`weaponDropChance` is evaluated once per kill. At 0.8%, a player killing goblins
at 3 s/kill will receive roughly one weapon per hour of active combat.

---

## Drop Generation (step by step)

When a monster is killed:

1. Roll `Math.random() < monster.weaponDropChance` — if false, no drop.
2. Pick weapon type uniformly at random from `[dagger, sword, spear]`.
3. Derive `levelTier` from `monster.monsterLevel` (nearest lower multiple of 5, clamped to 5–100).
4. Roll rarity using `RARITY_PROBS`.
5. Roll shine: gate check → if passes, roll `SHINE_PROBS`.
6. Write instance to `weapon_instances` table with a UUID.
7. Emit activity log entry: `+1 Sword (Lv 25) [epic, shine3]`.

For offline sessions, a seeded RNG is derived from `playerId + started_at` so drops are reproducible given the same session.

---

## Database

```sql
CREATE TABLE weapon_instances (
  id           TEXT PRIMARY KEY,        -- UUID
  player_id    INTEGER NOT NULL,
  weapon_type  TEXT NOT NULL,           -- 'dagger' | 'sword' | 'spear'
  level_tier   INTEGER NOT NULL,        -- 5, 10, 15 … 100
  min_level    INTEGER NOT NULL,        -- = level_tier
  max_level    INTEGER NOT NULL,        -- = level_tier + 4
  rarity       TEXT NOT NULL,
  shine        TEXT,                    -- NULL if no shine
  attack_speed REAL NOT NULL,
  created_at   TEXT NOT NULL
);
```

---

## Running Tests

```bash
cd server
node game/weapons.test.js
```

All 32 tests should pass.
