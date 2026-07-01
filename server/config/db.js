import mongoose from 'mongoose';
import logger from '../utils/logger.js';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info('mongodb connected', { host: conn.connection.host });
  } catch (error) {
    logger.error('mongodb connection failed', { error });
    process.exit(1);
  }
};

export default connectDB;
