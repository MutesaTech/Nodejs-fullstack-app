const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();
 
const app = express();
 
// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
 
app.use(express.json());
 
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
	httpOnly: true,
	maxAge: 1000 * 60 * 60 * 8 // 8 hours
  }
}));
 
// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cars', require('./routes/cars'));
app.use('/api/slots', require('./routes/slots'));
app.use('/api/records', require('./routes/records'));
app.use('/api/payments', require('./routes/payments'));
 
// Test route
app.get('/', (req, res) => {
  res.json({ message: 'SmartPark PSSMS Backend is running!' });
});
 
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
