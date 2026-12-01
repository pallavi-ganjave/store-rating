require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { setupDatabase } = require('./models');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const ownerRoutes = require('./routes/ownerRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', userRoutes);
app.use('/api/owner', ownerRoutes);

// Any route we don't have
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Any error we didn't expect
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong, please try again' });
});

const PORT = process.env.PORT || 5000;

async function start() {
  await setupDatabase(); // creates the schema and tables if they don't exist yet
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

// Start the server only when this file is run directly (npm start / npm run dev).
// The tests import "app" without starting it.
if (require.main === module) {
  start().catch((err) => {
    console.error('Could not start the server:', err.message);
    process.exit(1);
  });
}

module.exports = app;
