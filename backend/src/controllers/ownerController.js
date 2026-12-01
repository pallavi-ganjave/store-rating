const { literal } = require('sequelize');
const { User, Store, Rating } = require('../models');
const { getSort, toNumber } = require('../utils/listHelpers');

// Which column each sort option points to
const SORT_COLUMNS = {
  name: '"user"."name"',
  email: '"user"."email"',
  rating: '"Rating"."rating"',
  date: '"Rating"."updated_at"',
};

// GET /api/owner/dashboard?sortBy=&order=
// The owner's store, its average rating, and everyone who rated it
async function getDashboard(req, res) {
  const store = await Store.findOne({ where: { ownerId: req.user.id } });

  if (!store) {
    return res.json({ store: null, averageRating: null, totalRatings: 0, ratings: [] });
  }

  const { sortBy, order } = getSort(req.query, Object.keys(SORT_COLUMNS), 'date');

  const ratings = await Rating.findAll({
    where: { storeId: store.id },
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    order: [[literal(SORT_COLUMNS[sortBy]), order]],
  });

  const average = await Rating.findOne({
    where: { storeId: store.id },
    attributes: [[literal('ROUND(AVG(rating), 1)'), 'average']],
    raw: true,
  });

  res.json({
    store: { id: store.id, name: store.name, address: store.address },
    averageRating: toNumber(average.average),
    totalRatings: ratings.length,
    ratings: ratings.map((r) => ({
      id: r.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.rating,
      date: r.updatedAt,
    })),
  });
}

module.exports = { getDashboard };
