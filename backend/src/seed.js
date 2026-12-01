// Creates the tables and the first admin account.
// Run it once with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, setupDatabase, User } = require('./models');

async function seed() {
  await setupDatabase();

  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const existing = await User.findOne({ where: { email } });

  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'System Administrator Account',
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10),
      address: process.env.ADMIN_ADDRESS || 'Head Office',
      role: 'admin',
    });
    console.log(`Admin created: ${email}`);
  }

  await sequelize.close();
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
