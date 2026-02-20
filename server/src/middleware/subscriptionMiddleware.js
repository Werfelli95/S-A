const pool = require('../db');

// Middleware to check if user has active subscription
const checkSubscription = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        // Get user's subscription status
        const userResult = await pool.query(
            'SELECT subscription_status, subscription_end_date FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Allow companies to bypass subscription check
        if (userRole === 'company') {
            return next();
        }

        const user = userResult.rows[0];
        const now = new Date();
        const endDate = user.subscription_end_date ? new Date(user.subscription_end_date) : null;

        // If user.subscription_status is NULL, check subscriptions table
        if (!user.subscription_status) {
            const subResult = await pool.query(
                `SELECT * FROM subscriptions 
                 WHERE user_id = $1 AND status = 'active' AND end_date > NOW()
                 ORDER BY created_at DESC LIMIT 1`,
                [userId]
            );

            if (subResult.rows.length > 0) {
                // User has active subscription, update user table
                const sub = subResult.rows[0];
                await pool.query(
                    'UPDATE users SET subscription_status = $1, subscription_end_date = $2 WHERE id = $3',
                    ['active', sub.end_date, userId]
                );
                return next();
            } else {
                return res.status(403).json({
                    message: 'Active subscription required',
                    redirect: '/subscription/plans'
                });
            }
        }

        // Check if subscription is active or trial
        if (user.subscription_status === 'active' || user.subscription_status === 'trial') {
            // Check if subscription has expired
            if (endDate && endDate < now) {
                // Subscription expired, update status
                await pool.query(
                    'UPDATE users SET subscription_status = $1 WHERE id = $2',
                    ['expired', userId]
                );
                return res.status(403).json({
                    message: 'Subscription expired',
                    redirect: '/subscription/plans'
                });
            }
            // Subscription is valid
            next();
        } else {
            // No active subscription
            return res.status(403).json({
                message: 'Active subscription required',
                redirect: '/subscription/plans'
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = checkSubscription;
