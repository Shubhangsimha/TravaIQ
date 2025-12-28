const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");

const PORT = process.env.PORT || 5000;
const mongodb_url = process.env.mongodb_url;

app.use(express.json());

// CORS: allow DELETE and preflight (Express 5-safe)
const corsOptions = {
  origin: [
    "http://localhost:5173", // Vite dev server
    "http://localhost:5174", // Vite dev server (alternate port)
    "http://localhost:3000", // Create React App
    "http://localhost:4173", // Vite preview
    process.env.FRONTEND_ORIGIN
  ].filter(Boolean),
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Access-Control-Allow-Origin"],
  optionsSuccessStatus: 200,
  credentials: true
};
app.use(cors(corsOptions));

// Database connection middleware
app.use((req, res, next) => {
  req.dbConnected = mongoose.connection.readyState === 1;
  next();
});

// Health check
app.get("/health", (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const dbStatusText = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  }[dbStatus] || 'unknown';
  
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatusText,
      connected: dbStatus === 1
    },
    cors: {
      allowedOrigins: corsOptions.origin
    }
  });
});

// Root route
app.get("/", (req, res) => {
  res.send("TravaIQ Backend is running!");
});

const { TripRoutes } = require("./routes/Triproute");
app.use("/trip", TripRoutes);

// Mount user routes
const { UserRoutes } = require("./routes/UserRoutes");
app.use("/user", UserRoutes);

// Mount admin routes
const { AdminRoutes } = require("./routes/AdminRoutes");
app.use("/admin", AdminRoutes);

// Mount promo code routes
const { PromoRoutes } = require("./routes/PromoRoutes");
app.use("/promo", PromoRoutes);


async function main() {
  // TRIPMAVEN MongoDB connection with fallback
  const mongoUrls = [
    mongodb_url,
    "mongodb://127.0.0.1:27017/tripmaven", // Local fallback
    "mongodb://localhost:27017/tripmaven"   // Alternative local
  ].filter(Boolean);

  let connected = false;
  
  for (const url of mongoUrls) {
    try {
      console.log(`🔗 Attempting to connect to MongoDB...`);
      await mongoose.connect(url, {
        serverSelectionTimeoutMS: 5000, // 5 second timeout
        socketTimeoutMS: 45000,
      });
      console.log(`✅ Connected to MongoDB: ${url.includes('mongodb+srv') ? 'Atlas' : 'Local'}`);
      connected = true;
      break;
    } catch (e) {
      console.log(`❌ Failed to connect to ${url.includes('mongodb+srv') ? 'Atlas' : 'Local'}: ${e.message}`);
      continue;
    }
  }

  if (!connected) {
    console.log(`⚠️  No MongoDB connection available. Running in development mode without database.`);
    console.log(`⚠️  Some features may not work. Please install MongoDB locally or fix Atlas connection.`);
  }

  app.listen(PORT, () => {
    console.log(`\n🌍 =======================================`);
    console.log(`   TRIPMAVEN Backend Server Started`);
    console.log(`=======================================`);
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`🌐 CORS enabled for: ${JSON.stringify(corsOptions.origin)}`);
    console.log(`📊 MongoDB Status: ${connected ? '✅ Connected' : '❌ Disconnected'}`);
    console.log(`💡 Health Check: http://localhost:${PORT}/health`);
    console.log(`=======================================\n`);
  });
}
main();
