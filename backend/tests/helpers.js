// Shared setup for all test files.
//
// Tests use their own schema (your DB_SCHEMA + "_test", e.g. store_rating_test)
// so they never touch your real data. Every test file wipes that schema first.
require('dotenv').config();

process.env.DB_SCHEMA = `${process.env.DB_SCHEMA || 'public'}_test`;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret';

// Safety check: never wipe a schema that isn't a test schema
if (!process.env.DB_SCHEMA.endsWith('_test')) {
  throw new Error(`Refusing to run tests on "${process.env.DB_SCHEMA}" - the name must end with _test`);
}

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/server');
const { sequelize, setupDatabase, User, Store, Rating } = require('../src/models');

// Every user made by these helpers has this password
const PASSWORD = 'Test@1234';

// Empty the test schema and create the tables again
async function resetDatabase() {
  await setupDatabase({ fresh: true });
}

// Delete the test schema when the tests are done, so it doesn't stay in the database
async function closeDatabase() {
  await sequelize.query(`DROP SCHEMA IF EXISTS "${process.env.DB_SCHEMA}" CASCADE`);
  await sequelize.close();
}

// Adds a user straight into the database (skips the API)
async function createUser({ name, email, role = 'user', address = 'Test Address, Pune' }) {
  return User.create({
    name,
    email,
    address,
    role,
    password: await bcrypt.hash(PASSWORD, 10),
  });
}

// Logs in through the API and returns the token
async function loginAs(email, password = PASSWORD) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token;
}

module.exports = {
  app,
  request,
  PASSWORD,
  resetDatabase,
  closeDatabase,
  createUser,
  loginAs,
  models: { User, Store, Rating },
};
