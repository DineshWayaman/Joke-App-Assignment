const form = document.getElementById('jokeForm');
const typeSelect = document.getElementById('type');
const statusEl = document.getElementById('status');

async function loadTypes() {
  try {
    const response = await fetch('/types');
    if (!response.ok) return;

    const data = await response.json();
    const current = typeSelect.value;

    typeSelect.innerHTML = '<option value="">-- Select --</option>';

    for (const type of data.types || []) {
      const option = document.createElement('option');
      option.value = type;
      option.textContent = type;
      typeSelect.appendChild(option);
    }

    if ([...typeSelect.options].some((option) => option.value === current)) {
      typeSelect.value = current;
    }
  } catch (_error) {
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  statusEl.textContent = '';

  const setup = form.setup.value.trim();
  const punchline = form.punchline.value.trim();
  const type = form.type.value.trim();
  const newType = form.newType.value.trim();

  if (!setup || !punchline || (!type && !newType)) {
    statusEl.textContent = 'Please complete setup, punchline and type/new type.';
    return;
  }

  try {
    const response = await fetch('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setup, punchline, type, newType }),
    });

    if (!response.ok) {
      statusEl.textContent = 'Failed to submit joke.';
      return;
    }

    statusEl.textContent = 'Joke submitted successfully.';
    form.reset();
    await loadTypes();
  } catch (_error) {
    statusEl.textContent = 'Failed to submit joke.';
  }
});

typeSelect.addEventListener('click', loadTypes);
loadTypes();
