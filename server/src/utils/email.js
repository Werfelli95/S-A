const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verify transporter configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email configuration error:', error.message);
        console.log('⚠️  Note: Gmail requires an "App Password" instead of your regular password.');
        console.log('   Visit: https://myaccount.google.com/apppasswords');
    } else {
        console.log('✅ Email service is ready to send emails');
    }
});

/**
 * Send email notification when application status changes
 */
const sendApplicationStatusEmail = async (studentEmail, studentName, offerTitle, status, companyName) => {
    try {
        const statusText = status === 'accepted' ? 'acceptée' : 'rejetée';
        const statusColor = status === 'accepted' ? '#10b981' : '#ef4444';
        const statusEmoji = status === 'accepted' ? '✅' : '❌';

        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to: studentEmail,
            subject: `${statusEmoji} Votre candidature a été ${statusText}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                        .status-badge { display: inline-block; padding: 10px 20px; background: ${statusColor}; color: white; border-radius: 5px; font-weight: bold; margin: 20px 0; }
                        .offer-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusColor}; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                        .button { display: inline-block; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 6px; margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Stage & Alternance</h1>
                            <p>Notification de candidature</p>
                        </div>
                        <div class="content">
                            <h2>Bonjour ${studentName},</h2>
                            <p>Nous avons une mise à jour concernant votre candidature.</p>
                            
                            <div class="status-badge">
                                ${statusEmoji} Candidature ${statusText}
                            </div>
                            
                            <div class="offer-details">
                                <h3>Détails de l'offre</h3>
                                <p><strong>Titre :</strong> ${offerTitle}</p>
                                <p><strong>Entreprise :</strong> ${companyName}</p>
                                <p><strong>Statut :</strong> ${statusText.charAt(0).toUpperCase() + statusText.slice(1)}</p>
                            </div>
                            
                            ${status === 'accepted'
                    ? '<p>🎉 Félicitations ! L\'entreprise souhaite poursuivre avec votre candidature. Vous serez contacté prochainement pour les prochaines étapes.</p>'
                    : '<p>Malheureusement, votre candidature n\'a pas été retenue cette fois-ci. Ne vous découragez pas, d\'autres opportunités vous attendent !</p>'
                }
                            
                            <a href="http://localhost:5173/applications" class="button">Voir mes candidatures</a>
                            
                            <div class="footer">
                                <p>Cet email a été envoyé automatiquement. Merci de ne pas y répondre.</p>
                                <p>&copy; 2026 Stage & Alternance. Tous droits réservés.</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent to ${studentEmail}:`, info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendApplicationStatusEmail
};
