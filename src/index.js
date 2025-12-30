const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to Database
connectDB();

const authRoutes = require('./routes/auth');
const adRoutes = require('./routes/ads');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/ads', adRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    const fs = require('fs');
    const path = require('path');
    const logFile = path.join(__dirname, '../logs.txt');
    const entry = `${new Date().toISOString()} - [GLOBAL ERROR] ${err.message}\n${err.stack}\n`;
    fs.appendFileSync(logFile, entry);

    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error'
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
