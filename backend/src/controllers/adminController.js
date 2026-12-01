const bcrypt = require('bcryptjs');
const { literal } = require('sequelize');
const { User, Store, Rating } = require('../models');
const { buildFilters, getSort, averageRatingOf, toNumber } = require('../utils/listHelpers');

// GET /api/admin/dashboard
async function getDashboard(req, res) {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    User.count(),
    Store.count(),
    Rating.count(),
  ]);

  res.json({ totalUsers, totalStores, totalRatings });
}

// GET /api/admin/users?name=&email=&address=&role=&sortBy=&order=
async function getUsers(req, res) {
  const where = buildFilters(req.query, ['name', 'email', 'address']);
  if (['admin', 'user', 'owner'].includes(req.query.role)) {
    where.role = req.query.role;
  }

  const { sortBy, order } = getSort(req.query, ['name', 'email', 'address', 'role']);

  const users = await User.findAll({ where, order: [[sortBy, order]] });
  res.json(users);
}

// GET /api/admin/users/:id
async function getUserDetails(req, res) {
  const user = await User.findByPk(req.params.id, {
    include: [{ model: Store, as: 'store', attributes: ['id', 'name'] }],
  });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const details = {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  };

  // Store owners also show the rating of their store
  if (user.role === 'owner') {
    details.storeName = user.store ? user.store.name : null;
    details.rating = null;

    if (user.store) {
      const average = await Rating.findOne({
        where: { storeId: user.store.id },
        attributes: [[literal('ROUND(AVG(rating), 1)'), 'average']],
        raw: true,
      });
      details.rating = toNumber(average.average);
    }
  }

  res.json(details);
}

// POST /api/admin/users - admin can add any type of user
async function addUser(req, res) {
  const { name, email, address, password, role } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'This email is already registered' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, address, password: hashed, role });

  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  });
}

// GET /api/admin/stores?name=&email=&address=&sortBy=&order=
async function getStores(req, res) {
  const where = buildFilters(req.query, ['name', 'email', 'address']);
  const { sortBy, order } = getSort(req.query, ['name', 'email', 'address', 'rating']);

  // Stores without ratings always go to the bottom
  const orderBy =
    sortBy === 'rating' ? [[literal('rating'), `${order} NULLS LAST`]] : [[sortBy, order]];

  const stores = await Store.findAll({
    where,
    attributes: ['id', 'name', 'email', 'address', [averageRatingOf('"Store"."id"'), 'rating']],
    include: [{ model: User, as: 'owner', attributes: ['id', 'name'] }],
    order: orderBy,
  });

  res.json(
    stores.map((store) => {
      const data = store.toJSON();
      return { ...data, rating: toNumber(data.rating) };
    })
  );
}

// POST /api/admin/stores
async function addStore(req, res) {
  const { name, email, address, ownerId } = req.body;

  const existing = await Store.findOne({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'A store with this email already exists' });
  }

  // If an owner is picked, make sure they are really a store owner without a store
  if (ownerId) {
    const owner = await User.findByPk(ownerId, { include: [{ model: Store, as: 'store' }] });

    if (!owner || owner.role !== 'owner') {
      return res.status(400).json({ message: 'Selected user is not a store owner' });
    }
    if (owner.store) {
      return res.status(400).json({ message: 'This owner already has a store' });
    }
  }

  const store = await Store.create({ name, email, address, ownerId: ownerId || null });
  res.status(201).json(store);
}

// GET /api/admin/owners/available - store owners who don't have a store yet
async function getAvailableOwners(req, res) {
  const owners = await User.findAll({
    where: { role: 'owner' },
    include: [{ model: Store, as: 'store', attributes: ['id'] }],
    order: [['name', 'ASC']],
  });

  res.json(owners.filter((owner) => !owner.store).map(({ id, name, email }) => ({ id, name, email })));
}

module.exports = {
  getDashboard,
  getUsers,
  getUserDetails,
  addUser,
  getStores,
  addStore,
  getAvailableOwners,
};
