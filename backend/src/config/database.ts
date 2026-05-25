import mongoose from 'mongoose';

export const connectDatabase = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error(
      '❌ MONGO_URI is not set. Add it in Render → Environment (your Atlas connection string).'
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.error(
      'Tip: URL-encode special characters in the password (@ → %40, # → %23). Allow 0.0.0.0/0 in Atlas → Network Access.'
    );
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});
