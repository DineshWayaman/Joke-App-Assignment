require('dotenv').config();
const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const { getTypes, insertJoke } = require('./db');
const { fetchTypesFromJokeService } = require('./lib/jokeClient');
const { readTypesCache, writeTypesCache } = require('./lib/typesCache');
const { publishSubmission } = require('./lib/queue');
const { startTypeUpdateConsumer } = require('./lib/typeUpdateConsumer');
const swaggerSpec = require('./swagger');

const app = express();
const port = Number(process.env.PORT || 3001);
const submitMode = (process.env.SUBMIT_MODE || 'queue').toLowerCase();
const typesSyncMode = (process.env.TYPES_SYNC_MODE || 'http').toLowerCase();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @openapi
 * /types:
 *   get:
 *     summary: Get all joke types
 *     responses:
 *       200:
 *         description: List of available joke types
 */
app.get('/types', async (_req, res) => {
  try {
    if (submitMode === 'direct') {
      const types = await getTypes();
      return res.json({ types, source: 'database' });
    }

    if (typesSyncMode === 'events') {
      const cachedTypes = await readTypesCache();
      return res.json({ types: cachedTypes, source: 'event_cache' });
    }

    try {
      const types = await fetchTypesFromJokeService();
      const cached = await writeTypesCache(types);
      return res.json({ types: cached, source: 'joke_service' });
    } catch (_error) {
      const cachedTypes = await readTypesCache();
      return res.json({ types: cachedTypes, source: 'cache' });
    }
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load types' });
  }
});

/**
 * @openapi
 * /submit:
 *   post:
 *     summary: Submit a new joke
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - setup
 *               - punchline
 *             properties:
 *               setup:
 *                 type: string
 *               punchline:
 *                 type: string
 *               type:
 *                 type: string
 *               newType:
 *                 type: string
 *     responses:
 *       201:
 *         description: Joke accepted
 */
app.post('/submit', async (req, res) => {
  try {
    const setup = String(req.body.setup || '').trim();
    const punchline = String(req.body.punchline || '').trim();
    const selectedType = String(req.body.type || '').trim();
    const newType = String(req.body.newType || '').trim();

    const resolvedType = newType || selectedType;

    if (!setup || !punchline || !resolvedType) {
      return res.status(400).json({ error: 'setup, punchline, and type/newType are required' });
    }

    if (submitMode === 'direct') {
      await insertJoke({
        setup,
        punchline,
        type: resolvedType,
      });
      return res.status(201).json({ message: 'Joke submitted successfully', mode: 'direct' });
    }

    await publishSubmission({
      setup,
      punchline,
      type: resolvedType,
      submittedAt: new Date().toISOString(),
    });

    return res.status(201).json({ message: 'Joke queued successfully', mode: 'queue' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to submit joke' });
  }
});

/**
 * @openapi
 * /docs:
 *   get:
 *     summary: OpenAPI documentation UI
 *     responses:
 *       200:
 *         description: Swagger UI HTML
 */

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'submit', mode: submitMode, typesSyncMode });
});

app.listen(port, () => {
  console.log(`Submit service listening on port ${port}`);

  if (submitMode !== 'direct' && typesSyncMode === 'events') {
    startTypeUpdateConsumer()
      .then(() => {
        console.log('Submit type_update consumer started');
      })
      .catch((error) => {
        console.error('Submit type_update consumer failed', error.message);
      });
  }
});
