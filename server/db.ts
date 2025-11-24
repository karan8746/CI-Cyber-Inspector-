import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const connectionString = process.env.MONGO_URI || "mongodb+srv://karanrathor81095_db_user:TqypP6kilyp8qZAo@ci.eb4zwmn.mongodb.net/?appName=CI";
    if (!connectionString) {
      console.error('MONGO_URI not defined in .env file');
      // Fix: Cast process to `any` to avoid TypeScript type errors when Node.js types are not available.
      (process as any).exit(1);
    }
    await mongoose.connect(connectionString);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Fix: Cast process to `any` to avoid TypeScript type errors when Node.js types are not available.
    (process as any).exit(1);
  }
};

export default connectDB;