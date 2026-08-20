import express from 'express';
import dotenv from 'dotenv';

import { connectDB, isConnected } from './database/db.js';
import authRoutes from './routes/authRoutes.js';
import cookieParser from "cookie-parser";
import cors from "cors"
import hospitalRoute from "./routes/hospitalRoutes.js"
import patientRoute from "./routes/patientRoutes.js"
import doctorRoute from "./routes/doctorRoutes.js"
import labRoute from "./routes/labRoutes.js"
import firebaseRoute from "./routes/firebaseRoutes.js"
import assistantRoute from "./routes/assistantRoutes.js"
import appointmentRoute from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js"
import aiRouter from "./routes/aiRoutes.js"
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js"
import videoRoutes from './routes/videoRoutes.js'
import paymentRoutes from "./routes/paymentRoutes.js"
import { seedTestData } from "./scripts/seedTestData.js";




dotenv.config();
const app = express();

// Validate critical environment variables on startup
const requiredEnvVars = ['JWT_SECRET_KEY', 'MONGO_URI'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('\n❌ Missing required environment variables:', missingEnvVars);
  console.error('Please configure the following in your .env file:');
  missingEnvVars.forEach(v => console.error(`  - ${v}`));
  process.exit(1);
}

console.log('✅ All required environment variables are configured');

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

// Add a status check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isConnected() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true,
}));



app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());



app.use('/api/auth', authRoutes);
app.use('/api/hospital',hospitalRoute);
app.use('/api/patient',patientRoute)
app.use('/api/doctor',doctorRoute);
app.use('/api/lab',labRoute)
app.use('/api/firebase',firebaseRoute)
app.use('/api/assistant',assistantRoute)
app.use('/api/appointment',appointmentRoute)
app.use('/api/ai',aiRouter)
app.use('/api/record',medicalRecordRoutes)
app.use('/api/stream',videoRoutes)
app.use('/api/payment',paymentRoutes)
app.use('/api/admin', adminRoutes);




const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  if (process.env.SEED_TEST_DATA === "true") {
    console.log("SEED_TEST_DATA=true: loading deployment test data...");
    await seedTestData();
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});


