const Groq = require('groq-sdk');
const env = require('./env');
const logger = require('../utils/logger');

let groqClient = null;

const getGroqClient = () => {
  if (!groqClient) {
    const apiKey = env.GROQ_API_KEY;
    if (apiKey && !apiKey.includes('mock') && apiKey.trim().length > 10) {
      try {
        groqClient = new Groq({ apiKey });
        logger.success(`[Groq AI] Initialized live Groq SDK Client with model ${env.GROQ_MODEL}.`);
      } catch (err) {
        logger.warn(`[Groq AI] Initialization warning: ${err.message}`);
      }
    } else {
      logger.info('[Groq AI] No active GROQ_API_KEY supplied in env. Engine running intelligent mock heuristics.');
    }
  }
  return groqClient;
};

module.exports = { getGroqClient };
