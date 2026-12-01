const { Sequelize } = require('sequelize');
require('dotenv').config();

// Our tables live in their own schema (like a folder inside the database),
// so they don't mix with other apps that share the same database.
const schema = process.env.DB_SCHEMA || 'public';

// Online databases like Supabase need a secure (SSL) connection
const useSsl = process.env.DB_SSL === 'true';

// One shared connection to the PostgreSQL database
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
    dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
    define: { schema }, // every table is created inside our schema
  }
);

// Some of our queries are plain SQL (like the average rating) and just say "ratings".
// This makes every new connection look inside our schema for those tables.
sequelize.addHook('afterConnect', (connection) => {
  return connection.query(`SET search_path TO "${schema}"`);
});

module.exports = { sequelize, schema };
