const express = require('express');
const db = require('../config/db').promise();
const { requireAuth } = require('../middleware/auth');
const { handle, ClientError } = require('../utils/handle');

const router = express.Router();

const MIN_EVIDENCE = 20;

/* ------------------------------------------------------------------ */
/* POST /api/claims  - a student claims a found item                   */
/* body: { item_id, evidence }                                         */
/* ------------------------------------------------------------------ */

router.post(
  '/',
  requireAuth,
  handle(async (req, res) => {
    const itemId = Number(req.body.item_id);
    const evidence = (req.body.evidence || '').trim();

    if (!itemId) throw new ClientError(400, 'Choose an item to claim.');
    if (evidence.length < MIN_EVIDENCE) {
      throw new ClientError(
        400,
        `Explain why this item is yours in at least ${MIN_EVIDENCE} characters. Mention details only the owner would know.`
      );
    }

    const [items] = await db.query(
      'SELECT id, user_id, type, status FROM items WHERE id = ?',
      [itemId]
    );
    const item = items[0];

    if (!item) throw new ClientError(404, 'Item not found.');
    if (item.type !== 'found') throw new ClientError(400, 'Only found items can be claimed.');
    if (Number(item.user_id) === Number(req.user.id))
      throw new ClientError(403, 'You cannot claim an item that you reported.');
    if (item.status === 'returned')
      throw new ClientError(400, 'This item has already been returned and can no longer be claimed.');

    const [mine] = await db.query(
      "SELECT id FROM claims WHERE item_id = ? AND claimant_id = ? AND status IN ('pending', 'approved')",
      [itemId, req.user.id]
    );
    if (mine.length) throw new ClientError(409, 'You already have an active claim on this item.');

    const [approved] = await db.query(
      "SELECT id FROM claims WHERE item_id = ? AND status = 'approved'",
      [itemId]
    );
    if (approved.length)
      throw new ClientError(409, 'Another claim has already been approved for this item.');

    const [result] = await db.query(
      'INSERT INTO claims (item_id, claimant_id, evidence) VALUES (?, ?, ?)',
      [itemId, req.user.id, evidence]
    );

    res.status(201).json({ id: result.insertId, message: 'Claim sent for review.' });
  })
);

/* ------------------------------------------------------------------ */
/* GET /api/claims/mine  - only the logged-in student's own claims     */
/* ------------------------------------------------------------------ */

router.get(
  '/mine',
  requireAuth,
  handle(async (req, res) => {
    const [rows] = await db.query(
      `SELECT c.id, c.item_id, c.status, c.evidence, c.admin_reason, c.created_at,
              i.title, i.photo, i.status AS item_status
         FROM claims c
         JOIN items i ON i.id = c.item_id
        WHERE c.claimant_id = ?
        ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  })
);

module.exports = router;