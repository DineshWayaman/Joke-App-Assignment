require('dotenv').config();
const express = require('express');
const path = require('path');
const { auth } = require('express-openid-connect');
const {
  pullNextSubmission,
  approveCurrentSubmission,
  rejectCurrentSubmission,
  startTypeUpdateConsumer,
} = require('./lib/queue');
const { readTypesCache, writeTypesCache } = require('./lib/typesCache');

const app = express();
const port = Number(process.env.PORT || 3003);
const oidcEnabled = (process.env.OIDC_ENABLED || 'false').toLowerCase() === 'true';
const queueConsumersEnabled = (process.env.ENABLE_QUEUE_CONSUMERS || 'true').toLowerCase() === 'true';
const moderatorRole = process.env.OIDC_MODERATOR_ROLE || 'moderator';
const roleClaim = process.env.OIDC_ROLE_CLAIM || 'roles';

function getUserRoles(user) {
  if (!user || typeof user !== 'object') {
    return [];
  }

  const claimValue = user[roleClaim] ?? user.roles ?? user.permissions ?? [];

  if (Array.isArray(claimValue)) {
    return claimValue.map(String);
  }

  if (typeof claimValue === 'string' && claimValue.trim()) {
    return claimValue.split(/[\s,]+/).filter(Boolean);
  }

  return [];
}

function getAuthStatus(req) {
  if (!oidcEnabled) {
    return {
      enabled: false,
      authenticated: true,
      roles: [moderatorRole],
      user: {
        name: 'Local Developer',
        email: 'local@example.test',
      },
    };
  }

  const authenticated = Boolean(req.oidc?.isAuthenticated?.());
  const user = authenticated ? req.oidc.user || {} : null;

  return {
    enabled: true,
    authenticated,
    roles: getUserRoles(user),
    user,
  };
}

function requireLogin(req, res, next) {
  const authStatus = getAuthStatus(req);

  if (authStatus.authenticated) {
    req.authStatus = authStatus;
    return next();
  }

  return res.status(401).json({
    error: 'Authentication required',
    loginUrl: '/login',
  });
}

function requireModeratorRole(req, res, next) {
  const authStatus = req.authStatus || getAuthStatus(req);

  if (authStatus.roles.includes(moderatorRole)) {
    req.authStatus = authStatus;
    return next();
  }

  return res.status(403).json({
    error: `Moderator role '${moderatorRole}' is required`,
  });
}

if (oidcEnabled) {
  app.use(
    auth({
      authRequired: false,
      auth0Logout: false,
      idpLogout: true,
      secret: process.env.SESSION_SECRET || 'replace-me-in-production',
      baseURL: process.env.OIDC_BASE_URL || `http://localhost:${port}`,
      clientID: process.env.OIDC_CLIENT_ID,
      clientSecret: process.env.OIDC_CLIENT_SECRET,
      issuerBaseURL: process.env.OIDC_ISSUER_BASE_URL,
      authorizationParams: {
        response_type: 'code',
        scope: process.env.OIDC_SCOPE || 'openid profile email',
        audience: process.env.OIDC_AUDIENCE || undefined,
      },
    }),
  );
}

app.use(express.json());
app.use(
  express.static(path.join(__dirname, '..', 'public'), {
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    },
  }),
);

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'moderate',
    oidcEnabled,
    moderatorRole,
    queueConsumersEnabled,
  });
});

app.get('/auth/status', (req, res) => {
  const authStatus = getAuthStatus(req);

  res.json({
    ...authStatus,
    loginUrl: oidcEnabled ? '/login' : null,
    logoutUrl: oidcEnabled ? '/logout' : null,
  });
});

app.get('/types', requireLogin, async (_req, res) => {
  try {
    const types = await readTypesCache();
    res.json({ types });
  } catch (_error) {
    res.status(500).json({ error: 'Failed to read types cache' });
  }
});

app.get('/moderate', requireLogin, async (_req, res) => {
  if (!queueConsumersEnabled) {
    return res.json({
      available: false,
      message: 'Queue consumers are disabled in local browser-test mode',
    });
  }

  try {
    const pending = await pullNextSubmission();

    if (!pending) {
      return res.json({ available: false, message: 'No jokes awaiting moderation' });
    }

    return res.json({
      available: true,
      joke: {
        setup: pending.setup,
        punchline: pending.punchline,
        type: pending.type,
      },
    });
  } catch (_error) {
    return res.status(500).json({ error: 'Failed to retrieve moderation item' });
  }
});

app.post('/moderated', requireLogin, requireModeratorRole, async (req, res) => {
  if (!queueConsumersEnabled) {
    return res.status(503).json({
      error: 'Queue consumers are disabled in local browser-test mode',
    });
  }

  try {
    const setup = String(req.body.setup || '').trim();
    const punchline = String(req.body.punchline || '').trim();
    const type = String(req.body.type || '').trim();
    const action = String(req.body.action || 'approve').toLowerCase();

    if (action === 'reject') {
      await rejectCurrentSubmission();
      return res.status(200).json({ message: 'Submission rejected and removed from queue' });
    }

    if (!setup || !punchline || !type) {
      return res.status(400).json({ error: 'setup, punchline and type are required' });
    }

    await approveCurrentSubmission({ setup, punchline, type });
    return res.status(201).json({ message: 'Moderated joke queued for ETL' });
  } catch (error) {
    return res.status(409).json({ error: error.message || 'No pending item' });
  }
});

app.listen(port, async () => {
  console.log(`Moderate service listening on port ${port}`);

  if (!queueConsumersEnabled) {
    console.log('Moderate queue consumers disabled for local browser-test mode');
    return;
  }

  try {
    await startTypeUpdateConsumer(async (nextType) => {
      const types = await readTypesCache();
      await writeTypesCache([...types, nextType]);
    });
    console.log('Moderate type_update consumer started');
  } catch (error) {
    console.error('Moderate type_update consumer failed', error.message);
  }
});
