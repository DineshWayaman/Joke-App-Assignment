const dbMode = (process.env.DB_MODE || 'MYSQL').toUpperCase();

const mysqlRepo = require('./mysqlRepo');
const mongoRepo = require('./mongoRepo');

function getRepo() {
  if (dbMode === 'MONGO') {
    return mongoRepo;
  }
  return mysqlRepo;
}

async function getTypes() {
  return getRepo().getTypes();
}

async function getJokesByType(type, count) {
  return getRepo().getJokesByType(type, count);
}

module.exports = {
  getTypes,
  getJokesByType,
  dbMode,
};
