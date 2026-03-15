const amqp = require('amqplib');
const { readTypesCache, writeTypesCache } = require('./typesCache');
const { drain } = require('../../../../shared/localBroker');

const amqpUrl = process.env.AMQP_URL || 'amqp://localhost:5672';
const typeUpdateQueue = process.env.SUBMIT_TYPE_UPDATE_QUEUE || 'sub_type_update';
const brokerMode = (process.env.BROKER_MODE || 'amqp').toLowerCase();

async function startTypeUpdateConsumer() {
  if (brokerMode === 'local') {
    setInterval(async () => {
      try {
        const events = await drain(typeUpdateQueue);
        if (!events.length) {
          return;
        }

        const current = await readTypesCache();
        const nextTypes = [...current];

        for (const event of events) {
          const updatedType = String(event?.payload?.type || '').trim();
          if (updatedType) {
            nextTypes.push(updatedType);
          }
        }

        await writeTypesCache(nextTypes);
      } catch (_error) {
      }
    }, 1000);

    return;
  }

  const connection = await amqp.connect(amqpUrl);
  const channel = await connection.createChannel();

  await channel.assertQueue(typeUpdateQueue, { durable: true });

  channel.consume(typeUpdateQueue, async (message) => {
    if (!message) {
      return;
    }

    try {
      const payload = JSON.parse(message.content.toString('utf8'));
      const updatedType = String(payload.type || '').trim();

      if (updatedType) {
        const current = await readTypesCache();
        await writeTypesCache([...current, updatedType]);
      }

      channel.ack(message);
    } catch (_error) {
      channel.nack(message, false, false);
    }
  });
}

module.exports = {
  startTypeUpdateConsumer,
};
