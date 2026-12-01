const { literal } = require('sequelize');
const { Store, Rating } = require('../models');
const { buildFilters, getSort, averageRatingOf, toNumber } = require('../utils/listHelpers');

// GET /api/stores?name=&address=&sortBy=&order=
// Every store with its overall rating and the logged-in user's own rating
async function getStores(req, res) {
  const userId = Number(req.user.id);
  const where = buildFilters(req.query, ['name', 'address']);
  const { sortBy, order } = getSort(req.query, ['name', 'address', 'rating', 'myRating']);

  const myRating = literal(
    `(SELECT r.rating FROM ratings r WHERE r.store_id = "Store"."id" AND r.user_id = ${userId})`
  );

  const orderBy = ['rating', 'myRating'].includes(sortBy)
    ? [[literal(`"${sortBy}"`), `${order} NULLS LAST`]]
    : [[sortBy, order]];

  const stores = await Store.findAll({
    where,
    attributes: [
      'id',
      'name',
      'address',
      [averageRatingOf('"Store"."id"'), 'rating'],
      [myRating, 'myRating'],
    ],
    order: orderBy,
  });

  res.json(
    stores.map((store) => {
      const data = store.toJSON();
      return { ...data, rating: toNumber(data.rating), myRating: toNumber(data.myRating) };
    })
  );
}

// PUT /api/stores/:storeId/rating
// Adds a new rating, or changes the old one if the user already rated this store
async function rateStore(req, res) {
  const userId = req.user.id;
  const storeId = Number(req.params.storeId);
  const { rating } = req.body;

  const store = await Store.findByPk(storeId);
  if (!store) {
    return res.status(404).json({ message: 'Store not found' });
  }

  const existing = await Rating.findOne({ where: { userId, storeId } });

  if (existing) {
    existing.rating = rating;
    await existing.save();
    return res.json({ message: 'Rating updated', rating });
  }

  await Rating.create({ userId, storeId, rating });
  res.status(201).json({ message: 'Rating submitted', rating });
}

module.exports = { getStores, rateStore };
