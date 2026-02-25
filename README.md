# Veilmoor – Idle RPG

A browser-based semi-idle RPG set in a fog-shrouded medieval kingdom.

## Quick Start

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Start the server

```bash
cd server && node index.js
# Runs on http://localhost:3001
```

### 3. Start the client (in a new terminal)

```bash
cd client && npm run dev
# Opens on http://localhost:5173
```

## How to play

1. Register an account and log in
2. Click a skill tab (Mining, Woodcutting, etc.) and select a target to start training
3. Use the Combat panel to fight monsters and earn gold
4. Leave the browser — offline progress is calculated when you return
5. Watch your skill levels climb and level-up notifications appear

## Skills

| Skill | Description |
|---|---|
| Mining | Mine copper, iron, and coal |
| Woodcutting | Chop oak and willow trees |
| Fishing | Fish shrimps and trout |
| Cooking | Cook raw fish into food |
| Smithing | Smelt ores into bars |
| Combat | Fight goblins, guards, and dark wizards |

## Technical Stack

- **Frontend**: React + Vite (port 5173)
- **Backend**: Node.js + Express (port 3001)
- **Database**: SQLite via better-sqlite3
- **Auth**: JWT (7-day tokens)
- **Offline progress**: Capped at 8 hours
