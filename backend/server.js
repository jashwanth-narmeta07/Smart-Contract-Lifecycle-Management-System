const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const reminderJob = require('./utils/reminderJob');

dotenv.config();

connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/contracts', require('./routes/contractRoutes'));
app.use('/api/users',     require('./routes/userRoutes'));

app.get('/api/health', (req, res) => res.json({ status: 'ContractOS API running' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Server error' });
});

reminderJob.start();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`ContractOS server running on port ${PORT}`));
