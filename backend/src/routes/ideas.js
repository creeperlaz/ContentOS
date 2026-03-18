const router = require('express').Router();
const db = require('../db');

// GET /api/ideas
router.get('/', async (req, res, next) => {
  try {
    const { tag, platform, status } = req.query;
    let where = [];
    let params = [];
    if (tag)      { params.push(tag);      where.push(`$${params.length} = ANY(tags)`); }
    if (platform) { params.push(platform); where.push(`platform = $${params.length}`); }
    if (status)   { params.push(status);   where.push(`status = $${params.length}`); }
    const sql = `SELECT * FROM content_ideas ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC`;
    const r = await db.query(sql, params);
    res.json(r.rows);
  } catch (err) { next(err); }
});

// POST /api/ideas
router.post('/', async (req, res, next) => {
  try {
    const { topic, hook, core_idea, talking_points, title, thumbnail_idea, cta, tags, platform } = req.body;
    const r = await db.query(
      `INSERT INTO content_ideas (topic, hook, core_idea, talking_points, title, thumbnail_idea, cta, tags, platform)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [topic, hook||null, core_idea||null, talking_points||[], title||null, thumbnail_idea||null, cta||null, tags||[], platform||'both']
    );
    res.status(201).json(r.rows[0]);
  } catch (err) { next(err); }
});

// PATCH /api/ideas/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { topic, hook, core_idea, talking_points, title, thumbnail_idea, cta, tags, platform, status } = req.body;
    const r = await db.query(
      `UPDATE content_ideas SET
        topic          = COALESCE($1, topic),
        hook           = COALESCE($2, hook),
        core_idea      = COALESCE($3, core_idea),
        talking_points = COALESCE($4, talking_points),
        title          = COALESCE($5, title),
        thumbnail_idea = COALESCE($6, thumbnail_idea),
        cta            = COALESCE($7, cta),
        tags           = COALESCE($8, tags),
        platform       = COALESCE($9, platform),
        status         = COALESCE($10, status),
        updated_at     = NOW()
       WHERE id = $11 RETURNING *`,
      [topic, hook, core_idea, talking_points, title, thumbnail_idea, cta, tags, platform, status, req.params.id]
    );
    res.json(r.rows[0]);
  } catch (err) { next(err); }
});

// DELETE /api/ideas/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await db.query(`DELETE FROM content_ideas WHERE id=$1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
