import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ MONGODB_URI not found. Running in-memory.');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected.');
  } catch (err) {
    console.error('❌ MongoDB error:', err);
  }
};