const { Op, literal } = require('sequelize');

// Builds a "contains" search for each text filter in the URL,
// e.g. ?name=shop&address=pune  ->  name ILIKE '%shop%' AND address ILIKE '%pune%'
function buildFilters(query, textFields) {
  const where = {};

  for (const field of textFields) {
    const value = (query[field] || '').trim();
    if (value) {
      where[field] = { [Op.iLike]: `%${value}%` };
    }
  }

  return where;
}

// Reads ?sortBy=name&order=desc from the URL.
// Only fields in the "allowed" list can be used, anything else falls back to the default.
function getSort(query, allowed, defaultField = 'name') {
  const sortBy = allowed.includes(query.sortBy) ? query.sortBy : defaultField;
  const order = String(query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return { sortBy, order };
}

// Average rating of a store, worked out inside the database.
// Returns null when nobody has rated the store yet.
function averageRatingOf(storeIdColumn) {
  return literal(
    `(SELECT ROUND(AVG(r.rating), 1) FROM ratings r WHERE r.store_id = ${storeIdColumn})`
  );
}

// Postgres sends ROUND() back as text, so turn it into a number
function toNumber(value) {
  return value === null || value === undefined ? null : Number(value);
}

module.exports = { buildFilters, getSort, averageRatingOf, toNumber };
