const mongoose = require('mongoose');

/**
 * Database Connection Utility
 * Simplified for Mongoose 7/8+ compatibility.
 */
const connectDB = async () => {
  try {
    // New versions of Mongoose do not require or support:
    // useNewUrlParser: true OR useUnifiedTopology: true
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Connection health monitoring
    mongoose.connection.on('error', (err) => {
      console.error(`❌ Mongoose Connection Error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ Mongoose Disconnected from Database');
    });

  } catch (error) {
    console.error(`🔴 Critical Database Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;