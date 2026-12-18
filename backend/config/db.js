
const mongoose = require('mongoose');
const dns = require('dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing.');
  }

  await mongoose.connect(mongoUri);

  console.log('Connected to MongoDB.');
}

module.exports = connectDB;
