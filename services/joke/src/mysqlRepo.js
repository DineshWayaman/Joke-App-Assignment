const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'jokes_user',
  password: process.env.DB_PASSWORD || 'jokes_password',
  database: process.env.DB_NAME || 'jokes_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function getTypes() {
  const [rows] = await pool.query('SELECT name FROM types ORDER BY name ASC');
  return rows.map((row) => row.name);
}

async function getJokesByType(type, count) {
  const safeCount = Number.isInteger(count) && count > 0 ? count : 1;

  if (type.toLowerCase() === 'any') {
    const [rows] = await pool.query(
      `SELECT jokes.setup, jokes.punchline, types.name AS type
       FROM jokes
       INNER JOIN types ON jokes.type_id = types.id
       ORDER BY RAND()
       LIMIT ?`,
      [safeCount],
    );
    return rows;
  }

  const [rows] = await pool.query(
    `SELECT jokes.setup, jokes.punchline, types.name AS type
     FROM jokes
     INNER JOIN types ON jokes.type_id = types.id
     WHERE types.name = ?
     ORDER BY RAND()
     LIMIT ?`,
    [type, safeCount],
  );

  return rows;
}

module.exports = {
  getTypes,
  getJokesByType,
};
