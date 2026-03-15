const statusEl = document.getElementById('status');
const setupEl = document.getElementById('setup');
const punchlineEl = document.getElementById('punchline');
const typeSelectEl = document.getElementById('typeSelect');
const typeInputEl = document.getElementById('typeInput');
const approveBtn = document.getElementById('approveBtn');
const rejectBtn = document.getElementById('rejectBtn');
const authStatusEl = document.getElementById('authStatus');
const loginLinkEl = document.getElementById('loginLink');
const logoutLinkEl = document.getElementById('logoutLink');

let pollTimer;
let isAuthenticated = false;

function setUiEnabled(enabled) {
  setupEl.disabled = !enabled;
  punchlineEl.disabled = !enabled;
  typeSelectEl.disabled = !enabled;
  typeInputEl.disabled = !enabled;
  approveBtn.disabled = !enabled;
  rejectBtn.disabled = !enabled;
}

async function loadAuthStatus() {
  try {
    const response = await fetch('/auth/status');
    if (!response.ok) {
      throw new Error('Unable to read auth status');
    }

    const data = await response.json();
    isAuthenticated = Boolean(data.authenticated);

    loginLinkEl.style.display = data.enabled && !data.authenticated ? 'inline-block' : 'none';
    logoutLinkEl.style.display = data.enabled && data.authenticated ? 'inline-block' : 'none';

    if (data.loginUrl) {
      loginLinkEl.href = data.loginUrl;
    }

    if (data.logoutUrl) {
      logoutLinkEl.href = data.logoutUrl;
    }

    const userName = data.user?.name || data.user?.email || 'Moderator';
    authStatusEl.textContent = data.enabled
      ? data.authenticated
        ? `Signed in as ${userName}`
        : 'Login required to access moderation queue'
      : 'OIDC disabled for local development';

    setUiEnabled(isAuthenticated);
  } catch (_error) {
    authStatusEl.textContent = 'Unable to verify authentication status';
    setUiEnabled(false);
  }
}

async function loadTypes() {
  if (!isAuthenticated) {
    return;
  }

  try {
    const response = await fetch('/types');
    if (!response.ok) {
      return;
    }

    const data = await response.json();
    const current = typeSelectEl.value;

    typeSelectEl.innerHTML = '';

    for (const type of data.types || []) {
      const option = document.createElement('option');
      option.value = type;
      option.textContent = type;
      typeSelectEl.appendChild(option);
    }

    if ([...typeSelectEl.options].some((option) => option.value === current)) {
      typeSelectEl.value = current;
    }
  } catch (_error) {
  }
}

function setPending(joke) {
  setupEl.value = joke.setup || '';
  punchlineEl.value = joke.punchline || '';
  typeInputEl.value = '';
  if (joke.type) {
    typeSelectEl.value = joke.type;
  }
}

async function pollModerationQueue() {
  if (!isAuthenticated) {
    statusEl.textContent = 'Login required before moderation can begin';
    return;
  }

  try {
    const response = await fetch('/moderate');
    if (!response.ok) {
      if (response.status === 401) {
        statusEl.textContent = 'Login required before moderation can begin';
        setUiEnabled(false);
        return;
      }
      statusEl.textContent = 'Error retrieving queue item';
      return;
    }

    const data = await response.json();
    if (!data.available) {
      statusEl.textContent = data.message || 'No jokes awaiting moderation';
      return;
    }

    statusEl.textContent = 'Joke ready for moderation';
    setPending(data.joke);
  } catch (_error) {
    statusEl.textContent = 'Error retrieving queue item';
  }
}

async function submitModeration(action) {
  if (!isAuthenticated) {
    statusEl.textContent = 'Login required';
    return;
  }

  const typeOverride = typeInputEl.value.trim();
  const type = typeOverride || typeSelectEl.value;

  if (action === 'approve' && (!setupEl.value.trim() || !punchlineEl.value.trim() || !type)) {
    statusEl.textContent = 'Setup, punchline and type are required';
    return;
  }

  const payload =
    action === 'reject'
      ? { action: 'reject' }
      : {
          action: 'approve',
          setup: setupEl.value.trim(),
          punchline: punchlineEl.value.trim(),
          type,
        };

  try {
    const response = await fetch('/moderated', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok) {
      statusEl.textContent = body.error || 'Moderation failed';
      return;
    }

    statusEl.textContent = body.message || 'Moderation updated';
    setupEl.value = '';
    punchlineEl.value = '';
    typeInputEl.value = '';
    await pollModerationQueue();
  } catch (_error) {
    statusEl.textContent = 'Moderation failed';
  }
}

approveBtn.addEventListener('click', () => submitModeration('approve'));
rejectBtn.addEventListener('click', () => submitModeration('reject'));

async function start() {
  await loadAuthStatus();
  await loadTypes();
  await pollModerationQueue();

  pollTimer = setInterval(async () => {
    await loadAuthStatus();
    await loadTypes();
    await pollModerationQueue();
  }, 1000);
}

start();

window.addEventListener('beforeunload', () => {
  if (pollTimer) {
    clearInterval(pollTimer);
  }
});
