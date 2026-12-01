const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { app, request, resetDatabase, closeDatabase, createUser, loginAs, models } = require('./helpers');

let adminToken;
let owner;

// Shortcut for admin requests
const asAdmin = {
  get: (url) => request(app).get(url).set('Authorization', `Bearer ${adminToken}`),
  post: (url, body) => request(app).post(url).set('Authorization', `Bearer ${adminToken}`).send(body),
};

before(async () => {
  await resetDatabase();

  await createUser({ name: 'System Administrator Account', email: 'admin@test.com', role: 'admin', address: 'Head Office' });
  const alice = await createUser({ name: 'Alice Normal User Full Name', email: 'alice@test.com', address: 'Pune' });
  const bob = await createUser({ name: 'Bob Normal User Full Name Here', email: 'bob@test.com', address: 'Mumbai' });
  owner = await createUser({ name: 'Olivia Store Owner Full Name', email: 'olivia@test.com', role: 'owner', address: 'Delhi' });

  const store = await models.Store.create({ name: 'Green Valley Grocery Store', email: 'green@store.com', address: 'MG Road, Pune', ownerId: owner.id });
  await models.Store.create({ name: 'Blue Ocean Electronics Mart', email: 'blue@store.com', address: 'Andheri, Mumbai' });

  await models.Rating.create({ userId: alice.id, storeId: store.id, rating: 5 });
  await models.Rating.create({ userId: bob.id, storeId: store.id, rating: 2 });

  adminToken = await loginAs('admin@test.com');
});

after(closeDatabase);

describe('Admin access', () => {
  it('blocks people who are not logged in', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    assert.strictEqual(res.status, 401);
  });

  it('blocks normal users', async () => {
    const userToken = await loginAs('alice@test.com');
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${userToken}`);
    assert.strictEqual(res.status, 403);
  });
});

describe('Admin dashboard', () => {
  it('shows total users, stores and ratings', async () => {
    const res = await asAdmin.get('/api/admin/dashboard');
    assert.deepStrictEqual(res.body, { totalUsers: 4, totalStores: 2, totalRatings: 2 });
  });
});

describe('Admin user list', () => {
  it('lists users without their passwords', async () => {
    const res = await asAdmin.get('/api/admin/users');
    assert.strictEqual(res.body.length, 4);
    assert.ok(res.body.every((user) => user.password === undefined));
  });

  it('filters by role', async () => {
    const res = await asAdmin.get('/api/admin/users?role=user');
    assert.strictEqual(res.body.length, 2);
  });

  it('filters by name, email and address (any letter case)', async () => {
    assert.strictEqual((await asAdmin.get('/api/admin/users?name=ALICE')).body.length, 1);
    assert.strictEqual((await asAdmin.get('/api/admin/users?email=bob@')).body.length, 1);
    assert.strictEqual((await asAdmin.get('/api/admin/users?address=delhi')).body.length, 1);
  });

  it('sorts by name A-Z and Z-A', async () => {
    const asc = await asAdmin.get('/api/admin/users?sortBy=name&order=asc');
    const desc = await asAdmin.get('/api/admin/users?sortBy=name&order=desc');

    assert.strictEqual(asc.body[0].name, 'Alice Normal User Full Name');
    assert.strictEqual(desc.body[0].name, 'System Administrator Account');
  });

  it('ignores unknown sort fields instead of failing', async () => {
    const res = await asAdmin.get('/api/admin/users?sortBy=password');
    assert.strictEqual(res.status, 200);
  });
});

describe('Admin user details', () => {
  it('shows a store owner with their store rating', async () => {
    const res = await asAdmin.get(`/api/admin/users/${owner.id}`);

    assert.strictEqual(res.body.role, 'owner');
    assert.strictEqual(res.body.storeName, 'Green Valley Grocery Store');
    assert.strictEqual(res.body.rating, 3.5);
  });

  it('returns 404 for a user that does not exist', async () => {
    const res = await asAdmin.get('/api/admin/users/9999');
    assert.strictEqual(res.status, 404);
  });
});

describe('Admin adds users', () => {
  it('can add a user of any role', async () => {
    for (const role of ['user', 'owner', 'admin']) {
      const res = await asAdmin.post('/api/admin/users', {
        name: `New ${role} account full name here`,
        email: `new-${role}@test.com`,
        address: 'Somewhere',
        password: 'Secret@123',
        role,
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.role, role);
    }
  });

  it('checks the form rules', async () => {
    const res = await asAdmin.post('/api/admin/users', { name: 'Short', email: 'x', address: '', password: 'weak', role: 'user' });
    assert.strictEqual(res.status, 400);
  });
});

describe('Admin store list', () => {
  it('shows each store with its average rating', async () => {
    const res = await asAdmin.get('/api/admin/stores');
    const green = res.body.find((s) => s.email === 'green@store.com');
    const blue = res.body.find((s) => s.email === 'blue@store.com');

    assert.strictEqual(green.rating, 3.5);
    assert.strictEqual(blue.rating, null);
  });

  it('sorts by rating with unrated stores last', async () => {
    const res = await asAdmin.get('/api/admin/stores?sortBy=rating&order=asc');
    assert.strictEqual(res.body[0].email, 'green@store.com');
    assert.strictEqual(res.body[1].rating, null);
  });

  it('filters by address', async () => {
    const res = await asAdmin.get('/api/admin/stores?address=mumbai');
    assert.strictEqual(res.body.length, 1);
  });
});

describe('Admin adds stores', () => {
  it('only lists owners who do not have a store yet', async () => {
    const res = await asAdmin.get('/api/admin/owners/available');
    assert.ok(res.body.every((o) => o.id !== owner.id));
  });

  it('will not give an owner a second store', async () => {
    const res = await asAdmin.post('/api/admin/stores', {
      name: 'Second Store For Same Owner',
      email: 'second@store.com',
      address: 'Pune',
      ownerId: owner.id,
    });
    assert.strictEqual(res.status, 400);
  });

  it('adds a store without an owner', async () => {
    const res = await asAdmin.post('/api/admin/stores', {
      name: 'Sunrise Bakery And Cafe Shop',
      email: 'sunrise@store.com',
      address: 'Nashik',
    });
    assert.strictEqual(res.status, 201);
  });
});
