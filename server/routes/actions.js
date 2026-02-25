const express = require('express');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');
const { getActionData } = require('../gameData');
const { levelFromXp } = require('../game/offlineProgress');

const router = express.Router();

function getPlayer(userId) {
  return db.prepare('SELECT * FROM players WHERE user_id = ?').get(userId);
}

function getSkillLevel(playerId, skillName) {
  const row = db.prepare('SELECT xp FROM skills WHERE player_id = ? AND skill_name = ?')
    .get(playerId, skillName);
  return row ? levelFromXp(row.xp) : 1;
}

router.post('/start', authMiddleware, (req, res) => {
  const { action_type, action_target } = req.body;

  if (!action_type || !action_target) {
    return res.status(400).json({ error: 'action_type and action_target required' });
  }

  const actionData = getActionData(action_type, action_target);
  if (!actionData) {
    return res.status(400).json({ error: 'Invalid action type or target' });
  }

  const player = getPlayer(req.userId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  const skillToCheck = action_type === 'combat' ? 'attack' : action_type;
  const playerLevel = getSkillLevel(player.id, skillToCheck);
  if (playerLevel < actionData.reqLevel) {
    return res.status(403).json({
      error: `Requires level ${actionData.reqLevel} ${action_type}. You are level ${playerLevel}.`
    });
  }

  if ((action_type === 'cooking' || action_type === 'smithing') && actionData.input) {
    const inputRow = db.prepare('SELECT quantity FROM inventory WHERE player_id = ? AND item_id = ?')
      .get(player.id, actionData.input);
    if (!inputRow || inputRow.quantity < 1) {
      return res.status(400).json({ error: `You need ${actionData.input} to perform this action` });
    }
  }

  try {
    db.prepare(`
      INSERT INTO current_action (player_id, action_type, action_target, started_at)
      VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      ON CONFLICT(player_id) DO UPDATE SET
        action_type = excluded.action_type,
        action_target = excluded.action_target,
        started_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
    `).run(player.id, action_type, action_target);

    res.json({ message: 'Action started', action_type, action_target });
  } catch (err) {
    console.error('[Actions] Start error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/stop', authMiddleware, (req, res) => {
  const player = getPlayer(req.userId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  try {
    db.prepare('DELETE FROM current_action WHERE player_id = ?').run(player.id);
    res.json({ message: 'Action stopped' });
  } catch (err) {
    console.error('[Actions] Stop error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
