const mongoose = require('mongoose');
const seedDemoData = require('./seedDemoData');

let mongodInstance = null;

const connectDB = async () => {
  const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/medflowx_db';
  
  try {
    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 3000
    });

    console.log(`[MedFlowX DB] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    await seedDemoData();
    return conn;
  } catch (error) {
    console.warn(`[MedFlowX DB] Standalone MongoDB unreachable at ${connUri}. Initializing In-Memory Database Fallback...`);
    
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
      const memoryUri = mongodInstance.getUri();

      const conn = await mongoose.connect(memoryUri);
      console.log(`[MedFlowX DB] In-Memory MongoDB Initialized & Connected at ${memoryUri}`);
      await seedDemoData();
      return conn;
    } catch (memErr) {
      console.error(`[MedFlowX DB Fatal] Could not initialize database: ${memErr.message}`);
      return null;
    }
  }
};

module.exports = connectDB;
