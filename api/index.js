const app = require('../src/app');
const connectDB = require('../src/config/db.config');

// Ensure DB is connected for serverless invocations
connectDB();

module.exports = app;
