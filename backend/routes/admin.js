const router = require('express').Router();
const db = require('../db'); // your mysql2 promise pool
const { requireAuth, requireAdmin } = require('../middleware/auth');
router.use(requireAuth, requireAdmin);

router.get('/claims', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id, c.status, c.evidence, c.admin_reason, i.title, i.status AS item_status, u.name AS claimant
     FROM claims c JOIN items i ON i.id=c.item_id JOIN users u ON u.id=c.claimant_id
     ORDER BY c.created_at DESC`);
  res.json(rows);
});

router.patch('/claims/:id/decision', async (req, res) => {
  const { decision, reason } = req.body;
  if (!['approved', 'rejected'].includes(decision) || !reason?.trim())
    return res.status(400).json({ message: 'Choose approve/reject and give a reason.' });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[c]] = await conn.query(
      `SELECT c.*, i.status AS item_status FROM claims c JOIN items i ON i.id=c.item_id
       WHERE c.id=? FOR UPDATE`, [req.params.id]);
    if (!c) throw new Error('Claim not found.');
    if (c.item_status === 'returned') throw new Error('Item already returned.');
    if (c.status !== 'pending') throw new Error('Claim already decided.');
    if (decision === 'approved') {
      const [[x]] = await conn.query(
        `SELECT COUNT(*) n FROM claims WHERE item_id=? AND status='approved'`, [c.item_id]);
      if (x.n > 0) throw new Error('Another claim is already approved for this item.');
    }
    await conn.query('UPDATE claims SET status=?, admin_reason=? WHERE id=?', [decision, reason, c.id]);
    await conn.commit();
    res.json({ message: `Claim ${decision}.` });
  } catch (e) { await conn.rollback(); res.status(400).json({ message: e.message }); }
  finally { conn.release(); }
});

router.patch('/claims/:id/return', async (req, res) => {
  const [[c]] = await db.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  if (!c || c.status !== 'approved')
    return res.status(400).json({ message: 'Only an approved claim can be marked collected.' });
  await db.query(`UPDATE items SET status='returned' WHERE id=?`, [c.item_id]);
  res.json({ message: 'Item marked as returned.' });
});
module.exports = router;