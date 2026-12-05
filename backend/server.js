require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
require('./config/db'); // connects and prints the status

if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is missing in .env. Logins will fail.');
}

const app = express();

app.use(cors());
app.use(express.json());

// Item photos only. Claim evidence is text and is never stored here.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/claims', require('./routes/claims'));
app.use('/api/admin', require('./routes/admin'));

app.get('/', (req, res) => res.send('UCU Lost and Found API is running!'));

// Unknown API address
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found.' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));