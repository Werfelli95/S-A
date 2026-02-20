const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        // Check if user exists
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, hashedPassword, role]
        );

        const userId = newUser.rows[0].id;

        // Auto-create trial subscription for students - REMOVED per new requirements
        // Students must select a plan manually
        /*
        if (role === 'student') {
            const startDate = new Date();
            const endDate = new Date();
            endDate.setMonth(endDate.getMonth() + 1); // 1 month trial

            await pool.query(
                `INSERT INTO subscriptions (user_id, plan_type, status, start_date, end_date, is_trial)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [userId, 'student', 'active', startDate, endDate, true]
            );

            await pool.query(
                'UPDATE users SET subscription_status = $1, subscription_end_date = $2 WHERE id = $3',
                ['trial', endDate, userId]
            );
        }
        */

        // Generate token
        const token = jwt.sign({ id: userId, role: role }, process.env.JWT_SECRET || 'secret123', {
            expiresIn: '1h',
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: userId,
                name: newUser.rows[0].name,
                email: newUser.rows[0].email,
                role: newUser.rows[0].role
            },
            token
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        // Check user existence
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Identifiants invalides' });
        }

        const user = userResult.rows[0];

        // Check if user is active
        if (user.is_active === false) {
            return res.status(403).json({ success: false, message: 'Compte désactivé. Contactez l\'administrateur.' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ success: false, message: 'Identifiants invalides' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '24h' }
        );

        // Log session
        const userAgent = req.headers['user-agent'] || 'unknown';
        const ip = req.ip || req.connection.remoteAddress;

        await pool.query(
            `INSERT INTO sessions (user_id, user_agent, ip_address) VALUES ($1, $2, $3)`,
            [user.id, userAgent, ip]
        );

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getMe = async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = result.rows[0];
        delete user.password; // Do not return password

        res.json({ user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { register, login, getMe };
