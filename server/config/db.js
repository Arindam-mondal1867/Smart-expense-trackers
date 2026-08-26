const mongoose = require('mongoose');
const seedDefaultUsers = require('./seed');
const env = require('./env');
const logger = require('../utils/logger');

let isConnected = false;
let dbPromise = null;

const connectDB = async () => {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = (async () => {
    try {
      const conn = await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 1500,
      });
      isConnected = true;
      logger.success(`[Database] Primary MongoDB Connected: ${conn.connection.host}`);
      await seedDefaultUsers();
      return conn;
    } catch (error) {
      logger.warn(`[Database] Primary MongoDB not available (${error.message}). Starting In-Memory MongoDB...`);

      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create({
          instance: { dbName: 'smart-expense-tracker' },
        });
        const mongoUri = mongoServer.getUri();

        const conn = await mongoose.connect(mongoUri);
        isConnected = true;
        logger.success(`[Database Fallback] In-Memory MongoDB active (${mongoUri}).`);
        await seedDefaultUsers();
        return conn;
      } catch (memError) {
        logger.warn(`[Database Warning] MongoMemoryServer unavailable: ${memError.message}`);
        isConnected = false;
      }
    }
  })();

  return dbPromise;
};

connectDB.getIsConnected = () => isConnected;

module.exports = connectDB;
