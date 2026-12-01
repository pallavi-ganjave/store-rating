const { sequelize, schema } = require('../config/db');
const User = require('./User');
const Store = require('./Store');
const Rating = require('./Rating');

// A store owner owns one store
User.hasOne(Store, { foreignKey: 'ownerId', as: 'store', onDelete: 'SET NULL' });
Store.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// A user can give many ratings
User.hasMany(Rating, { foreignKey: 'userId', as: 'ratings', onDelete: 'CASCADE' });
Rating.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// A store can receive many ratings
Store.hasMany(Rating, { foreignKey: 'storeId', as: 'ratings', onDelete: 'CASCADE' });
Rating.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });

// Connects, creates our schema if it is missing, then creates any missing tables.
// fresh = true deletes all tables first (only the tests use this).
async function setupDatabase({ fresh = false } = {}) {
  await sequelize.authenticate();
  await sequelize.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
  await sequelize.sync({ force: fresh });
}

module.exports = { sequelize, setupDatabase, User, Store, Rating };
