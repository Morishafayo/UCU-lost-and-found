const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../config/Db').promise();
const { handle, ClientError } = require('../utils/handle');

// Works with either "bcrypt" or "bcryptjs", whichever one is installed
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch {
  bcrypt = require('bcryptjs');
}

const router = express.Router();
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

/* POST /api/auth/register  - students only, never admin */
router.post(
  '/register',
  handle(async (req, res) => {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!name || !email || !password)
      throw new ClientError(400, 'Name, email and password are required.');
    if (!EMAIL_PATTERN.test(email))
      throw new ClientError(400, 'Enter a valid email address.');
    if (password.length < 6)
      throw new ClientError(400, 'Password must be at least 6 characters.');

    const [existing] = await db.query('SELECT id FROM users WHERE LOWER(email) = ?', [email]);
    if (existing.length)
      throw new ClientError(409, 'That email is already registered. Log in instead.');

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'student')",
      [name, email, hash]
    );

    res.status(201).json({ message: 'Registered successfully.', id: result.insertId });
  })
);

/* POST /api/auth/login  - returns { token, user } */
router.post(
  '/login',
  handle(async (req, res) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) throw new ClientError(400, 'Enter your email and password.');

    const [rows] = await db.query('SELECT * FROM users WHERE LOWER(email) = ?', [email]);
    const user = rows[0];
    const matches = user && (await bcrypt.compare(password, user.password_hash));

    // Same message for "no such user" and "wrong password"
    if (!matches) throw new ClientError(401, 'Incorrect email or password.');

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '2h',
    });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  })
);

module.exports = router;