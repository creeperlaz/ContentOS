require('dotenv').config({ override: false });
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: true }));
app.use(express.json());

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
}

app.use('/api/ideas',    require('./routes/ideas'));
app.use('/api/plan',     require('./routes/plan'));
app.use('/api/generate', require('./routes/generate'));

app.get('/health', (_, res) => res.json({ ok: true }));

if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../../frontend/dist/index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`🎬 ContentOS running on http://localhost:${PORT}`));
