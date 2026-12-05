const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

// Works whether config/db exports a mysql2 pool or a promise pool
const pool = typeof db.promise === 'function' ? db.promise() : db;

function makeToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'That email is already registered.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, 'student']
    );

    const user = { id: result.insertId, name, email, role: 'student' };
    res.status(201).json({ token: makeToken(user), user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const found = rows[0];
    console.log('FOUND ROW',found)

    if (!found || !(await bcrypt.compare(password, found.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = { id: found.id, name: found.name, email: found.email, role: found.role };
    res.json({ token: makeToken(user), user });
  } catch (err) {
    console.error('Login ERROR:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;