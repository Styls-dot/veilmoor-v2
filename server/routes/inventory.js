const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');
const { ITEMS } = require('../gameData');
const { getPlayerWeapons } = require('../game/weapons');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const player = db.prepare('SELECT id FROM players WHERE user_id = ?').get(req.userId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    const rows = db.prepare(
      'SELECT item_id, quantity FROM inventory WHERE player_id = ? AND quantity > 0'
    ).all(player.id);

    const inventory = rows.map(row => ({
      itemId:   row.item_id,
      name:     ITEMS[row.item_id]?.name || row.item_id,
      quantity: row.quantity,
    }));

    const weapons = getPlayerWeapons(player.id);

    const equippedWeapon = db.prepare(`
      SELECT wi.id, wi.weapon_type AS weaponType, wi.level_tier AS levelTier,
             wi.min_level AS minLevel, wi.max_level AS maxLevel,
             wi.rarity, wi.shine, wi.attack_speed AS attackSpeed, wi.created_at AS createdAt
      FROM   player_equipment pe
      JOIN   weapon_instances wi ON wi.id = pe.item_id
      WHERE  pe.player_id = ? AND pe.slot = 'weapon'
    `).get(player.id);

    res.json({ inventory, weapons, equipped: { weapon: equippedWeapon || null } });
  } catch (err) {
    console.error('[Inventory] GET error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
