const amqp = require('amqplib');
const { enqueue } = require('../../../../shared/localBroker');

const amqpUrl = process.env.AMQP_URL || 'amqp://localhost:5672';
const queueName = process.env.SUBMIT_QUEUE || 'submit_queue';
const brokerMode = (process.env.BROKER_MODE || 'amqp').toLowerCase();

let channel;

async function getChannel() {
  if (channel) {
    return channel;
  }

  const connection = await amqp.connect(amqpUrl);
  channel = await connection.createChannel();
  await channel.assertQueue(queueName, { durable: true });
  return channel;
}

async function publishSubmission(payload) {
  if (brokerMode === 'local') {
    await enqueue(queueName, payload);
    return;
  }

  const queueChannel = await getChannel();
  const body = Buffer.from(JSON.stringify(payload));
  queueChannel.sendToQueue(queueName, body, { persistent: true });
}

module.exports = {
  publishSubmission,
};
