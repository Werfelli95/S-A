const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    password: '1995',
    port: 5432,
    database: 'stage_db'
});

const setupTestUser = async () => {
    try {
        const client = await pool.connect();

        console.log('\n=== Setting up test user with active subscription ===\n');

        // Find or create a test student
        let userResult = await client.query(`SELECT id, email FROM users WHERE email = 'test@student.com'`);
        let userId;

        if (userResult.rows.length === 0) {
            console.log('Creating new test student...');
            const newUser = await client.query(`
                INSERT INTO users (name, email, password, role, is_active, latitude, longitude)
                VALUES ('Test Student', 'test@student.com', '$2b$10$abcdefghijklmnopqrstuvwxyz', 'student', true, 36.8065, 10.1815)
                RETURNING id, email
            `);
            userId = newUser.rows[0].id;
            console.log(`Created user: ${newUser.rows[0].email} (ID: ${userId})`);
        } else {
            userId = userResult.rows[0].id;
            console.log(`Using existing user: ${userResult.rows[0].email} (ID: ${userId})`);

            // Update to ensure geolocation is set
            await client.query(`
                UPDATE users 
                SET latitude = 36.8065, longitude = 10.1815, is_active = true
                WHERE id = $1
            `, [userId]);
        }

        // Create active subscription
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 3); // 3 months from now

        // Delete old subscriptions
        await client.query(`DELETE FROM subscriptions WHERE user_id = $1`, [userId]);

        const subResult = await client.query(`
            INSERT INTO subscriptions (user_id, plan_type, status, start_date, end_date, is_trial)
            VALUES ($1, 'student', 'active', $2, $3, false)
            RETURNING id
        `, [userId, startDate, endDate]);

        console.log(`Created subscription ID: ${subResult.rows[0].id}`);

        // Update user table
        await client.query(`
            UPDATE users 
            SET subscription_status = 'active', subscription_end_date = $1
            WHERE id = $2
        `, [endDate, userId]);

        console.log('Updated user subscription status');

        // Create a completed payment record
        await client.query(`
            INSERT INTO payments (user_id, subscription_id, amount, currency, payment_method, status, plan_type)
            VALUES ($1, $2, 50.000, 'TND', 'card', 'completed', 'student_3_months')
        `, [userId, subResult.rows[0].id]);

        console.log('Created payment record');

        // Verify
        const verification = await client.query(`
            SELECT u.id, u.email, u.subscription_status, u.subscription_end_date, u.latitude, u.longitude,
                   s.id as sub_id, s.status as sub_status, s.end_date
            FROM users u
            LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
            WHERE u.id = $1
        `, [userId]);

        console.log('\n=== Verification ===');
        console.table(verification.rows);

        console.log('\n✅ Test user setup complete!');
        console.log(`Email: test@student.com`);
        console.log(`Password: password (you may need to update this in the database)`);

        client.release();
        await pool.end();
    } catch (err) {
        console.error('Error:', err);
        await pool.end();
    }
};

setupTestUser();
