require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const connectDB = async () => {
  try {
    const mongoose = require('mongoose');
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Check and create uploads folder on startup
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
  console.log('Created uploads directory');
}

const app = express();

// Middleware
app.use(cors({
  origin: '*', // In production, replace with specific frontend URL
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static route for serving uploaded images
app.use('/uploads', express.static(uploadsPath));

// API routes mapping
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));

// Basic health check route
app.get('/', (req, res) => {
  res.json({ message: 'Mini Social Post API is running successfully!' });
});

// Fallback Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Port and DB Connection Startup
const PORT = process.env.PORT || 5002;

const startServer = async () => {
  // Connect database
  const mongoose = require('mongoose');
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/social-post-db');
    console.log('MongoDB connection verified');
  } catch (e) {
    console.error('Initial MongoDB Connection Error:', e.message);
  }

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Handle server listening errors
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Please use a different port or kill the process using this port.`);
      process.exit(1);
    } else {
      throw error;
    }
  });
};

startServer();
// Trigger nodemon restart
