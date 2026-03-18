const router = require('express').Router();
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/generate/ideas — generate a batch of content ideas
router.post('/ideas', async (req, res, next) => {
  try {
    const { topic, tags, count = 5 } = req.body;

    const prompt = `You are a content strategist for a young entrepreneur who runs an agency and creates content about helping other agency owners scale. His audience is agency owners aged 18-35.

Generate ${count} unique, specific content ideas about: ${topic || 'helping agencies scale'}.
${tags?.length ? `Focus on these themes: ${tags.join(', ')}` : ''}

For each idea, return a JSON array with this exact structure:
[
  {
    "topic": "specific topic title (not vague)",
    "hook": "opening line for first 3 seconds — punchy, pattern interrupt",
    "core_idea": "one sentence: the main value/lesson",
    "talking_points": ["point 1", "point 2", "point 3", "point 4"],
    "title": "YouTube title (clickable, specific)",
    "thumbnail_idea": "visual concept for thumbnail",
    "cta": "what to tell viewers at the end",
    "tags": ["tag1", "tag2"],
    "platform": "both"
  }
]

Rules:
- Topics must be specific and actionable, not generic
- Hooks must be bold and create curiosity or shock
- Talking points are bullet structure only — no full sentences
- Titles should be specific numbers or outcomes when possible
- Only return the JSON array, no other text`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.trim();
    const ideas = JSON.parse(raw);
    res.json({ ideas });
  } catch (err) { next(err); }
});

// POST /api/generate/brief — generate full brief for a single idea
router.post('/brief', async (req, res, next) => {
  try {
    const { topic, platform } = req.body;

    const prompt = `You are a content strategist for a young agency owner who creates content about helping agencies scale (getting clients, fixing ads, sales, fulfilment, mindset).

Create a complete content brief for this topic: "${topic}"
Platform: ${platform || 'both YouTube and Instagram'}

Return a single JSON object:
{
  "topic": "refined specific topic",
  "hook": "opening line — first 3 seconds, pattern interrupt, bold statement",
  "core_idea": "the one main lesson or value in one sentence",
  "talking_points": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "title": "YouTube title — specific, curiosity-driven",
  "thumbnail_idea": "exactly what should be on the thumbnail visually",
  "cta": "the call to action at the end of the video",
  "tags": ["relevant", "tags"]
}

Only return the JSON, no other text.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.trim();
    const brief = JSON.parse(raw);
    res.json(brief);
  } catch (err) { next(err); }
});

// POST /api/generate/week — auto-generate a full week plan and save to DB
router.post('/week', async (req, res, next) => {
  try {
    const { week_of, focus_tags } = req.body;

    const prompt = `You are a content strategist for a young agency owner. Create a 5-day content plan (Mon-Fri) for the week of ${week_of}.

Mix of platforms: alternate between YouTube (long form) and Instagram Reels.
Focus themes: ${focus_tags?.join(', ') || 'getting clients, ads, sales, fulfilment, mindset'}

Return a JSON array of exactly 5 items, one per day Mon-Fri:
[
  {
    "day": "Monday",
    "date": "YYYY-MM-DD",
    "platform": "youtube" or "instagram",
    "topic": "specific topic",
    "hook": "first 3 seconds hook",
    "core_idea": "one sentence value",
    "talking_points": ["point 1", "point 2", "point 3", "point 4"],
    "title": "YouTube title or Instagram caption angle",
    "thumbnail_idea": "thumbnail concept",
    "cta": "call to action",
    "tags": ["tag1", "tag2"]
  }
]

Week starts on ${week_of}. Only return the JSON array.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = message.content[0].text.trim();
    const days = JSON.parse(raw);

    // Save each as an idea + plan entry
    const saved = [];
    for (const day of days) {
      const idea = await db.query(
        `INSERT INTO content_ideas (topic, hook, core_idea, talking_points, title, thumbnail_idea, cta, tags, platform, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'idea') RETURNING *`,
        [day.topic, day.hook, day.core_idea, day.talking_points, day.title, day.thumbnail_idea, day.cta, day.tags, day.platform]
      );
      const plan = await db.query(
        `INSERT INTO content_plan (idea_id, scheduled_date, platform) VALUES ($1,$2,$3) RETURNING *`,
        [idea.rows[0].id, day.date, day.platform]
      );
      saved.push({ ...idea.rows[0], plan_id: plan.rows[0].id, scheduled_date: day.date });
    }

    res.json({ week_of, items: saved });
  } catch (err) { next(err); }
});

module.exports = router;
