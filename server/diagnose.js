const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    password: '1995',
    port: 5432,
    database: 'stage_db'
});

const diagnose = async () => {
    try {
        const client = await pool.connect();

        console.log('\n=== DIAGNOSTIC REPORT ===\n');

        // Check recent users with subscription info
        console.log('--- Users with Subscription Status ---');
        const users = await client.query(`
            SELECT id, email, role, subscription_status, subscription_end_date, is_active
            FROM users 
            ORDER BY id DESC 
            LIMIT 5
        `);
        console.table(users.rows);

        // Check active subscriptions
        console.log('\n--- Active Subscriptions ---');
        const subs = await client.query(`
            SELECT s.id, s.user_id, u.email, s.plan_type, s.status, s.start_date, s.end_date, s.is_trial
            FROM subscriptions s
            JOIN users u ON s.user_id = u.id
            WHERE s.status = 'active'
            ORDER BY s.created_at DESC
        `);
        console.table(subs.rows);

        // Check recent payments
        console.log('\n--- Recent Payments ---');
        const payments = await client.query(`
            SELECT p.id, p.user_id, u.email, p.amount, p.status, p.plan_type, p.created_at
            FROM payments p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
            LIMIT 5
        `);
        console.table(payments.rows);

        // Check sessions for activity tracking
        console.log('\n--- Recent Sessions ---');
        const sessions = await client.query(`
            SELECT s.id, s.user_id, u.email, s.login_at, s.last_active_at
            FROM sessions s
            JOIN users u ON s.user_id = u.id
            ORDER BY s.login_at DESC
            LIMIT 5
        `);
        console.table(sessions.rows);

        client.release();
        await pool.end();
    } catch (err) {
        console.error('Error:', err);
        await pool.end();
    }
};

diagnose();
