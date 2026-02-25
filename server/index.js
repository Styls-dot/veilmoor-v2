require('dotenv').config();
const express = require('express');
const cors = require('cors');
const initDatabase = require('./db/init');

const authRoutes      = require('./routes/auth');
const playerRoutes    = require('./routes/player');
const actionsRoutes   = require('./routes/actions');
const inventoryRoutes = require('./routes/inventory');
const equipmentRoutes = require('./routes/equipment');

const app = express();
const PORT = process.env.PORT || 3001;

// Init DB tables
initDatabase();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/api/player', playerRoutes);
app.use('/api/action', actionsRoutes);
app.use('/api/inventory',  inventoryRoutes);
app.use('/api/equipment', equipmentRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', game: 'Veilmoor' }));

app.listen(PORT, () => {
  console.log(`[Veilmoor] Server running on http://localhost:${PORT}`);
});
