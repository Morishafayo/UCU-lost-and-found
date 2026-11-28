const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { verifyToken } = require('../middleware/auth');

const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) =>
      cb(null, crypto.randomBytes(12).toString('hex') + path.extname(file.originalname)),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)),
});

// The logged-in student's own reports
router.get('/mine', verifyToken, (req, res) => {
  db.query('SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC', [req.user.id],
    (err, rows) => err ? res.status(500).json({ message: 'Could not load your reports.' }) : res.json(rows));
});

// Create a report
router.post('/', verifyToken, (req, res) => {
  upload.single('photo')(req, res, (uploadErr) => {
    if (uploadErr) return res.status(400).json({ message: 'Photo must be a JPG, PNG or WebP under 2 MB.' });
    const { type, title, category, description, item_date, location, private_details } = req.body;
    const errors = {};
    if (!['lost', 'found'].includes(type)) errors.type = 'Choose lost or found.';
    if (!title || title.trim().length < 3) errors.title = 'Title is required. Enter at least 3 characters.';
    if (!category) errors.category = 'Choose a category.';
    if (!description || description.trim().length < 10) errors.description = 'Describe the item in at least 10 characters.';
    if (!item_date) errors.item_date = 'Enter the date.';
    if (!location) errors.location = 'Choose a campus location.';
    if (type === 'found' && (!private_details || !private_details.trim()))
      errors.private_details = 'Add identifying details that only the owner would know.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });

    const photo = req.file ? `/uploads/${req.file.filename}` : null;
    db.query(
      `INSERT INTO items (user_id, type, title, category, description, private_details, item_date, location, photo_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [req.user.id, type, title.trim(), category, description.trim(),
       type === 'found' ? private_details.trim() : null, item_date, location, photo],
      (err, result) => err
        ? res.status(500).json({ message: 'Could not save the report. Try again.' })
        : res.status(201).json({ id: result.insertId, message: 'Report submitted.' })
    );
  });
});