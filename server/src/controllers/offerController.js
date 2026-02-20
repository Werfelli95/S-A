const pool = require('../db');

const createOffer = async (req, res) => {
    const { title, description, type, domain, duration, company_id } = req.body;
    try {
        const newOffer = await pool.query(
            'INSERT INTO offers (title, description, type, domain, duration, company_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [title, description, type, domain, duration, company_id]
        );

        // Find students interested in this domain
        if (domain) {
            const students = await pool.query(
                'SELECT id FROM users WHERE role = $1 AND preferred_domain ILIKE $2',
                ['student', `%${domain}%`]
            );

            // Create notifications for each student
            for (const student of students.rows) {
                await pool.query(
                    'INSERT INTO notifications (user_id, message, type, related_id) VALUES ($1, $2, $3, $4)',
                    [
                        student.id,
                        `Nouvelle offre dans votre domaine : ${title}`,
                        'offer',
                        newOffer.rows[0].id
                    ]
                );
            }
        }

        res.status(201).json(newOffer.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getOffers = async (req, res) => {
    // Can add filters here later
    const { domain, type } = req.query;
    let query = 'SELECT offers.*, users.name as company_name FROM offers JOIN users ON offers.company_id = users.id';
    const params = [];

    if (domain || type) {
        query += ' WHERE';
        if (domain) {
            params.push(`%${domain}%`);
            query += ` domain ILIKE $${params.length}`;
        }
        if (type) {
            if (params.length > 0) query += ' AND';
            params.push(type);
            query += ` type = $${params.length}`;
        }
    }

    query += ' ORDER BY created_at DESC';

    try {
        const offers = await pool.query(query, params);
        res.json(offers.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getOfferById = async (req, res) => {
    const { id } = req.params;
    try {
        const offer = await pool.query('SELECT offers.*, users.name as company_name FROM offers JOIN users ON offers.company_id = users.id WHERE offers.id = $1', [id]);
        if (offer.rows.length === 0) {
            return res.status(404).json({ message: 'Offer not found' });
        }
        res.json(offer.rows[0]);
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
}

module.exports = { createOffer, getOffers, getOfferById, deleteOffer };
