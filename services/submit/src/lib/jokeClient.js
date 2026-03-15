const baseUrl = process.env.JOKE_SERVICE_URL || 'http://localhost:3000';

async function fetchTypesFromJokeService() {
  const response = await fetch(`${baseUrl}/types`);

  if (!response.ok) {
    throw new Error(`Joke service returned ${response.status}`);
  }

  const data = await response.json();
  return Array.isArray(data.types) ? data.types : [];
}

module.exports = {
  fetchTypesFromJokeService,
};
