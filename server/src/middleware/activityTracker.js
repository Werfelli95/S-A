const pool = require('../db');

const trackActivity = async (req, res, next) => {
    if (req.user) {
        try {
            // Update last_active_at for the current user's most recent session
            // We optimize by only updating if it hasn't been updated in the last minute
            // But for simplicity/accuracy, we'll just update it.

            // First find the latest session for this user
            const latestSession = await pool.query(
                `SELECT id FROM sessions WHERE user_id = $1 ORDER BY login_at DESC LIMIT 1`,
                [req.user.id]
            );

            if (latestSession.rows.length > 0) {
                await pool.query(
                    `UPDATE sessions SET last_active_at = CURRENT_TIMESTAMP WHERE id = $1`,
                    [latestSession.rows[0].id]
                );
            }
        } catch (err) {
            console.error('Error tracking activity:', err);
        }
    }
    next();
};

module.exports = trackActivity;
