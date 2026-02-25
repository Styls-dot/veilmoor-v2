const db = require('./database');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE REFERENCES users(id),
      gold INTEGER DEFAULT 0,
      hitpoints INTEGER DEFAULT 10,
      max_hitpoints INTEGER DEFAULT 10,
      last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER REFERENCES players(id),
      skill_name TEXT NOT NULL,
      xp REAL DEFAULT 0,
      UNIQUE(player_id, skill_name)
    );

    CREATE TABLE IF NOT EXISTS current_action (
      player_id INTEGER PRIMARY KEY REFERENCES players(id),
      action_type TEXT NOT NULL,
      action_target TEXT NOT NULL,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory (
      player_id INTEGER REFERENCES players(id),
      item_id TEXT NOT NULL,
      quantity INTEGER DEFAULT 0,
      PRIMARY KEY (player_id, item_id)
    );

    CREATE TABLE IF NOT EXISTS weapon_instances (
      id          TEXT PRIMARY KEY,
      player_id   INTEGER NOT NULL REFERENCES players(id),
      weapon_type TEXT NOT NULL,
      level_tier  INTEGER NOT NULL,
      min_level   INTEGER NOT NULL,
      max_level   INTEGER NOT NULL,
      rarity      TEXT NOT NULL,
      shine       TEXT,
      attack_speed REAL NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
    );

    CREATE TABLE IF NOT EXISTS player_equipment (
      player_id INTEGER NOT NULL REFERENCES players(id),
      slot      TEXT    NOT NULL,
      item_id   TEXT    REFERENCES weapon_instances(id),
      PRIMARY KEY (player_id, slot)
    );
  `);

  console.log('[DB] Tables initialized');
}

module.exports = initDatabase;
