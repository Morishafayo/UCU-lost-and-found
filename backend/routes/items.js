const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const db = require('../config/db').promise();
const { requireAuth } = require('../middleware/auth');
const { handle } = require('../utils/handle');

const router = express.Router();

/* ------------------------------------------------------------------ */
/* Photo upload (optional, JPG / PNG / WebP, max 2 MB)                 */
/* ------------------------------------------------------------------ */

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const randomName = crypto.randomBytes(12).toString('hex');
      cb(null, randomName + path.extname(file.originalname).toLowerCase());
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Photo must be a JPG, PNG or WebP image.'));
  },
});

// Runs multer and turns its errors into a clear 400 response
function uploadPhoto(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be 2 MB or smaller.' : err.message;
    res.status(400).json({ message });
  });
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Sends an error response and deletes the uploaded photo, if there is one
function reject(req, res, status, body) {
  if (req.file) fs.unlink(req.file.path, () => {});
  return res.status(status).json(body);
}

// Returns an object of field errors. An empty object means the report is valid.
function validateReport(body, type) {
  const { title, category, description, item_date, location, private_details } = body;
  const errors = {};

  if (!['lost', 'found'].includes(type)) errors.type = 'Choose lost or found.';
  if (!title || title.trim().length < 3)
    errors.title = 'Title is required. Enter at least 3 characters.';
  if (!category) errors.category = 'Choose a category.';
  if (!description || description.trim().length < 10)
    errors.description = 'Describe the item in at least 10 characters.';
  if (!item_date) errors.item_date = 'Enter the date.';
  if (!location) errors.location = 'Choose a campus location.';
  if (type === 'found' && (!private_details || !private_details.trim()))
    errors.private_details = 'Add identifying details that only the owner would know.';

  return errors;
}

const FIX_FIELDS = 'Please fix the highlighted fields.';

// Columns that are safe to show to everyone (no private_details)
const PUBLIC_COLUMNS = `
  id, user_id, type, title, category, description,
  item_date, location, photo, status, created_at`;

/* ------------------------------------------------------------------ */
/* GET /api/items  - browse and search (public fields only)            */
/* ------------------------------------------------------------------ */

router.get(
  '/',
  requireAuth,
  handle(async (req, res) => {
    const { q, category, location, date, type, status } = req.query;
    const conditions = [];
    const params = [];

    if (q) {
      conditions.push('(title LIKE ? OR description LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (category) { conditions.push('category = ?');  params.push(category); }
    if (location) { conditions.push('location = ?');  params.push(location); }
    if (date)     { conditions.push('item_date = ?'); params.push(date); }
    if (type)     { conditions.push('type = ?');      params.push(type); }
    if (status)   { conditions.push('status = ?');    params.push(status); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await db.query(
      `SELECT ${PUBLIC_COLUMNS} FROM items ${where} ORDER BY created_at DESC`,
      params
    );
    res.json(rows);
  })
);

/* ------------------------------------------------------------------ */
/* GET /api/items/mine  - the logged-in student's own reports          */
/* (must stay above /:id so "mine" is not read as an id)               */
/* ------------------------------------------------------------------ */

router.get(
  '/mine',
  requireAuth,
  handle(async (req, res) => {
    const [rows] = await db.query(
      'SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  })
);

/* ------------------------------------------------------------------ */
/* GET /api/items/:id  - one report                                    */
/* private_details only for the reporter and the administrator         */
/* ------------------------------------------------------------------ */

router.get(
  '/:id',
  requireAuth,
  handle(async (req, res) => {
    const [rows] = await db.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
    const item = rows[0];
    if (!item) return res.status(404).json({ message: 'Report not found.' });

    const isOwner = Number(item.user_id) === Number(req.user.id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) delete item.private_details;

    res.json(item);
  })
);

/* ------------------------------------------------------------------ */
/* POST /api/items  - create a report                                  */
/* ------------------------------------------------------------------ */

router.post(
  '/',
  requireAuth,
  uploadPhoto,
  handle(async (req, res) => {
    const { type, title, category, description, item_date, location, private_details } =
      req.body;

    const errors = validateReport(req.body, type);
    if (Object.keys(errors).length) {
      return reject(req, res, 400, { message: FIX_FIELDS, errors });
    }

    const photo = req.file ? req.file.filename : null;
    const privateText = type === 'found' ? private_details.trim() : null;

    const [result] = await db.query(
      `INSERT INTO items
         (user_id, type, title, category, description, private_details,
          item_date, location, photo, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [
        req.user.id,
        type,
        title.trim(),
        category,
        description.trim(),
        privateText,
        item_date,
        location,
        photo,
      ]
    );

    res.status(201).json({ id: result.insertId, message: 'Report submitted.' });
  })
);

/* ------------------------------------------------------------------ */
/* PUT /api/items/:id  - edit your own report                          */
/* ------------------------------------------------------------------ */

router.put(
  '/:id',
  requireAuth,
  uploadPhoto,
  handle(async (req, res) => {
    const [rows] = await db.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
    const item = rows[0];

    if (!item) return reject(req, res, 404, { message: 'Report not found.' });
    if (Number(item.user_id) !== Number(req.user.id)) {
      return reject(req, res, 403, { message: 'You can only edit your own reports.' });
    }
    if (item.status === 'returned') {
      return reject(req, res, 400, { message: 'A returned item can no longer be edited.' });
    }

    // The type (lost / found) cannot be changed after the report is created
    const errors = validateReport(req.body, item.type);
    if (Object.keys(errors).length) {
      return reject(req, res, 400, { message: FIX_FIELDS, errors });
    }

    const { title, category, description, item_date, location, private_details } = req.body;
    const photo = req.file ? req.file.filename : item.photo;
    const privateText = item.type === 'found' ? private_details.trim() : null;

    await db.query(
      `UPDATE items
          SET title = ?, category = ?, description = ?, private_details = ?,
              item_date = ?, location = ?, photo = ?
        WHERE id = ?`,
      [
        title.trim(),
        category,
        description.trim(),
        privateText,
        item_date,
        location,
        photo,
        item.id,
      ]
    );

    // Remove the old photo file if it was replaced
    if (req.file && item.photo) fs.unlink(path.join(UPLOAD_DIR, item.photo), () => {});

    res.json({ message: 'Report updated.' });
  })
);

module.exports = router;