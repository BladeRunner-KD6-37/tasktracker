// test-db.js - Simple connection test
require('dotenv').config();
const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  console.error('❌ MONGO_URI not defined in .env');
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => {
    console.log('✅ MongoDB Connected (test)');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error (test):', err.message);
    process.exit(1);
  });
