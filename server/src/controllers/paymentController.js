const pool = require('../db');

// Pricing configuration (in TND)
const PRICING = {
    student_trial: 0,
    student_3_months: 50.000,
    student_1_year: 120.000
};

// Create subscription for new user
const createSubscription = async (req, res) => {
    try {
        const userId = req.user.id;
        const { plan_type } = req.body;

        // Check if user already has active subscription
        const existing = await pool.query(
            'SELECT * FROM subscriptions WHERE user_id = $1 AND status = $2',
            [userId, 'active']
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'User already has an active subscription' });
        }

        // For students, first month is free (trial)
        const isTrial = plan_type === 'student_trial';
        const startDate = new Date();
        const endDate = new Date();

        if (isTrial) {
            endDate.setMonth(endDate.getMonth() + 1); // 1 month trial
        } else {
            // Should not happen via this endpoint for paid plans usually, but handled just in case
            return res.status(400).json({ message: 'Paid plans must go through payment initiation' });
        }

        const result = await pool.query(
            `INSERT INTO subscriptions (user_id, plan_type, status, start_date, end_date, is_trial)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [userId, plan_type, 'active', startDate, endDate, isTrial]
        );

        // Update user subscription status
        await pool.query(
            'UPDATE users SET subscription_status = $1, subscription_end_date = $2 WHERE id = $3',
            [isTrial ? 'trial' : 'active', endDate, userId]
        );

        res.json({
            message: isTrial ? 'Trial subscription activated' : 'Subscription created',
            subscription: result.rows[0],
            isTrial
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Initiate payment
const initiatePayment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { payment_method, plan_type } = req.body; // 'edinar' or 'card'

        const amount = PRICING[plan_type];
        if (!amount) {
            return res.status(400).json({ message: 'Invalid plan type' });
        }

        // Create pending payment record
        const result = await pool.query(
            `INSERT INTO payments (user_id, amount, currency, payment_method, payment_gateway, status, plan_type)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [userId, amount, 'TND', payment_method, 'paymee', 'pending', plan_type]
        );

        const payment = result.rows[0];

        // In a real implementation, you would call the payment gateway API here
        // For now, we'll return a mock payment URL
        const paymentUrl = `/payment/process/${payment.id}`;

        res.json({
            message: 'Payment initiated',
            payment,
            paymentUrl,
            amount,
            currency: 'TND'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Handle payment callback (webhook from payment gateway)
const handlePaymentCallback = async (req, res) => {
    try {
        const { payment_id, transaction_id, status } = req.body;

        // Update payment status
        await pool.query(
            'UPDATE payments SET transaction_id = $1, status = $2 WHERE id = $3',
            [transaction_id, status, payment_id]
        );

        if (status === 'completed') {
            // Get payment details
            const paymentResult = await pool.query(
                'SELECT * FROM payments WHERE id = $1',
                [payment_id]
            );
            const payment = paymentResult.rows[0];

            // Get user details
            const userResult = await pool.query(
                'SELECT role FROM users WHERE id = $1',
                [payment.user_id]
            );
            const user = userResult.rows[0];

            // Check for existing active subscription
            const existingSub = await pool.query(
                'SELECT * FROM subscriptions WHERE user_id = $1 AND status = $2',
                [payment.user_id, 'active']
            );

            let startDate = new Date();
            let endDate = new Date();

            // Determine duration based on plan_type or amount
            let durationMonths = 1;
            // Infer duration from known amounts if plan_type not available or specific logic needed
            if (payment.amount == 50.000) durationMonths = 3;
            else if (payment.amount == 120.000) durationMonths = 12;
            else if (payment.plan_type && payment.plan_type.includes('3_months')) durationMonths = 3;
            else if (payment.plan_type && payment.plan_type.includes('1_year')) durationMonths = 12;

            if (existingSub.rows.length > 0) {
                const currentSub = existingSub.rows[0];

                // Determine if it's a renewal (same plan type) or upgrade/switch
                // We use the amount/duration correlation to check plan similarity
                let isRenewal = false;
                if (currentSub.plan_type && payment.plan_type) {
                    isRenewal = currentSub.plan_type === payment.plan_type;
                }

                if (isRenewal) {
                    // RENEWAL: Extend from current end date
                    const currentEndDate = new Date(currentSub.end_date);
                    if (currentEndDate > startDate) {
                        startDate = currentEndDate; // Start after current ends
                    }
                    // Mark old as renewed
                    await pool.query('UPDATE subscriptions SET status = $1 WHERE id = $2', ['renewed', currentSub.id]);
                } else {
                    // UPGRADE/SWITCH: Start now, cancel old
                    await pool.query('UPDATE subscriptions SET status = $1 WHERE id = $2', ['upgraded', currentSub.id]);
                }
            }

            // Calculate new end date based on the calculated start date
            endDate = new Date(startDate);
            endDate.setMonth(endDate.getMonth() + durationMonths);

            const planType = payment.plan_type || (durationMonths === 3 ? 'student_3_months' : 'student_1_year');

            const subResult = await pool.query(
                `INSERT INTO subscriptions (user_id, plan_type, status, start_date, end_date, is_trial)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING *`,
                [payment.user_id, planType, 'active', startDate, endDate, false]
            );

            // Update payment with subscription_id
            await pool.query(
                'UPDATE payments SET subscription_id = $1 WHERE id = $2',
                [subResult.rows[0].id, payment_id]
            );

            // Update user subscription status
            await pool.query(
                'UPDATE users SET subscription_status = $1, subscription_end_date = $2 WHERE id = $3',
                ['active', endDate, payment.user_id]
            );
        }

        res.json({ message: 'Payment callback processed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT p.*, s.plan_type, s.start_date, s.end_date 
             FROM payments p
             LEFT JOIN subscriptions s ON p.subscription_id = s.id
             WHERE p.user_id = $1
             ORDER BY p.created_at DESC`,
            [userId]
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get current subscription
const getCurrentSubscription = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT * FROM subscriptions 
             WHERE user_id = $1 AND status = $2
             ORDER BY created_at DESC
             LIMIT 1`,
            [userId, 'active']
        );

        if (result.rows.length === 0) {
            console.log(`No active subscription found for user ${userId}`);
            return res.json({ subscription: null });
        }

        console.log(`Found active subscription for user ${userId}:`, result.rows[0]);
        res.json({ subscription: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Cancel subscription
const cancelSubscription = async (req, res) => {
    try {
        const userId = req.user.id;

        await pool.query(
            'UPDATE subscriptions SET status = $1 WHERE user_id = $2 AND status = $3',
            ['cancelled', userId, 'active']
        );

        await pool.query(
            'UPDATE users SET subscription_status = $1 WHERE id = $2',
            ['cancelled', userId]
        );

        res.json({ message: 'Subscription cancelled successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createSubscription,
    initiatePayment,
    handlePaymentCallback,
    getPaymentHistory,
    getCurrentSubscription,
    cancelSubscription,
    PRICING
};
