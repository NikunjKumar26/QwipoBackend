const mongoose = require('mongoose');

let cachedDb = null;

async function connectDB() {
  if (cachedDb) {
    return cachedDb;
  }
  try {
    const db = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    cachedDb = db;
    console.log('✅ MongoDB Connected');
    return db;
  } catch (err) {
    console.error('❌ DB Connection Error:', err.message);
    throw err; // In serverless, we shouldn't process.exit(1), throwing is better
  }
}

module.exports = connectDB;
