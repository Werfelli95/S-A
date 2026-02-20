const pool = require('../db');

// Get user profile by ID
const getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT id, name, email, role, description, website, phone, address_street, address_city, address_postal, address_country, latitude, longitude, logo_url, industry, company_size, preferred_domain, created_at FROM users WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id; // From auth middleware
        const {
            name,
            description,
            website,
            phone,
            address_street,
            address_city,
            address_postal,
            address_country,
            latitude,
            longitude,
            logo_url,
            industry,
            company_size,
            preferred_domain
        } = req.body;

        const result = await pool.query(
            `UPDATE users SET 
                name = COALESCE($1, name),
                description = COALESCE($2, description),
                website = COALESCE($3, website),
                phone = COALESCE($4, phone),
                address_street = COALESCE($5, address_street),
                address_city = COALESCE($6, address_city),
                address_postal = COALESCE($7, address_postal),
                address_country = COALESCE($8, address_country),
                latitude = COALESCE($9, latitude),
                longitude = COALESCE($10, longitude),
                logo_url = COALESCE($11, logo_url),
                industry = COALESCE($12, industry),
                company_size = COALESCE($13, company_size),
                preferred_domain = COALESCE($14, preferred_domain)
            WHERE id = $15
            RETURNING id, name, email, role, description, website, phone, address_street, address_city, address_postal, address_country, latitude, longitude, logo_url, industry, company_size, preferred_domain`,
            [name, description, website, phone, address_street, address_city, address_postal, address_country, latitude, longitude, logo_url, industry, company_size, preferred_domain, userId]
        );

        res.json({
            message: 'Profile updated successfully',
            user: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get public company profile
const getCompanyProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT id, name, description, website, phone, address_street, address_city, address_postal, address_country, latitude, longitude, logo_url, industry, company_size, created_at 
            FROM users 
            WHERE id = $1 AND role = 'company'`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Company not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getProfile, updateProfile, getCompanyProfile };
