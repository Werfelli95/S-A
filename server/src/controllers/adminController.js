const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config({ path: '../.env' });

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    password: '1995',
    port: 5432,
    database: 'stage_db'
});

// Helper for stats
const getDashboardStats = async (req, res) => {
    try {
        const client = await pool.connect();

        // 1. User Stats
        const userStatsRes = await client.query(`
      SELECT 
        COUNT(*) FILTER (WHERE role = 'student') as students,
        COUNT(*) FILTER (WHERE role = 'company') as companies,
        COUNT(*) as total
      FROM users
    `);

        // 2. Offer Stats
        const offerStatsRes = await client.query(`SELECT COUNT(*) as total FROM offers`);

        // 3. Revenue (Sum of completed payments)
        const revenueRes = await client.query(`
      SELECT SUM(amount) as total 
      FROM payments 
      WHERE status = 'completed'
    `);

        // 4. Applications Stats
        const appStatsRes = await client.query(`
        SELECT status, COUNT(*) 
        FROM applications 
        GROUP BY status
    `);

        client.release();

        const stats = {
            users: {
                total: parseInt(userStatsRes.rows[0].total),
                students: parseInt(userStatsRes.rows[0].students),
                companies: parseInt(userStatsRes.rows[0].companies)
            },
            offers: {
                total: parseInt(offerStatsRes.rows[0].total)
            },
            revenue: parseFloat(revenueRes.rows[0].total || 0).toFixed(2),
            applications: appStatsRes.rows
        };

        res.json(stats);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, name, email, role, created_at, is_active FROM users ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllOffers = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT o.*, u.name as company_name, COUNT(a.id) as applicants_count
            FROM offers o 
            JOIN users u ON o.company_id = u.id 
            LEFT JOIN applications a ON o.id = a.offer_id
            GROUP BY o.id, u.name
            ORDER BY o.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const createOffer = async (req, res) => {
    const { title, description, type, domain, duration, company_id } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO offers (title, description, type, domain, duration, company_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [title, description, type, domain, duration, company_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteOffer = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM offers WHERE id = $1', [id]);
        res.json({ message: 'Offer deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};


// User Detail with complex data
const getUserDetails = async (req, res) => {
    const { id } = req.params;
    try {
        const client = await pool.connect();

        // Basic Info
        const userRes = await client.query('SELECT * FROM users WHERE id = $1', [id]);
        if (userRes.rows.length === 0) {
            client.release();
            return res.status(404).json({ message: 'User not found' });
        }
        const user = userRes.rows[0];
        delete user.password; // Security

        // Stats (Sessions, etc.)
        const sessionsRes = await client.query(`
            SELECT COUNT(*) as total_sessions, MAX(last_active_at) as last_seen 
            FROM sessions 
            WHERE user_id = $1
        `, [id]);

        // Payments
        const paymentsRes = await client.query(`
            SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC
        `, [id]);

        // Activity (Applications or Offers)
        let activityRes;
        if (user.role === 'student') {
            activityRes = await client.query(`
                SELECT a.*, o.title as offer_title 
                FROM applications a
                JOIN offers o ON a.offer_id = o.id
                WHERE a.student_id = $1
                ORDER BY a.created_at DESC
            `, [id]);
        } else {
            activityRes = await client.query(`
                SELECT o.*, COUNT(a.id) as applicants_count
                FROM offers o
                LEFT JOIN applications a ON o.id = a.offer_id
                WHERE o.company_id = $1
                GROUP BY o.id
                ORDER BY o.created_at DESC
            `, [id]);
        }

        client.release();

        res.json({
            user,
            stats: {
                sessions: sessionsRes.rows[0]
            },
            payments: paymentsRes.rows,
            activity: activityRes.rows
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateUserStatus = async (req, res) => {
    const { id } = req.params;
    const { is_active } = req.body;
    try {
        await pool.query('UPDATE users SET is_active = $1 WHERE id = $2', [is_active, id]);
        res.json({ message: 'Status updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const createUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    // Note: In real app, hash password!
    try {
        const result = await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, email, password, role]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
}


const getAllPayments = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT p.*, u.name as user_name, u.email as user_email
            FROM payments p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getDashboardStats,
    getAllUsers,
    getAllOffers,
    createOffer,
    deleteOffer,
    getUserDetails,
    updateUserStatus,
    createUser,
    getAllPayments
};
