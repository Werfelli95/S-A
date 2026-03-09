import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const StudentProfile = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [student, setStudent] = useState(null);
    const [applications, setApplications] = useState([]);
    const [subscription, setSubscription] = useState(null);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editFormData, setEditFormData] = useState({});

    useEffect(() => {
        fetchStudentProfile();
        fetchStudentApplications();
        if (user && user.id.toString() === id) {
            fetchSubscription();
            fetchPayments();
        }
    }, [id, user]);

    useEffect(() => {
        if (student) {
            setEditFormData({
                name: student.name,
                preferred_domain: student.preferred_domain || ''
            });
        }
    }, [student]);

    const fetchStudentProfile = async () => {
        try {
            const res = await axios.get(`/profile/${id}`);
            setStudent(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const fetchStudentApplications = async () => {
        try {
            const res = await axios.get('/applications/my-applications');
            setApplications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchSubscription = async () => {
        try {
            const res = await axios.get('/payment/subscription');
            setSubscription(res.data.subscription);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPayments = async () => {
        try {
            const res = await axios.get('/payment/history');
            setPayments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <p>Chargement...</p>
                </div>
            </>
        );
    }

    if (!student) {
        return (
            <>
                <Navbar />
                <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <h2>Étudiant non trouvé</h2>
                </div>
            </>
        );
    }



    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put('/profile', editFormData);
            setStudent({ ...student, ...res.data.user });
            setShowEditModal(false);
            alert('Profil mis à jour avec succès !');
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la mise à jour du profil.');
        }
    };

    return (
        <>
            <Navbar />
            <div style={{
                minHeight: 'calc(100vh - 4rem)',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)',
                padding: '2rem 0'
            }}>
                <div className="container" style={{ maxWidth: '900px' }}>
                    {/* Header Card */}
                    <div className="card" style={{
                        marginBottom: '2rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '3rem 2rem',
                        position: 'relative'
                    }}>
                        {user && student && user.id === student.id && (
                            <button
                                onClick={() => setShowEditModal(true)}
                                style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: 'rgba(255,255,255,0.2)',
                                    border: 'none',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    backdropFilter: 'blur(5px)'
                                }}
                            >
                                ✏️ Modifier
                            </button>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <div style={{
                                width: '120px',
                                height: '120px',
                                borderRadius: '50%',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '4rem',
                                border: '4px solid rgba(255,255,255,0.3)'
                            }}>
                                🎓
                            </div>
                            <div style={{ flex: 1 }}>
                                <h1 style={{ color: 'white', marginBottom: '0.5rem', fontSize: '2.5rem' }}>{student.name}</h1>
                                <p style={{ color: 'rgba(255,255,255,0.9)', margin: '0.5rem 0', fontSize: '1.25rem' }}>
                                    ✉️ {student.email}
                                </p>
                                {student.preferred_domain && (
                                    <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0.5rem 0 0 0', fontSize: '1.1rem' }}>
                                        🎯 Domaine: {student.preferred_domain}
                                    </p>
                                )}
                                <p style={{ color: 'rgba(255,255,255,0.7)', margin: '1rem 0 0 0', fontSize: '0.9rem' }}>
                                    📅 Membre depuis {new Date(student.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                        {/* Main Content */}
                        <div>
                            {/* About Section */}
                            <div className="card" style={{ marginBottom: '2rem' }}>
                                <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span>👤</span> À propos
                                </h2>
                                <div style={{
                                    padding: '1.5rem',
                                    background: 'var(--bg-color)',
                                    borderRadius: 'var(--border-radius)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div style={{ marginBottom: '1rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                                            Nom complet
                                        </p>
                                        <p style={{ margin: 0, fontWeight: '500', fontSize: '1.1rem' }}>{student.name}</p>
                                    </div>
                                    <div style={{ marginBottom: '1rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                                            Email
                                        </p>
                                        <p style={{ margin: 0, fontWeight: '500', fontSize: '1.1rem' }}>{student.email}</p>
                                    </div>
                                    {student.preferred_domain && (
                                        <div>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                                                Domaine préféré
                                            </p>
                                            <p style={{ margin: 0, fontWeight: '500', fontSize: '1.1rem' }}>{student.preferred_domain}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div>
                            <div className="card" style={{ position: 'sticky', top: '2rem' }}>
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span>📊</span> Statistiques
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{
                                        padding: '1rem',
                                        background: 'var(--bg-color)',
                                        borderRadius: 'var(--border-radius)',
                                        textAlign: 'center'
                                    }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                                            Rôle
                                        </p>
                                        <p style={{ margin: 0, fontWeight: '600', fontSize: '1.25rem', color: 'var(--primary)' }}>
                                            🎓 Étudiant
                                        </p>
                                    </div>
                                    <div style={{
                                        padding: '1rem',
                                        background: 'var(--bg-color)',
                                        borderRadius: 'var(--border-radius)',
                                        textAlign: 'center'
                                    }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                                            Statut
                                        </p>
                                        <p style={{ margin: 0, fontWeight: '600', fontSize: '1.1rem', color: '#10b981' }}>
                                            ✓ Actif
                                        </p>
                                    </div>
                                    {user && user.id.toString() === id && (
                                        <div style={{
                                            padding: '1rem',
                                            background: 'var(--bg-color)',
                                            borderRadius: 'var(--border-radius)',
                                            textAlign: 'center'
                                        }}>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.5rem 0' }}>
                                                Abonnement
                                            </p>
                                            <p style={{ margin: 0, fontWeight: '600', fontSize: '1.1rem', color: (subscription && new Date(subscription.end_date) >= new Date()) ? '#10b981' : '#f59e0b' }}>
                                                {(subscription && new Date(subscription.end_date) >= new Date()) ? '✓ Actif' : '⚠ Expiré'}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subscription & Payment Info (only for own profile) */}
                    {user && user.id.toString() === id && (
                        <div style={{ marginTop: '2rem' }}>
                            {/* Subscription Card */}
                            <div className="card" style={{ marginBottom: '2rem' }}>
                                <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span>💳</span> Mon Abonnement
                                </h2>
                                {subscription ? (
                                    <div style={{
                                        padding: '1.5rem',
                                        background: (subscription && new Date(subscription.end_date) >= new Date()) ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' : 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                                        borderRadius: 'var(--border-radius)',
                                        border: (subscription && new Date(subscription.end_date) >= new Date()) ? '2px solid #10b981' : '2px solid #ef4444'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <h3 style={{ margin: 0, color: (subscription && new Date(subscription.end_date) >= new Date()) ? '#065f46' : '#7f1d1d' }}>Plan {subscription.plan_type}</h3>
                                            <span style={{
                                                background: (subscription && new Date(subscription.end_date) >= new Date()) ? '#10b981' : '#ef4444',
                                                color: 'white',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '999px',
                                                fontSize: '0.875rem',
                                                fontWeight: 'bold'
                                            }}>
                                                {(subscription && new Date(subscription.end_date) >= new Date()) ? 'Actif' : 'Expiré'}
                                            </span>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '1rem', color: (subscription && new Date(subscription.end_date) >= new Date()) ? '#065f46' : '#7f1d1d' }}>
                                            <div>
                                                <p style={{ fontSize: '0.875rem', margin: '0 0 0.25rem 0', opacity: 0.8 }}>Date de début</p>
                                                <p style={{ fontWeight: '600', margin: 0 }}>{new Date(subscription.start_date).toLocaleDateString('fr-FR')}</p>
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '0.875rem', margin: '0 0 0.25rem 0', opacity: 0.8 }}>Date de fin</p>
                                                <p style={{ fontWeight: '600', margin: 0 }}>{new Date(subscription.end_date).toLocaleDateString('fr-FR')}</p>
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '0.875rem', margin: '0 0 0.25rem 0', opacity: 0.8 }}>Jours restants</p>
                                                <p style={{ fontWeight: '600', margin: 0 }}>{Math.max(0, Math.ceil((new Date(subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24)))} jours</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{
                                        padding: '2rem',
                                        background: '#fef3c7',
                                        borderRadius: 'var(--border-radius)',
                                        border: '2px solid #f59e0b',
                                        textAlign: 'center'
                                    }}>
                                        <p style={{ fontSize: '2rem', margin: '0 0 1rem 0' }}>⚠️</p>
                                        <p style={{ color: '#92400e', margin: '0 0 1rem 0', fontWeight: '600' }}>Aucun abonnement actif</p>
                                        <p style={{ color: '#92400e', fontSize: '0.875rem', margin: '0 0 1.5rem 0' }}>Vous devez avoir un abonnement actif pour postuler aux offres</p>
                                        <a href="/subscription/plans" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                                            Voir les plans
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Payment History */}
                            {payments.length > 0 && (
                                <div className="card">
                                    <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span>📊</span> Historique des Paiements
                                    </h2>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Date</th>
                                                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Montant</th>
                                                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Plan</th>
                                                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Statut</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {payments.map(payment => (
                                                    <tr key={payment.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                        <td style={{ padding: '0.75rem' }}>{new Date(payment.created_at).toLocaleDateString('fr-FR')}</td>
                                                        <td style={{ padding: '0.75rem', fontWeight: '600' }}>{payment.amount} TND</td>
                                                        <td style={{ padding: '0.75rem' }}>{payment.plan_type || '-'}</td>
                                                        <td style={{ padding: '0.75rem' }}>
                                                            <span style={{
                                                                padding: '0.25rem 0.5rem',
                                                                borderRadius: '4px',
                                                                fontSize: '0.75rem',
                                                                fontWeight: '600',
                                                                background: payment.status === 'completed' ? '#dcfce7' : payment.status === 'pending' ? '#fef3c7' : '#fee2e2',
                                                                color: payment.status === 'completed' ? '#166534' : payment.status === 'pending' ? '#92400e' : '#991b1b'
                                                            }}>
                                                                {payment.status === 'completed' ? '✓ Payé' : payment.status === 'pending' ? '⏳ En attente' : '✗ Échoué'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Modifier mon profil</h2>
                        <form onSubmit={handleUpdateProfile}>
                            <div className="input-group">
                                <label>Nom complet</label>
                                <input
                                    type="text"
                                    value={editFormData.name}
                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                    required
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                />
                            </div>
                            <div className="input-group">
                                <label>Domaine préféré</label>
                                <input
                                    type="text"
                                    value={editFormData.preferred_domain}
                                    onChange={(e) => setEditFormData({ ...editFormData, preferred_domain: e.target.value })}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        background: 'transparent',
                                        border: '1px solid #ccc',
                                        borderRadius: '4px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                >
                                    Enregistrer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default StudentProfile;
