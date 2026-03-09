import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
    const [filter, setFilter] = useState('all');
    const [viewMode, setViewMode] = useState('applications'); // 'applications' or 'subscription'
    const [subscription, setSubscription] = useState(null);
    const [payments, setPayments] = useState([]);

    useEffect(() => {
        if (!user || user.role !== 'student') {
            navigate('/');
            return;
        }
        fetchApplications();
        fetchSubscription();
        fetchPayments();
    }, [user]);

    const fetchApplications = async () => {
        try {
            const res = await axios.get('/applications/my-applications');
            setApplications(res.data);
            calculateStats(res.data);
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

    const calculateStats = (apps) => {
        setStats({
            total: apps.length,
            pending: apps.filter(a => a.status === 'pending').length,
            accepted: apps.filter(a => a.status === 'accepted').length,
            rejected: apps.filter(a => a.status === 'rejected').length
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return '#f59e0b';
            case 'accepted': return '#10b981';
            case 'rejected': return '#ef4444';
            default: return '#6b7280';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'En attente';
            case 'accepted': return 'Acceptée';
            case 'rejected': return 'Refusée';
            default: return status;
        }
    };

    const filteredApplications = applications.filter(app => {
        if (filter === 'all') return true;
        return app.status === filter;
    });

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1>Mon Tableau de Bord</h1>
                    <div>
                        <button
                            className={`btn ${viewMode === 'applications' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('applications')}
                            style={{ marginRight: '0.5rem' }}
                        >
                            Mes Candidatures
                        </button>
                        <button
                            className={`btn ${viewMode === 'subscription' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('subscription')}
                        >
                            Mon Abonnement
                        </button>
                    </div>
                </div>

                {viewMode === 'applications' ? (
                    <>
                        {/* Stats Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            <div className="card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none' }}>
                                <h3 style={{ color: 'white', fontSize: '2.5rem', margin: '0 0 0.5rem 0' }}>{stats.total}</h3>
                                <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0 }}>Total Candidatures</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center', background: '#fef3c7', border: '1px solid #fbbf24' }}>
                                <h3 style={{ color: '#f59e0b', fontSize: '2.5rem', margin: '0 0 0.5rem 0' }}>{stats.pending}</h3>
                                <p style={{ color: '#92400e', margin: 0 }}>En Attente</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center', background: '#d1fae5', border: '1px solid #34d399' }}>
                                <h3 style={{ color: '#10b981', fontSize: '2.5rem', margin: '0 0 0.5rem 0' }}>{stats.accepted}</h3>
                                <p style={{ color: '#065f46', margin: 0 }}>Acceptées</p>
                            </div>
                            <div className="card" style={{ textAlign: 'center', background: '#fee2e2', border: '1px solid #f87171' }}>
                                <h3 style={{ color: '#ef4444', fontSize: '2.5rem', margin: '0 0 0.5rem 0' }}>{stats.rejected}</h3>
                                <p style={{ color: '#991b1b', margin: 0 }}>Refusées</p>
                            </div>
                        </div>

                        {/* Filter Buttons */}
                        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => setFilter('all')}
                                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.875rem' }}
                            >
                                Toutes ({stats.total})
                            </button>
                            <button
                                onClick={() => setFilter('pending')}
                                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.875rem' }}
                            >
                                En attente ({stats.pending})
                            </button>
                            <button
                                onClick={() => setFilter('accepted')}
                                className={`btn ${filter === 'accepted' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.875rem' }}
                            >
                                Acceptées ({stats.accepted})
                            </button>
                            <button
                                onClick={() => setFilter('rejected')}
                                className={`btn ${filter === 'rejected' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.875rem' }}
                            >
                                Refusées ({stats.rejected})
                            </button>
                        </div>


                        {/* Applications Timeline */}
                        <div className="card" style={{ marginTop: '2rem' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Historique des Candidatures</h2>
                            {filteredApplications.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    <p style={{ fontSize: '3rem', margin: '0 0 1rem 0' }}>📋</p>
                                    <p>Aucune candidature {filter !== 'all' ? `avec le statut "${getStatusLabel(filter)}"` : ''}</p>
                                </div>
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    {/* Timeline line */}
                                    <div style={{
                                        position: 'absolute',
                                        left: '20px',
                                        top: '20px',
                                        bottom: '20px',
                                        width: '2px',
                                        background: 'var(--border-color)'
                                    }} />

                                    {filteredApplications.map((app, index) => (
                                        <div key={app.id} style={{
                                            position: 'relative',
                                            paddingLeft: '60px',
                                            paddingBottom: index < filteredApplications.length - 1 ? '2rem' : 0
                                        }}>
                                            {/* Timeline dot */}
                                            <div style={{
                                                position: 'absolute',
                                                left: '12px',
                                                top: '8px',
                                                width: '18px',
                                                height: '18px',
                                                borderRadius: '50%',
                                                background: getStatusColor(app.status),
                                                border: '3px solid white',
                                                boxShadow: '0 0 0 2px var(--border-color)'
                                            }} />

                                            {/* Application card */}
                                            <div style={{
                                                padding: '1.25rem',
                                                background: 'var(--bg-color)',
                                                borderRadius: 'var(--border-radius)',
                                                border: '1px solid var(--border-color)'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                                    <div>
                                                        <h3 style={{ margin: '0 0 0.25rem 0' }}>{app.offer_title}</h3>
                                                        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>
                                                            {app.company_name}
                                                        </p>
                                                    </div>
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '999px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '600',
                                                        background: `${getStatusColor(app.status)}20`,
                                                        color: getStatusColor(app.status)
                                                    }}>
                                                        {getStatusLabel(app.status)}
                                                    </span>
                                                </div>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
                                                    📅 Candidature envoyée le {new Date(app.created_at).toLocaleDateString('fr-FR', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="animate-fade-in">
                        {/* Subscription Details */}
                        <div className="card" style={{ marginBottom: '2rem', borderTop: '4px solid var(--primary)' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Mon Abonnement Actif</h2>
                            {subscription ? (
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <h3 style={{ margin: 0, textTransform: 'capitalize' }}>Plan {subscription.plan_type.replace('_', ' ')}</h3>
                                        <span style={{
                                            background: (subscription && new Date(subscription.end_date) >= new Date()) ? '#dcfce7' : '#fee2e2',
                                            color: (subscription && new Date(subscription.end_date) >= new Date()) ? '#166534' : '#991b1b',
                                            padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.875rem', fontWeight: 'bold'
                                        }}>
                                            {(subscription && new Date(subscription.end_date) >= new Date()) ? 'Actif' : 'Expiré'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                        <div>
                                            <p style={{ color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Date de début</p>
                                            <p style={{ fontWeight: '500' }}>{new Date(subscription.start_date).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Date de fin</p>
                                            <p style={{ fontWeight: '500' }}>{new Date(subscription.end_date).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p style={{ color: 'var(--text-muted)', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Jours restants</p>
                                            <p style={{ fontWeight: '500' }}>
                                                {Math.max(0, Math.ceil((new Date(subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24)))} jours
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <p style={{ marginBottom: '1rem' }}>Aucun abonnement actif.</p>
                                    <button onClick={() => navigate('/subscription/plans')} className="btn btn-primary">
                                        Voir les plans
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Payment History */}
                        <div className="card">
                            <h2 style={{ marginBottom: '1.5rem' }}>Historique des Paiements</h2>
                            {payments.length > 0 ? (
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Date</th>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Montant</th>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Plan</th>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Méthode</th>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Statut</th>
                                                <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Facture</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {payments.map(payment => (
                                                <tr key={payment.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                    <td style={{ padding: '1rem' }}>{new Date(payment.created_at).toLocaleDateString()}</td>
                                                    <td style={{ padding: '1rem', fontWeight: '600' }}>{payment.amount} TND</td>
                                                    <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{payment.plan_type || '-'}</td>
                                                    <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{payment.payment_method}</td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <span style={{
                                                            padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem',
                                                            backgroundColor: payment.status === 'completed' ? '#dcfce7' : '#fee2e2',
                                                            color: payment.status === 'completed' ? '#166534' : '#991b1b'
                                                        }}>
                                                            {payment.status === 'completed' ? 'Payé' : payment.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <button className="btn btn-sm btn-outline" disabled={payment.status !== 'completed'}>
                                                            ⬇ PDF
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>Aucun historique de paiement.</p>
                            )}
                        </div>
                    </div>
                )}
            </div >
        </>
    );
};

export default StudentDashboard;
