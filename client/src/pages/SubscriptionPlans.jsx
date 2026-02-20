import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const SubscriptionPlans = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const plans = {
        student_trial: {
            name: 'Essai Gratuit',
            price: 0,
            features: [
                '✨ 1 mois gratuit',
                '📝 Candidatures illimitées',
                '🔔 Notifications en temps réel',
                '💼 Accès à toutes les offres'
            ],
            icon: '🎁'
        },
        student_3_months: {
            name: 'Étudiant - 3 Mois',
            price: 50,
            features: [
                '✨ 3 mois d\'accès complet',
                '📝 Candidatures illimitées',
                '🔔 Notifications en temps réel',
                '📊 Suivi des candidatures',
                '💼 Accès à toutes les offres'
            ],
            icon: '🎓'
        },
        student_1_year: {
            name: 'Étudiant - 1 An',
            price: 120,
            features: [
                '✨ 1 an d\'accès complet',
                '📝 Candidatures illimitées',
                '🔔 Notifications en temps réel',
                '📊 Suivi des candidatures',
                '💼 Accès à toutes les offres',
                '⭐ Badge profil vérifié'
            ],
            icon: '🎓'
        }
    };

    const handleSubscribe = async (planType) => {
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);

        // For students, create trial subscription
        if (planType === 'student') {
            navigate('/payment', { state: { planType } });
        } else {
            // For companies, go directly to payment
            navigate('/payment', { state: { planType } });
        }

        setLoading(false);
    };

    return (
        <>
            <Navbar />
            <div style={{
                minHeight: 'calc(100vh - 4rem)',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)',
                padding: '4rem 0'
            }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Choisissez votre plan</h1>
                        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>
                            Trouvez le plan parfait pour vos besoins
                        </p>

                        {/* Notice for companies */}
                        <div style={{
                            marginTop: '2rem',
                            padding: '1.5rem',
                            background: 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)',
                            borderRadius: 'var(--border-radius)',
                            border: '2px solid #3b82f6',
                            maxWidth: '600px',
                            margin: '2rem auto 0'
                        }}>
                            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏢</div>
                            <h3 style={{ color: '#1e40af', marginBottom: '0.5rem' }}>Entreprises</h3>
                            <p style={{ color: '#1e3a8a', margin: 0, fontSize: '1rem' }}>
                                L'accès à la plateforme est <strong>100% gratuit</strong> pour les entreprises !<br />
                                Publiez vos offres et recrutez sans frais.
                            </p>
                        </div>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                        gap: '2rem',
                        maxWidth: '900px',
                        margin: '0 auto'
                    }}>
                        {Object.entries(plans).map(([key, plan]) => (
                            <div
                                key={key}
                                className="card"
                                style={{
                                    padding: '2.5rem',
                                    textAlign: 'center',
                                    border: key === 'student' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                    position: 'relative',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-8px)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow)';
                                }}
                            >
                                {key === 'student' && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '-12px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                        color: 'white',
                                        padding: '0.5rem 1.5rem',
                                        borderRadius: '999px',
                                        fontSize: '0.875rem',
                                        fontWeight: '600'
                                    }}>
                                        🎉 OFFRE SPÉCIALE
                                    </div>
                                )}

                                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{plan.icon}</div>
                                <h2 style={{ marginBottom: '0.5rem' }}>{plan.name}</h2>

                                <div style={{ margin: '1.5rem 0' }}>
                                    <span style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--primary)' }}>
                                        {plan.price}
                                    </span>
                                    <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}> TND</span>
                                    <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>par mois</p>
                                </div>

                                <ul style={{
                                    listStyle: 'none',
                                    padding: 0,
                                    margin: '2rem 0',
                                    textAlign: 'left'
                                }}>
                                    {plan.features.map((feature, index) => (
                                        <li key={index} style={{
                                            padding: '0.75rem 0',
                                            borderBottom: index < plan.features.length - 1 ? '1px solid var(--border-color)' : 'none'
                                        }}>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    onClick={() => handleSubscribe(key)}
                                    disabled={loading}
                                    className="btn btn-primary"
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        fontSize: '1.1rem',
                                        fontWeight: '600'
                                    }}
                                >
                                    {key === 'student' ? 'Commencer gratuitement' : 'S\'abonner'}
                                </button>

                                {key === 'student' && (
                                    <p style={{
                                        marginTop: '1rem',
                                        fontSize: '0.875rem',
                                        color: 'var(--text-muted)'
                                    }}>
                                        Aucune carte requise pour le premier mois
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>

                    <div style={{
                        marginTop: '4rem',
                        textAlign: 'center',
                        padding: '2rem',
                        background: 'white',
                        borderRadius: 'var(--border-radius-lg)',
                        maxWidth: '700px',
                        margin: '4rem auto 0'
                    }}>
                        <h3 style={{ marginBottom: '1rem' }}>💳 Modes de paiement acceptés</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                            Nous acceptons les paiements en Dinar Tunisien (TND)
                        </p>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '2rem',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    background: 'var(--bg-color)',
                                    borderRadius: 'var(--border-radius)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 0.5rem',
                                    fontSize: '2rem'
                                }}>
                                    💳
                                </div>
                                <p style={{ margin: 0, fontWeight: '500' }}>Carte bancaire</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    background: 'var(--bg-color)',
                                    borderRadius: 'var(--border-radius)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 0.5rem',
                                    fontSize: '2rem'
                                }}>
                                    📮
                                </div>
                                <p style={{ margin: 0, fontWeight: '500' }}>e-dinar Poste</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SubscriptionPlans;
