const fs = require('fs/promises');
const path = require('path');

function brokerDir() {
  return process.env.BROKER_DATA_DIR || path.join(process.cwd(), '..', '..', '.local', 'broker');
}

function queuePath(queueName) {
  return path.join(brokerDir(), `${queueName}.json`);
}

async function ensureDir() {
  await fs.mkdir(brokerDir(), { recursive: true });
}

async function readQueue(queueName) {
  try {
    const raw = await fs.readFile(queuePath(queueName), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
}

async function writeQueue(queueName, items) {
  await ensureDir();
  await fs.writeFile(queuePath(queueName), JSON.stringify(items, null, 2), 'utf8');
}

async function enqueue(queueName, payload) {
  const items = await readQueue(queueName);
  items.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    payload,
    at: new Date().toISOString(),
  });
  await writeQueue(queueName, items);
}

async function dequeue(queueName) {
  const items = await readQueue(queueName);
  if (!items.length) {
    return null;
  }
  const first = items.shift();
  await writeQueue(queueName, items);
  return first;
}

async function drain(queueName) {
  const items = await readQueue(queueName);
  await writeQueue(queueName, []);
  return items;
}

module.exports = {
  enqueue,
  dequeue,
  drain,
};
