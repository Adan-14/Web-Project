const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const frontendUrl = process.env.FRONTEND_URL || '*';
app.use(cors({
  origin: frontendUrl === '*' ? '*' : [frontendUrl],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (only detailed in dev)
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    const body = req.body || {};
    console.log(`${req.method} ${req.url}`, {
      body: (req.method === 'POST' || req.method === 'PUT') ? { ...body, password: body.password ? '***' : undefined } : undefined,
      headers: { authorization: req.headers.authorization ? 'Present' : 'Missing' }
    });
  } else {
    console.log(`${req.method} ${req.url}`);
  }
  next();
});

// Connect to MongoDB
const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/ats';
mongoose.connect(mongoURI)
.then(() => {
  const sanitizedUri = mongoURI.includes('@') ? mongoURI.split('@')[1] : mongoURI;
  console.log(`MongoDB connected successfully to ${sanitizedUri}`);
})
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/branches', require('./routes/branches'));

app.get('/', (req, res) => {
  res.send('ATS Backend API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR:', err);
  res.status(err.status || 500).json({
    msg: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
