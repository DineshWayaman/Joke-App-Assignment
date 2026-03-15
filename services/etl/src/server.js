require('dotenv').config();
const express = require('express');
const amqp = require('amqplib');
const mysql = require('mysql2/promise');
const { enqueue, dequeue } = require('../../../shared/localBroker');

const port = Number(process.env.PORT || 3002);
const amqpUrl = process.env.AMQP_URL || 'amqp://localhost:5672';
const sourceQueueName = process.env.ETL_SOURCE_QUEUE || process.env.SUBMIT_QUEUE || 'submit_queue';
const publishTypeUpdates = (process.env.PUBLISH_TYPE_UPDATES || 'false').toLowerCase() === 'true';
const submitTypeUpdateQueue = process.env.SUBMIT_TYPE_UPDATE_QUEUE || 'sub_type_update';
const moderateTypeUpdateQueue = process.env.MODERATE_TYPE_UPDATE_QUEUE || 'mod_type_update';
const brokerMode = (process.env.BROKER_MODE || 'amqp').toLowerCase();

let channel;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'jokes_user',
  password: process.env.DB_PASSWORD || 'jokes_password',
  database: process.env.DB_NAME || 'jokes_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function writeToDatabase(payload) {
  const setup = String(payload.setup || '').trim();
  const punchline = String(payload.punchline || '').trim();
  const type = String(payload.type || '').trim();

  if (!setup || !punchline || !type) {
    throw new Error('Invalid message payload');
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const [insertTypeResult] = await connection.query('INSERT IGNORE INTO types(name) VALUES(?)', [type]);
    const isNewType = Number(insertTypeResult.affectedRows || 0) > 0;

    const [rows] = await connection.query('SELECT id FROM types WHERE name = ?', [type]);
    const typeId = rows[0]?.id;

    if (!typeId) {
      throw new Error('Type could not be resolved');
    }

    await connection.query('INSERT INTO jokes(setup, punchline, type_id) VALUES(?, ?, ?)', [
      setup,
      punchline,
      typeId,
    ]);

    await connection.commit();
    return { isNewType, type };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function startConsumer() {
  if (brokerMode === 'local') {
    setInterval(async () => {
      const message = await dequeue(sourceQueueName);
      if (!message) {
        return;
      }

      try {
        const payload = message.payload;
        const result = await writeToDatabase(payload);

        if (publishTypeUpdates && result.isNewType) {
          const eventPayload = {
            event: 'type_update',
            type: result.type,
            source: 'etl',
            at: new Date().toISOString(),
          };

          await enqueue(submitTypeUpdateQueue, eventPayload);
          await enqueue(moderateTypeUpdateQueue, eventPayload);
        }
      } catch (_error) {
      }
    }, 1000);

    return;
  }

  const connection = await amqp.connect(amqpUrl);
  channel = await connection.createChannel();

  await channel.assertQueue(sourceQueueName, { durable: true });
  await channel.assertQueue(submitTypeUpdateQueue, { durable: true });
  await channel.assertQueue(moderateTypeUpdateQueue, { durable: true });

  channel.consume(sourceQueueName, async (message) => {
    if (!message) {
      return;
    }

    try {
      const payload = JSON.parse(message.content.toString('utf8'));
      const result = await writeToDatabase(payload);

      if (publishTypeUpdates && result.isNewType) {
        const eventPayload = Buffer.from(
          JSON.stringify({
            event: 'type_update',
            type: result.type,
            source: 'etl',
            at: new Date().toISOString(),
          }),
        );

        channel.sendToQueue(submitTypeUpdateQueue, eventPayload, { persistent: true });
        channel.sendToQueue(moderateTypeUpdateQueue, eventPayload, { persistent: true });
      }

      channel.ack(message);
    } catch (error) {
      channel.nack(message, false, false);
    }
  });
}

const app = express();

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'etl', sourceQueueName, publishTypeUpdates, brokerMode });
});

app.listen(port, async () => {
  console.log(`ETL service listening on port ${port}`);
  try {
    await startConsumer();
    console.log('ETL consumer started');
  } catch (error) {
    console.error('Failed to start ETL consumer', error.message);
  }
});
