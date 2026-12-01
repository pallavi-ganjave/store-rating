const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { app, request, resetDatabase, closeDatabase, createUser, loginAs, models } = require('./helpers');

let aliceToken;
let bobToken;
let green;
let blue;

// Shortcuts for requests made by a logged-in user
const getStores = (token, query = '') =>
  request(app).get(`/api/stores${query}`).set('Authorization', `Bearer ${token}`);

const rate = (token, storeId, rating) =>
  request(app).put(`/api/stores/${storeId}/rating`).set('Authorization', `Bearer ${token}`).send({ rating });

before(async () => {
  await resetDatabase();

  await createUser({ name: 'Alice Normal User Full Name', email: 'alice@test.com' });
  await createUser({ name: 'Bob Normal User Full Name Here', email: 'bob@test.com' });
  await createUser({ name: 'Olivia Store Owner Full Name', email: 'olivia@test.com', role: 'owner' });

  green = await models.Store.create({ name: 'Green Valley Grocery Store', email: 'green@store.com', address: 'MG Road, Pune' });
  blue = await models.Store.create({ name: 'Blue Ocean Electronics Mart', email: 'blue@store.com', address: 'Andheri, Mumbai' });

  aliceToken = await loginAs('alice@test.com');
  bobToken = await loginAs('bob@test.com');
});

after(closeDatabase);

describe('Store list for normal users', () => {
  it('is only for normal users', async () => {
    const ownerToken = await loginAs('olivia@test.com');
    const res = await getStores(ownerToken);
    assert.strictEqual(res.status, 403);
  });

  it('shows every store, unrated at first', async () => {
    const res = await getStores(aliceToken);
    assert.strictEqual(res.body.length, 2);
    assert.ok(res.body.every((s) => s.rating === null && s.myRating === null));
  });

  it('searches by name and by address', async () => {
    assert.strictEqual((await getStores(aliceToken, '?name=green')).body.length, 1);
    assert.strictEqual((await getStores(aliceToken, '?address=mumbai')).body.length, 1);
  });

  it('sorts by name both ways', async () => {
    const asc = await getStores(aliceToken, '?sortBy=name&order=asc');
    const desc = await getStores(aliceToken, '?sortBy=name&order=desc');
    assert.strictEqual(asc.body[0].id, blue.id);
    assert.strictEqual(desc.body[0].id, green.id);
  });
});

describe('Rating a store', () => {
  it('only accepts ratings from 1 to 5', async () => {
    assert.strictEqual((await rate(aliceToken, green.id, 0)).status, 400);
    assert.strictEqual((await rate(aliceToken, green.id, 6)).status, 400);
    assert.strictEqual((await rate(aliceToken, green.id, 'abc')).status, 400);
  });

  it('returns 404 for a store that does not exist', async () => {
    const res = await rate(aliceToken, 9999, 4);
    assert.strictEqual(res.status, 404);
  });

  it('submits a new rating', async () => {
    const res = await rate(aliceToken, green.id, 4);
    assert.strictEqual(res.status, 201);
  });

  it('changes the rating instead of adding a second one', async () => {
    const res = await rate(aliceToken, green.id, 5);
    assert.strictEqual(res.status, 200);

    const count = await models.Rating.count({ where: { storeId: green.id } });
    assert.strictEqual(count, 1);
  });

  it('shows the overall rating and my own rating', async () => {
    await rate(bobToken, green.id, 2);

    const res = await getStores(aliceToken);
    const store = res.body.find((s) => s.id === green.id);

    assert.strictEqual(store.rating, 3.5); // (5 + 2) / 2
    assert.strictEqual(store.myRating, 5);
  });

  it('shows each user only their own rating', async () => {
    const res = await getStores(bobToken);
    const store = res.body.find((s) => s.id === green.id);
    assert.strictEqual(store.myRating, 2);
  });

  it('sorts by my rating with unrated stores last', async () => {
    const res = await getStores(aliceToken, '?sortBy=myRating&order=desc');
    assert.strictEqual(res.body[0].id, green.id);
    assert.strictEqual(res.body[1].myRating, null);
  });
});
