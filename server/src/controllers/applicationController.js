const pool = require('../db');
const multer = require('multer');
const path = require('path');
const { sendApplicationStatusEmail } = require('../utils/email');

// Multer Config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const upload = multer({ storage: storage });

const applyToOffer = async (req, res) => {
    const { offer_id } = req.body;
    const student_id = req.user.id; // From middleware

    // Normalize path to use forward slashes for URLs
    const cv_path = req.file ? req.file.path.replace(/\\/g, '/') : null;

    try {
        // Check if student has already applied to this offer
        const existingApplication = await pool.query(
            'SELECT id FROM applications WHERE student_id = $1 AND offer_id = $2',
            [student_id, offer_id]
        );

        if (existingApplication.rows.length > 0) {
            return res.status(400).json({
                message: 'ALREADY_APPLIED',
                error: 'Vous avez déjà postulé à cette offre.'
            });
        }

        // Check user's subscription status and geolocation
        const userCheck = await pool.query('SELECT latitude, longitude, subscription_status FROM users WHERE id = $1', [student_id]);
        const user = userCheck.rows[0];

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Only require geolocation if user doesn't have an active subscription
        const hasActiveSubscription = user.subscription_status === 'active' || user.subscription_status === 'trial';

        if (!hasActiveSubscription && (!user.latitude || !user.longitude)) {
            return res.status(400).json({
                message: 'MISSING_GEOLOCATION',
                error: 'Veuillez ajouter votre géolocalisation dans votre profil pour postuler.'
            });
        }

        const newApp = await pool.query(
            'INSERT INTO applications (student_id, offer_id, cv_path) VALUES ($1, $2, $3) RETURNING *',
            [student_id, offer_id, cv_path]
        );

        // Get Offer info to find Company ID
        const offer = await pool.query('SELECT title, company_id FROM offers WHERE id = $1', [offer_id]);

        // Notify Company
        if (offer.rows.length > 0) {
            await pool.query(
                'INSERT INTO notifications (user_id, message, type, related_id) VALUES ($1, $2, $3, $4)',
                [
                    offer.rows[0].company_id,
                    `Nouvelle candidature pour : ${offer.rows[0].title}`,
                    'application',
                    newApp.rows[0].id
                ]
            );
        }

        res.status(201).json(newApp.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getStudentApplications = async (req, res) => {
    const student_id = req.user.id;
    try {
        const apps = await pool.query(`
      SELECT applications.*, offers.title as offer_title, users.name as company_name 
      FROM applications 
      JOIN offers ON applications.offer_id = offers.id
      JOIN users ON offers.company_id = users.id
      WHERE applications.student_id = $1
      ORDER BY created_at DESC
    `, [student_id]);
        res.json(apps.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getCompanyApplications = async (req, res) => {
    // This could be filtered by offer_id or show all for the company
    const company_id = req.user.id;
    try {
        const apps = await pool.query(`
            SELECT applications.*, offers.title as offer_title, students.name as student_name, students.email as student_email
            FROM applications
            JOIN offers ON applications.offer_id = offers.id
            JOIN users AS students ON applications.student_id = students.id
            WHERE offers.company_id = $1
            ORDER BY created_at DESC
        `, [company_id]);

        // Normalize cv_path to use forward slashes for URLs and remove any double slashes
        const normalizedApps = apps.rows.map(app => {
            if (!app.cv_path) return { ...app, cv_path: null };

            // Convert backslashes to forward slashes
            let normalizedPath = app.cv_path.replace(/\\/g, '/');

            // Ensure no double slashes (except http://)
            normalizedPath = normalizedPath.replace(/([^:]\/)\/+/g, '$1');

            return {
                ...app,
                cv_path: normalizedPath
            };
        });

        // Debug: Log to see if cv_path is present
        console.log('Company Applications:', normalizedApps.slice(0, 3).map(app => ({
            id: app.id,
            student_name: app.student_name,
            cv_path: app.cv_path
        })));

        res.json(normalizedApps);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

const updateApplicationStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'accepted', 'rejected'

    try {
        const updated = await pool.query(
            'UPDATE applications SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        // Send email and create notification
        if (updated.rows.length > 0) {
            const app = updated.rows[0];

            // Get offer and student details for email
            const offerQuery = await pool.query(
                `SELECT o.title, o.company_id, u.name as company_name 
                 FROM offers o 
                 JOIN users u ON o.company_id = u.id 
                 WHERE o.id = $1`,
                [app.offer_id]
            );
            const offer = offerQuery.rows[0];

            const studentQuery = await pool.query(
                'SELECT name, email FROM users WHERE id = $1',
                [app.student_id]
            );
            const student = studentQuery.rows[0];

            // Send email notification
            if (student && offer) {
                await sendApplicationStatusEmail(
                    student.email,
                    student.name,
                    offer.title,
                    status,
                    offer.company_name
                );
            }

            // Create in-app notification
            const offerTitle = offer?.title || 'offre';
            await pool.query(
                'INSERT INTO notifications (user_id, message, type, related_id) VALUES ($1, $2, $3, $4)',
                [
                    app.student_id,
                    `Le statut de votre candidature pour "${offerTitle}" est maintenant : ${status}`,
                    'status_update',
                    app.id
                ]
            );
        }

        res.json(updated.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

module.exports = {
    upload,
    applyToOffer,
    getStudentApplications,
    getCompanyApplications,
    updateApplicationStatus
};
