
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./config/database');
const couponRoutes = require('./routes/couponRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Discount & Coupon Management System API is running!'
    });
});

// Database test
app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'Database connected successfully!',
            time: result.rows[0].now
        });
    } catch (error) {
        console.error('Database Error:', error.message);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});

// Coupon routes
app.use('/api/coupons', couponRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
