const typeSelect = document.getElementById('typeSelect');
const fetchJokeBtn = document.getElementById('fetchJokeBtn');
const setupEl = document.getElementById('setup');
const punchlineEl = document.getElementById('punchline');

async function loadTypes() {
  try {
    const response = await fetch('/types');
    if (!response.ok) return;
    const data = await response.json();

    const current = typeSelect.value;
    const values = ['any', ...(data.types || [])];

    typeSelect.innerHTML = '';
    for (const value of values) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      typeSelect.appendChild(option);
    }

    if (values.includes(current)) {
      typeSelect.value = current;
    }
  } catch (_error) {
  }
}

async function getJoke() {
  setupEl.textContent = '';
  punchlineEl.textContent = '';

  try {
    const type = encodeURIComponent(typeSelect.value || 'any');
    const response = await fetch(`/joke/${type}?count=1`);
    if (!response.ok) {
      setupEl.textContent = 'Unable to load a joke right now.';
      return;
    }

    const data = await response.json();
    const joke = data.jokes && data.jokes[0];

    if (!joke) {
      setupEl.textContent = 'No jokes available for this type.';
      return;
    }

    setupEl.textContent = joke.setup;
    setTimeout(() => {
      punchlineEl.textContent = joke.punchline;
    }, 3000);
  } catch (_error) {
    setupEl.textContent = 'Unable to load a joke right now.';
  }
}

typeSelect.addEventListener('click', loadTypes);
fetchJokeBtn.addEventListener('click', getJoke);

loadTypes();
