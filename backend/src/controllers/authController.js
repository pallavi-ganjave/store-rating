const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

function makeToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

// What we send back about a user (never the password)
function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  };
}

// POST /api/auth/signup - only normal users can sign up themselves
async function signup(req, res) {
  const { name, email, address, password } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'This email is already registered' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, address, password: hashed, role: 'user' });

  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
}

// POST /api/auth/login - same login for every role
async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.scope('withPassword').findOne({ where: { email } });
  const passwordOk = user && (await bcrypt.compare(password, user.password));

  if (!passwordOk) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  res.json({ token: makeToken(user), user: publicUser(user) });
}

// PUT /api/auth/password
async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await User.scope('withPassword').findByPk(req.user.id);
  const passwordOk = user && (await bcrypt.compare(currentPassword, user.password));

  if (!passwordOk) {
    return res.status(400).json({ message: 'Current password is wrong' });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({ message: 'Password updated' });
}

module.exports = { signup, login, changePassword };
