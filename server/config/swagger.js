const swaggerJSDoc = require('swagger-jsdoc');
const path = require('path');
const env = require('./env');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Expense Tracker AI - REST API Documentation',
      version: '1.0.0',
      description: 'Production-ready REST API v1 for Smart Expense Tracker with Groq AI, JWT Auth, Refresh Tokens, RBAC, Receipt OCR, and Financial Analytics.',
      contact: {
        name: 'Antigravity Engineering Team',
        email: 'support@smartexpensetracker.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api/v1`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Provide JWT Access Token in format: Bearer <token>',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    path.join(__dirname, '../routes/v1/*.js'),
    path.join(__dirname, '../controllers/*.js'),
  ],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
