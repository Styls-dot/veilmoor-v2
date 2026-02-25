const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { ALL_SKILLS } = require('../gameData');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  if (username.length < 3 || username.length > 20) {
    return res.status(400).json({ error: 'Username must be 3-20 characters' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const createUser = db.transaction(() => {
      const userResult = db.prepare(
        'INSERT INTO users (username, password_hash) VALUES (?, ?)'
      ).run(username, passwordHash);

      const userId = userResult.lastInsertRowid;

      const playerResult = db.prepare(
        'INSERT INTO players (user_id) VALUES (?)'
      ).run(userId);

      const playerId = playerResult.lastInsertRowid;

      // Initialize all skills at 0 XP
      const insertSkill = db.prepare(
        'INSERT INTO skills (player_id, skill_name, xp) VALUES (?, ?, 0)'
      );
      for (const skill of ALL_SKILLS) {
        insertSkill.run(playerId, skill);
      }

      // Give hitpoints base XP (level 10 start)
      db.prepare('UPDATE skills SET xp = 1154 WHERE player_id = ? AND skill_name = ?')
        .run(playerId, 'hitpoints');

      return { userId, playerId };
    });

    createUser();
    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    console.error('[Auth] Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) return res.status(401).json({ error: 'Invalid username or password' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid username or password' });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, username: user.username });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
