const express = require('express');
const db = require('../config/db');
const db =db.promise();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { handle, ClientError } = require('../utils/handle');

const router = express.Router();

// Every route in this file is for administrators only
router.use(requireAuth, requireAdmin);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Runs work(conn) inside a database transaction
async function inTransaction(work) {
const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Loads a claim and its item and locks both rows, so two admins cannot clash
async function lockClaimAndItem(conn, claimId) {
  const [claims] = await conn.query('SELECT * FROM claims WHERE id = ? FOR UPDATE', [claimId]);
  const claim = claims[0];
  if (!claim) throw new ClientError(404, 'Claim not found.');

  const [items] = await conn.query('SELECT * FROM items WHERE id = ? FOR UPDATE', [claim.item_id]);
  return { claim, item: items[0] };
}

/* ------------------------------------------------------------------ */
/* GET /api/admin/items  - every report, including private details     */
/* ------------------------------------------------------------------ */

router.get(
  '/items',
  handle(async (req, res) => {
    const [rows] = await db.query(
      `SELECT i.*, u.name AS reporter_name, u.email AS reporter_email
         FROM items i
         JOIN users u ON u.id = i.user_id
        ORDER BY i.created_at DESC`
    );
    res.json(rows);
  })
);

/* ------------------------------------------------------------------ */
/* GET /api/admin/claims  - every claim with its evidence              */
/* ------------------------------------------------------------------ */

router.get(
  '/claims',
  handle(async (req, res) => {
    const [rows] = await db.query((
      `SELECT c.id, c.item_id, c.status, c.evidence, c.admin_reason, c.created_at,
              i.title, i.status AS item_status, i.private_details,
              u.name AS claimant_name, u.email AS claimant_email
         FROM claims c
         JOIN items i ON i.id = c.item_id
         JOIN users u ON u.id = c.claimant_id
        ORDER BY c.created_at DESC`
    ));
    res.json(rows);
  })
);

/* ------------------------------------------------------------------ */
/* PATCH /api/admin/claims/:id/decision  - approve or reject           */
/* body: { decision: 'approved' | 'rejected', reason }                */
/* ------------------------------------------------------------------ */

router.patch(
  '/claims/:id/decision',
  handle(async (req, res) => {
    const { decision } = req.body;
    const reason = (req.body.reason || '').trim();

    if (!['approved', 'rejected'].includes(decision) || !reason) {
      throw new ClientError(400, 'Choose approve or reject and give a reason.');
    }

    await inTransaction(async (conn) => {
      const { claim, item } = await lockClaimAndItem(conn, req.params.id);

      if (item.status === 'returned')
        throw new ClientError(400, 'This item has already been returned.');
      if (claim.status !== 'pending')
        throw new ClientError(400, 'This claim has already been decided.');

      if (decision === 'approved') {
        const [rows] = await conn.query(
          "SELECT COUNT(*) AS n FROM claims WHERE item_id = ? AND status = 'approved'",
          [claim.item_id]
        );
        if (rows[0].n > 0)
          throw new ClientError(409, 'Another claim is already approved for this item.');
      }

      await conn.query('UPDATE claims SET status = ?, admin_reason = ? WHERE id = ?', [
        decision,
        reason,
        claim.id,
      ]);
    });

    res.json({ message: `Claim ${decision}.` });
  })
);

/* ------------------------------------------------------------------ */
/* PATCH /api/admin/claims/:id/return  - collection confirmed          */
/* Only an approved claim can be marked collected.                     */
/* ------------------------------------------------------------------ */

router.patch(
  '/claims/:id/return',
  handle(async (req, res) => {
    await inTransaction(async (conn) => {
      const { claim, item } = await lockClaimAndItem(conn, req.params.id);

      if (claim.status !== 'approved')
        throw new ClientError(400, 'Only an approved claim can be marked as collected.');
      if (item.status === 'returned')
        throw new ClientError(400, 'This item is already marked as returned.');

      await conn.query("UPDATE items SET status = 'returned' WHERE id = ?", [item.id]);

      // Any other waiting claims on this item can no longer succeed
      await conn.query(
        `UPDATE claims
            SET status = 'rejected',
                admin_reason = 'The item was returned to another claimant.'
          WHERE item_id = ? AND status = 'pending'`,
        [item.id]
      );
    });

    res.json({ message: 'Item marked as returned.' });
  })
);

module.exports = router;