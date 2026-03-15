require('dotenv').config();
const express = require('express');
const path = require('path');
const { getTypes, getJokesByType, dbMode } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'joke', dbMode });
});

app.get('/types', async (_req, res) => {
  try {
    const types = await getTypes();
    res.json({ types });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load joke types' });
  }
});

app.get('/joke/:type', async (req, res) => {
  try {
    const type = req.params.type;
    const requestedCount = req.query.count ? Number(req.query.count) : 1;

    if (!type) {
      return res.status(400).json({ error: 'Type path parameter is required' });
    }

    if (Number.isNaN(requestedCount) || requestedCount < 1) {
      return res.status(400).json({ error: 'count must be a positive integer' });
    }

    const jokes = await getJokesByType(type, requestedCount);
    return res.json({ count: jokes.length, jokes });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve jokes' });
  }
});

app.listen(port, () => {
  console.log(`Joke service listening on port ${port}`);
});
