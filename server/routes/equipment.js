'use strict';

const express        = require('express');
const db             = require('../db/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/equipment/equip  { slot, itemId }
router.post('/equip', authMiddleware, (req, res) => {
  try {
    const { slot, itemId } = req.body;
    if (!slot || !itemId) return res.status(400).json({ error: 'slot and itemId required' });

    const player = db.prepare('SELECT id FROM players WHERE user_id = ?').get(req.userId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    // Verify the item belongs to this player
    const weapon = db.prepare(
      'SELECT id FROM weapon_instances WHERE id = ? AND player_id = ?'
    ).get(itemId, player.id);
    if (!weapon) return res.status(404).json({ error: 'Item not found' });

    db.prepare(`
      INSERT INTO player_equipment (player_id, slot, item_id) VALUES (?, ?, ?)
      ON CONFLICT(player_id, slot) DO UPDATE SET item_id = excluded.item_id
    `).run(player.id, slot, itemId);

    res.json({ ok: true });
  } catch (err) {
    console.error('[Equipment] equip error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/equipment/unequip  { slot }
router.post('/unequip', authMiddleware, (req, res) => {
  try {
    const { slot } = req.body;
    if (!slot) return res.status(400).json({ error: 'slot required' });

    const player = db.prepare('SELECT id FROM players WHERE user_id = ?').get(req.userId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    db.prepare(
      'DELETE FROM player_equipment WHERE player_id = ? AND slot = ?'
    ).run(player.id, slot);

    res.json({ ok: true });
  } catch (err) {
    console.error('[Equipment] unequip error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
