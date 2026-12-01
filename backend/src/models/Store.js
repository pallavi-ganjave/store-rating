const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Store = sequelize.define(
  'Store',
  {
    name: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    address: {
      type: DataTypes.STRING(400),
      allowNull: false,
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: true, // one owner has one store
    },
  },
  {
    tableName: 'stores',
    underscored: true,
  }
);

module.exports = Store;
