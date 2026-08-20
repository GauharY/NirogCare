import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let isDbConnected = false;

export const connectDB = async () => {
  try {
    const response = await mongoose.connect(process.env.MONGO_URI);
    if (response) {
      isDbConnected = true;
      console.log("✅ MongoDB connected successfully!!");
    } else {
      isDbConnected = false;
      console.log("❌ Not connected to MongoDB");
    }
  } catch (error) {
    isDbConnected = false;
    console.error("❌ MongoDB connection failed!!");
    console.error("Error Type:", error.name);
    console.error("Error Message:", error.message);
    
    // Provide specific guidance based on error type
    if (error.name === 'MongoServerSelectionError') {
      console.error("\n⚠️  SOLUTION: Your IP address is not whitelisted in MongoDB Atlas.");
      console.error("Please do the following:");
      console.error("1. Go to: https://cloud.mongodb.com/");
      console.error("2. Select your cluster");
      console.error("3. Go to Security > Network Access");
      console.error("4. Add your current IP address or allow access from 0.0.0.0/0");
      console.error("5. Restart the server\n");
    }
  }
};

export const isConnected = () => isDbConnected;
export const getConnectionStatus = () => ({
  connected: isDbConnected,
  timestamp: new Date().toISOString()
});
