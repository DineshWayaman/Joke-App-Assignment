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

async function insertJoke({ setup, punchline, type }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query('INSERT IGNORE INTO types(name) VALUES(?)', [type]);

    const [typeRows] = await connection.query('SELECT id FROM types WHERE name = ?', [type]);
    const typeId = typeRows[0]?.id;

    if (!typeId) {
      throw new Error('Unable to resolve joke type id');
    }

    await connection.query(
      'INSERT INTO jokes(setup, punchline, type_id) VALUES(?, ?, ?)',
      [setup, punchline, typeId],
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getTypes,
  insertJoke,
};
