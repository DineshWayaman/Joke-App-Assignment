const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const mongoDbName = process.env.MONGO_DB_NAME || 'jokes_db';
const mongoCollection = process.env.MONGO_COLLECTION || 'jokes';

let client;
let collection;

async function getCollection() {
  if (collection) {
    return collection;
  }

  client = new MongoClient(mongoUrl);
  await client.connect();
  collection = client.db(mongoDbName).collection(mongoCollection);
  return collection;
}

async function getTypes() {
  const jokesCollection = await getCollection();
  const types = await jokesCollection.distinct('type');
  return types.filter(Boolean).sort();
}

async function getJokesByType(type, count) {
  const safeCount = Number.isInteger(count) && count > 0 ? count : 1;
  const jokesCollection = await getCollection();

  const match = type.toLowerCase() === 'any' ? {} : { type };

  const rows = await jokesCollection
    .aggregate([
      { $match: match },
      { $sample: { size: safeCount } },
      { $project: { _id: 0, setup: 1, punchline: 1, type: 1 } },
    ])
    .toArray();

  return rows;
}

module.exports = {
  getTypes,
  getJokesByType,
};
