const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');
const { processOfflineProgress, levelFromXp } = require('../game/offlineProgress');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const player = db.prepare('SELECT * FROM players WHERE user_id = ?').get(req.userId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    // Process any offline progress first
    processOfflineProgress(player.id);

    // Reload player after processing
    const updatedPlayer = db.prepare('SELECT * FROM players WHERE id = ?').get(player.id);

    // Get skills
    const skillRows = db.prepare('SELECT skill_name, xp FROM skills WHERE player_id = ?').all(player.id);
    const skills = {};
    for (const row of skillRows) {
      skills[row.skill_name] = {
        xp: row.xp,
        level: levelFromXp(row.xp),
      };
    }

    // Get current action
    const action = db.prepare('SELECT * FROM current_action WHERE player_id = ?').get(player.id);

    res.json({
      username: user.username,
      gold: updatedPlayer.gold,
      hitpoints: updatedPlayer.hitpoints,
      maxHitpoints: updatedPlayer.max_hitpoints,
      skills,
      currentAction: action ? {
        actionType: action.action_type,
        actionTarget: action.action_target,
        startedAt: action.started_at,
      } : null,
    });
  } catch (err) {
    console.error('[Player] GET error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
