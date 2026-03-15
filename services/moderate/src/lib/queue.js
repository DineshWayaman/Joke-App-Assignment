const amqp = require('amqplib');
const { enqueue, dequeue, drain } = require('../../../../shared/localBroker');

const amqpUrl = process.env.AMQP_URL || 'amqp://localhost:5672';
const submitQueue = process.env.SUBMIT_QUEUE || 'submit_queue';
const moderatedQueue = process.env.MODERATED_QUEUE || 'moderated_queue';
const moderateTypeUpdateQueue = process.env.MODERATE_TYPE_UPDATE_QUEUE || 'mod_type_update';
const brokerMode = (process.env.BROKER_MODE || 'amqp').toLowerCase();

let connection;
let channel;
let pendingMessage;
let pendingLocal;

async function getChannel() {
  if (channel) {
    return channel;
  }

  connection = await amqp.connect(amqpUrl);
  channel = await connection.createChannel();

  await channel.assertQueue(submitQueue, { durable: true });
  await channel.assertQueue(moderatedQueue, { durable: true });
  await channel.assertQueue(moderateTypeUpdateQueue, { durable: true });

  return channel;
}

async function pullNextSubmission() {
  if (brokerMode === 'local') {
    if (pendingLocal) {
      return pendingLocal.payload;
    }

    const item = await dequeue(submitQueue);
    if (!item) {
      return null;
    }

    pendingLocal = item;
    return item.payload;
  }

  if (pendingMessage) {
    return JSON.parse(pendingMessage.content.toString('utf8'));
  }

  const queueChannel = await getChannel();
  const message = await queueChannel.get(submitQueue, { noAck: false });

  if (!message) {
    return null;
  }

  pendingMessage = message;
  return JSON.parse(message.content.toString('utf8'));
}

async function approveCurrentSubmission(payload) {
  if (brokerMode === 'local') {
    if (!pendingLocal) {
      throw new Error('No pending submission to moderate');
    }

    await enqueue(moderatedQueue, { ...payload, moderatedAt: new Date().toISOString() });
    pendingLocal = null;
    return;
  }

  if (!pendingMessage) {
    throw new Error('No pending submission to moderate');
  }

  const queueChannel = await getChannel();

  queueChannel.sendToQueue(
    moderatedQueue,
    Buffer.from(JSON.stringify({ ...payload, moderatedAt: new Date().toISOString() })),
    { persistent: true },
  );

  queueChannel.ack(pendingMessage);
  pendingMessage = null;
}

async function rejectCurrentSubmission() {
  if (brokerMode === 'local') {
    if (!pendingLocal) {
      throw new Error('No pending submission to reject');
    }
    pendingLocal = null;
    return;
  }

  if (!pendingMessage) {
    throw new Error('No pending submission to reject');
  }

  const queueChannel = await getChannel();
  queueChannel.ack(pendingMessage);
  pendingMessage = null;
}

async function startTypeUpdateConsumer(onTypeUpdate) {
  if (brokerMode === 'local') {
    setInterval(async () => {
      const events = await drain(moderateTypeUpdateQueue);
      for (const event of events) {
        const nextType = String(event?.payload?.type || '').trim();
        if (nextType && typeof onTypeUpdate === 'function') {
          await onTypeUpdate(nextType);
        }
      }
    }, 1000);
    return;
  }

  const queueChannel = await getChannel();

  queueChannel.consume(moderateTypeUpdateQueue, async (message) => {
    if (!message) {
      return;
    }

    try {
      const payload = JSON.parse(message.content.toString('utf8'));
      const nextType = String(payload.type || '').trim();

      if (nextType && typeof onTypeUpdate === 'function') {
        await onTypeUpdate(nextType);
      }

      queueChannel.ack(message);
    } catch (_error) {
      queueChannel.nack(message, false, false);
    }
  });
}

module.exports = {
  pullNextSubmission,
  approveCurrentSubmission,
  rejectCurrentSubmission,
  startTypeUpdateConsumer,
};
