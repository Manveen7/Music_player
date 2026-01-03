import mongoose from 'mongoose';

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined');
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(mongoUri, {
      dbName: process.env.MONGO_DB_NAME || 'music_player',
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      retryWrites: true,
      w: 'majority',
    });

    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n❌ MongoDB connection refused. Please check:');
      console.error('1. Is MongoDB running locally? Start it with: mongod');
      console.error('2. Or use MongoDB Atlas (cloud): Update MONGO_URI in .env file');
      console.error('3. For MongoDB Atlas, use: mongodb+srv://username:password@cluster.mongodb.net/');
      console.error('\n💡 Quick fix: If using local MongoDB, make sure it\'s installed and running.');
      console.error('   Download MongoDB: https://www.mongodb.com/try/download/community');
    }
    
    throw error;
  }
};





