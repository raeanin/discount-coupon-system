
const pool = require('../config/database');

// GET all coupons
const getCoupons = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM coupons ORDER BY id ASC'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET coupon by ID
const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM coupons WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Coupon not found'
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// CREATE coupon
const createCoupon = async (req, res) => {
    try {
        const {
            name,
            price,
            discount,
            expiration_date,
            is_active
        } = req.body;

        const final_price = Number(
            (Number(price) * (1 - Number(discount) / 100)).toFixed(2)
        );

        const result = await pool.query(
            `INSERT INTO coupons
            (name, price, discount, final_price, expiration_date, is_active)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                name,
                price,
                discount,
                final_price,
                expiration_date || null,
                is_active ?? true
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// UPDATE coupon
const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            price,
            discount,
            expiration_date,
            is_active
        } = req.body;

        const final_price = Number(
            (Number(price) * (1 - Number(discount) / 100)).toFixed(2)
        );

        const result = await pool.query(
            `UPDATE coupons
            SET name = $1,
                price = $2,
                discount = $3,
                final_price = $4,
                expiration_date = $5,
                is_active = $6
            WHERE id = $7
            RETURNING *`,
            [
                name,
                price,
                discount,
                final_price,
                expiration_date || null,
                is_active,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Coupon not found'
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// DELETE coupon
const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM coupons WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Coupon not found'
            });
        }

        res.json({ message: 'Coupon deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getCoupons,
    getCouponById,
    createCoupon,
    updateCoupon,
    deleteCoupon
};
