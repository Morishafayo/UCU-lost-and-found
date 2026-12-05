require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('../config/db').promise();

if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is missing in .env. Logins will fail.');
}

const app = express();

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());

// Item photos only. Claim evidence is text and is never stored here.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Routes ----------
// Loads a route file and tells you exactly which one is broken.
function mount(urlPath, file) {
  const router = require(file);
  if (typeof router !== 'function') {
    throw new Error(
      `${file} does not export a router (got ${typeof router}). ` +
        `Add "module.exports = router;" at the bottom of that file.`
    );
  }
  app.use(urlPath, router);
}

mount('/api/auth', './routes/auth');
mount('/api/items', './routes/items');
mount('/api/claims', './routes/claims');
mount('/api/admin', './routes/admin');

app.get('/', (req, res) => res.send('UCU Lost and Found API is running!'));

// Unknown API address
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }));

// ---------- Start ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));