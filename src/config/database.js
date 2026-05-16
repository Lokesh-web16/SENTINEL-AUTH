const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 *
 * - If USE_MEMORY_DB=true, spins up an in-memory MongoDB (great for local
 *   development without installing MongoDB).
 * - Otherwise reads the connection URI from MONGODB_URI.
 */
const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  if (process.env.USE_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri();
    console.log('Using in-memory MongoDB (development mode)');
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
