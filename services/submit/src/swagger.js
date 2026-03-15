const swaggerJsdoc = require('swagger-jsdoc');

const port = Number(process.env.PORT || 3001);

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Submit Service API',
      version: '1.0.0',
      description: 'API for submitting jokes and retrieving available joke types.',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
      },
    ],
  },
  apis: ['./src/server.js'],
};

module.exports = swaggerJsdoc(options);
