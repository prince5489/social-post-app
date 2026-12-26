require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.get('/', (req, res) => res.json({ message: 'Mini Social Post API' }));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Username or email already registered' });
  if (err.name === 'ValidationError' || err.name === 'CastError' || err instanceof SyntaxError) {
    return res.status(400).json({ message: 'Invalid input' });
  }
  console.error(err.name, err.code);
  res.status(err.status || 500).json({ message: 'Request failed' });
});

function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw Error('Missing MongoDB URI or JWT secret');
  connectDB().then(async () => {
    if (process.env.RENDER) await require('./remove-demo')();
    app.listen(process.env.PORT || 5002);
  });
}
if (require.main === module) start();
module.exports = app;
module.exports.start = start;
