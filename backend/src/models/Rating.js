const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Rating = sequelize.define(
  'Rating',
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    storeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
  },
  {
    tableName: 'ratings',
    underscored: true,
    indexes: [
      // A user can rate the same store only once (they can edit it later)
      { unique: true, fields: ['user_id', 'store_id'] },
      // Makes "all ratings for this store" fast (average rating, owner dashboard)
      { fields: ['store_id'] },
    ],
  }
);

module.exports = Rating;
