const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { app, request, PASSWORD, resetDatabase, closeDatabase, createUser, loginAs } = require('./helpers');

const validUser = {
  name: 'Normal User Number One Here',
  email: 'user1@test.com',
  address: 'MG Road, Pune',
  password: 'Passw0rd!',
};

describe('Signup', () => {
  before(resetDatabase);

  it('creates a normal user and returns a token', async () => {
    const res = await request(app).post('/api/auth/signup').send(validUser);

    assert.strictEqual(res.status, 201);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.role, 'user');
    assert.strictEqual(res.body.user.password, undefined);
  });

  it('does not allow the same email twice', async () => {
    const res = await request(app).post('/api/auth/signup').send(validUser);
    assert.strictEqual(res.status, 409);
  });

  it('always makes a normal user, even if a role is sent', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ ...validUser, email: 'sneaky@test.com', role: 'admin' });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.user.role, 'user');
  });
});

describe('Form rules', () => {
  before(resetDatabase);

  const signupWith = (changes) =>
    request(app).post('/api/auth/signup').send({ ...validUser, ...changes });

  it('rejects a name shorter than 20 characters', async () => {
    const res = await signupWith({ name: 'Too Short' });
    assert.strictEqual(res.status, 400);
  });

  it('rejects a name longer than 60 characters', async () => {
    const res = await signupWith({ name: 'A'.repeat(61) });
    assert.strictEqual(res.status, 400);
  });

  it('rejects an address longer than 400 characters', async () => {
    const res = await signupWith({ address: 'A'.repeat(401) });
    assert.strictEqual(res.status, 400);
  });

  it('rejects a bad email', async () => {
    const res = await signupWith({ email: 'not-an-email' });
    assert.strictEqual(res.status, 400);
  });

  it('rejects a password without an uppercase letter', async () => {
    const res = await signupWith({ password: 'passw0rd!' });
    assert.strictEqual(res.status, 400);
  });

  it('rejects a password without a special character', async () => {
    const res = await signupWith({ password: 'Passw0rd' });
    assert.strictEqual(res.status, 400);
  });

  it('rejects a password shorter than 8 or longer than 16', async () => {
    assert.strictEqual((await signupWith({ password: 'Ab!1' })).status, 400);
    assert.strictEqual((await signupWith({ password: 'Abcdefghijklmno!1' })).status, 400);
  });
});

describe('Login', () => {
  before(async () => {
    await resetDatabase();
    await createUser({ name: 'Login Test User Full Name', email: 'login@test.com' });
  });

  it('logs in with the right password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: PASSWORD });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.token);
  });

  it('accepts the email in any letter case', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'LOGIN@test.com', password: PASSWORD });
    assert.strictEqual(res.status, 200);
  });

  it('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: 'Wrong@123' });
    assert.strictEqual(res.status, 401);
  });
});

describe('Change password', () => {
  let token;

  before(async () => {
    await resetDatabase();
    await createUser({ name: 'Password Test User Name', email: 'pw@test.com' });
    token = await loginAs('pw@test.com');
  });

  it('needs the user to be logged in', async () => {
    const res = await request(app).put('/api/auth/password').send({ currentPassword: PASSWORD, newPassword: 'NewPass@1' });
    assert.strictEqual(res.status, 401);
  });

  it('rejects a wrong current password', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Wrong@123', newPassword: 'NewPass@1' });
    assert.strictEqual(res.status, 400);
  });

  it('changes the password, and the new one works for login', async () => {
    const res = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: PASSWORD, newPassword: 'NewPass@1' });
    assert.strictEqual(res.status, 200);

    assert.ok(await loginAs('pw@test.com', 'NewPass@1'));
  });
});

after(closeDatabase);
