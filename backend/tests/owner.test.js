const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { app, request, resetDatabase, closeDatabase, createUser, loginAs, models } = require('./helpers');

let ownerToken;
let newOwnerToken;

const getDashboard = (token, query = '') =>
  request(app).get(`/api/owner/dashboard${query}`).set('Authorization', `Bearer ${token}`);

before(async () => {
  await resetDatabase();

  const alice = await createUser({ name: 'Alice Normal User Full Name', email: 'alice@test.com' });
  const bob = await createUser({ name: 'Bob Normal User Full Name Here', email: 'bob@test.com' });
  const owner = await createUser({ name: 'Olivia Store Owner Full Name', email: 'olivia@test.com', role: 'owner' });
  await createUser({ name: 'Brand New Owner Without Store', email: 'new-owner@test.com', role: 'owner' });

  const store = await models.Store.create({ name: 'Green Valley Grocery Store', email: 'green@store.com', address: 'MG Road, Pune', ownerId: owner.id });
  await models.Rating.create({ userId: alice.id, storeId: store.id, rating: 5 });
  await models.Rating.create({ userId: bob.id, storeId: store.id, rating: 2 });

  ownerToken = await loginAs('olivia@test.com');
  newOwnerToken = await loginAs('new-owner@test.com');
});

after(closeDatabase);

describe('Store owner dashboard', () => {
  it('is only for store owners', async () => {
    const userToken = await loginAs('alice@test.com');
    const res = await getDashboard(userToken);
    assert.strictEqual(res.status, 403);
  });

  it('shows the store and its average rating', async () => {
    const res = await getDashboard(ownerToken);

    assert.strictEqual(res.body.store.name, 'Green Valley Grocery Store');
    assert.strictEqual(res.body.averageRating, 3.5);
    assert.strictEqual(res.body.totalRatings, 2);
  });

  it('lists the people who rated the store', async () => {
    const res = await getDashboard(ownerToken);
    const emails = res.body.ratings.map((r) => r.email).sort();
    assert.deepStrictEqual(emails, ['alice@test.com', 'bob@test.com']);
  });

  it('sorts the list by rating and by name', async () => {
    const byRating = await getDashboard(ownerToken, '?sortBy=rating&order=desc');
    assert.strictEqual(byRating.body.ratings[0].rating, 5);

    const byName = await getDashboard(ownerToken, '?sortBy=name&order=desc');
    assert.strictEqual(byName.body.ratings[0].email, 'bob@test.com');
  });

  it('handles an owner who has no store yet', async () => {
    const res = await getDashboard(newOwnerToken);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.store, null);
  });
});
