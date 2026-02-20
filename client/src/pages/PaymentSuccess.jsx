import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isTrial, amount } = location.state || {};
    const { refreshUser } = useAuth();

    useEffect(() => {
        refreshUser();
    }, []);

    return (
        <>
            <Navbar />
            <div style={{
                minHeight: 'calc(100vh - 4rem)',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <div className="card" style={{ maxWidth: '500px', padding: '3rem', textAlign: 'center' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 2rem',
                        fontSize: '3rem',
                        animation: 'fadeIn 0.5s ease-out'
                    }}>
                        ✓
                    </div>

                    <h1 style={{ color: '#10b981', marginBottom: '1rem' }}>
                        {isTrial ? 'Essai activé !' : 'Paiement réussi !'}
                    </h1>

                    <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        {isTrial
                            ? 'Votre essai gratuit d\'un mois a été activé avec succès.'
                            : `Votre paiement de ${amount} TND a été traité avec succès.`
                        }
                    </p>

                    <div style={{
                        background: 'var(--bg-color)',
                        padding: '1.5rem',
                        borderRadius: 'var(--border-radius)',
                        marginBottom: '2rem',
                        textAlign: 'left'
                    }}>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Prochaines étapes :</h3>
                        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
                            <li style={{ marginBottom: '0.5rem' }}>✅ Votre abonnement est maintenant actif</li>
                            <li style={{ marginBottom: '0.5rem' }}>📧 Un email de confirmation vous a été envoyé</li>
                            <li style={{ marginBottom: '0.5rem' }}>🎉 Profitez de toutes les fonctionnalités</li>
                            {isTrial && (
                                <li style={{ marginBottom: '0.5rem' }}>⏰ Votre essai expire dans 30 jours</li>
                            )}
                        </ul>
                    </div>

                    <button
                        onClick={() => navigate('/')}
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '1rem',
                            fontSize: '1.1rem',
                            fontWeight: '600'
                        }}
                    >
                        Retour au tableau de bord
                    </button>
                </div>
            </div>
        </>
    );
};

export default PaymentSuccess;
