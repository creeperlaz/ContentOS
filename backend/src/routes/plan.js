const router = require('express').Router();
const db = require('../db');

// GET /api/plan?week_of=2026-03-16
router.get('/', async (req, res, next) => {
  try {
    const { week_of } = req.query;
    // Default to current week Monday
    const monday = week_of || (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(d.setDate(diff)).toISOString().split('T')[0];
    })();
    const r = await db.query(
      `SELECT cp.*, ci.topic, ci.hook, ci.core_idea, ci.talking_points,
              ci.title, ci.thumbnail_idea, ci.cta, ci.tags, ci.platform AS idea_platform
       FROM content_plan cp
       JOIN content_ideas ci ON ci.id = cp.idea_id
       WHERE cp.scheduled_date >= $1::date AND cp.scheduled_date < $1::date + 7
       ORDER BY cp.scheduled_date ASC`,
      [monday]
    );
    res.json({ week_of: monday, items: r.rows });
  } catch (err) { next(err); }
});

// POST /api/plan — schedule an idea on a date
router.post('/', async (req, res, next) => {
  try {
    const { idea_id, scheduled_date, platform } = req.body;
    const r = await db.query(
      `INSERT INTO content_plan (idea_id, scheduled_date, platform) VALUES ($1,$2,$3) RETURNING *`,
      [idea_id, scheduled_date, platform || 'youtube']
    );
    res.status(201).json(r.rows[0]);
  } catch (err) { next(err); }
});

// PATCH /api/plan/:id — update status
router.patch('/:id', async (req, res, next) => {
  try {
    const { status, scheduled_date } = req.body;
    const r = await db.query(
      `UPDATE content_plan SET
        status         = COALESCE($1, status),
        scheduled_date = COALESCE($2, scheduled_date)
       WHERE id=$3 RETURNING *`,
      [status, scheduled_date, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// DELETE /api/plan/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await db.query(`DELETE FROM content_plan WHERE id=$1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
