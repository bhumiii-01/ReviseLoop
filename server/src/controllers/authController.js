const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Question = require('../models/Question');
const HttpError = require('../utils/HttpError');

// Accept only strings, so objects cannot be slipped into database queries.
const text = (value) => (typeof value === 'string' ? value.trim() : '');

// name@domain.ending, with an ending of at least two letters.
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

function session(user) {
  const token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return { token, user: { name: user.name, email: user.email } };
}

async function signup(req, res) {
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name) throw new HttpError(400, 'Name is required');
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address');
  // bcrypt ignores anything beyond 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 8 to 72 characters');
  }
  if (await User.findOne({ email })) throw new HttpError(409, 'That email is already registered');

  const isFirstUser = (await User.countDocuments()) === 0;
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  // Questions saved before accounts existed go to the first person who signs up.
  if (isFirstUser) await Question.updateMany({ owner: { $exists: false } }, { owner: user._id });

  res.status(201).json(session(user));
}

async function login(req, res) {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = email ? await User.findOne({ email }) : null;

  // Same message for both cases, so it does not reveal which emails exist.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json(session(user));
}

module.exports = { signup, login };
