import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend,
    PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line
} from 'recharts';
import { FileText, Users, CreditCard, TrendingUp, Search, UserPlus, Shield, Eye, Trash2, Briefcase } from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [offers, setOffers] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('users'); // 'users' or 'offers'
    const [showAddModal, setShowAddModal] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [inviteData, setInviteData] = useState({ name: '', email: '', role: 'student', password: '' });
    const [offerData, setOfferData] = useState({ title: '', description: '', type: 'stage', domain: '', duration: '', company_id: '' });

    useEffect(() => {
        if (user && user.role === 'admin') {
            fetchData();
        } else if (user && user.role !== 'admin') {
            navigate('/');
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const [statsRes, usersRes, offersRes, paymentsRes] = await Promise.all([
                axios.get('/admin/stats'),
                axios.get('/admin/users'),
                axios.get('/admin/offers'),
                axios.get('/admin/payments')
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
            setOffers(offersRes.data);
            setPayments(paymentsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBlockUser = async (userId, currentStatus) => {
        if (!window.confirm(`Voulez-vous vraiment ${currentStatus ? 'bloquer' : 'débloquer'} cet utilisateur ?`)) return;
        try {
            await axios.put(`/admin/users/${userId}/status`, { is_active: !currentStatus });
            // Optimistic update
            setUsers(users.map(u => u.id === userId ? { ...u, is_active: !currentStatus } : u));
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la mise à jour du statut.');
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/admin/users', inviteData);
            setShowAddModal(false);
            setInviteData({ name: '', email: '', role: 'student', password: '' });
            fetchData(); // Refresh list
            alert('Utilisateur créé avec succès !');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Erreur lors de la création.');
        }
    };

    const handleDeleteOffer = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) return;
        try {
            await axios.delete(`/admin/offers/${id}`);
            setOffers(offers.filter(o => o.id !== id));
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la suppression.');
        }
    };

    const handleCreateOffer = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/admin/offers', offerData);
            setShowOfferModal(false);
            setOfferData({ title: '', description: '', type: 'stage', domain: '', duration: '', company_id: '' });

            // Refresh offers list
            const res = await axios.get('/admin/offers');
            setOffers(res.data);

            alert('Offre créée avec succès !');
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la création de l\'offre.');
        }
    };

    // Prepare Chart Data
    const userRoleData = useMemo(() => {
        if (!stats) return [];
        return [
            { name: 'Étudiants', value: stats.users.students, color: '#4f46e5' },
            { name: 'Entreprises', value: stats.users.companies, color: '#db2777' }
        ];
    }, [stats]);

    const applicationData = useMemo(() => {
        if (!stats) return [];
        return stats.applications.map(app => ({
            name: app.status === 'pending' ? 'En attente' : app.status === 'accepted' ? 'Acceptée' : 'Refusée',
            count: parseInt(app.count),
            color: app.status === 'pending' ? '#f59e0b' : app.status === 'accepted' ? '#10b981' : '#ef4444'
        }));
    }, [stats]);

    const userGrowthData = useMemo(() => {
        if (!users.length) return [];
        // Group by month
        const groups = users.reduce((acc, user) => {
            const month = new Date(user.created_at).toLocaleString('default', { month: 'short' });
            acc[month] = (acc[month] || 0) + 1;
            return acc;
        }, {});
        return Object.keys(groups).map(key => ({ name: key, users: groups[key] }));
    }, [users]);

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredOffers = offers.filter(o =>
        o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center">Chargement...</div>;

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Dashboard Admin</h1>
                    <button className="btn btn-primary" onClick={() => setShowAddModal(true)} style={{ display: 'flex', gap: '0.5rem' }}>
                        <UserPlus size={20} /> Ajouter Utilisateur
                    </button>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                    <StatCard icon={<Users />} title="Utilisateurs" value={stats?.users.total} sub={`${stats?.users.students} Étudiants`} color="linear-gradient(135deg, #6366f1 0%, #a855f7 100%)" />
                    <StatCard icon={<FileText />} title="Offres" value={stats?.offers.total} sub="Actives" color="linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)" />
                    <StatCard icon={<CreditCard />} title="Revenus" value={`${stats?.revenue} TND`} sub="Total" color="linear-gradient(135deg, #10b981 0%, #34d399 100%)" />
                    <StatCard icon={<TrendingUp />} title="Croissance" value={`+${userGrowthData.length}`} sub="Ce mois" color="linear-gradient(135deg, #f59e0b 0%, #f97316 100%)" />
                </div>

                {/* Charts Section */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                    <div className="card">
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Répartition des Candidatures</h3>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={applicationData}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <RechartsTooltip />
                                    <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                                        {applicationData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>Types d'Utilisateurs</h3>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={userRoleData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {userRoleData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Management Section */}
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>

                        {/* Tabs */}
                        <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid #e5e7eb', flexGrow: 1 }}>
                            <button
                                onClick={() => setActiveTab('users')}
                                style={{
                                    padding: '0.5rem 1rem', fontWeight: '600',
                                    color: activeTab === 'users' ? '#4f46e5' : '#6b7280',
                                    borderBottom: activeTab === 'users' ? '2px solid #4f46e5' : 'none',
                                    marginBottom: '-2px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer'
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Users size={18} /> Utilisateurs
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('offers')}
                                style={{
                                    padding: '0.5rem 1rem', fontWeight: '600',
                                    color: activeTab === 'offers' ? '#4f46e5' : '#6b7280',
                                    borderBottom: activeTab === 'offers' ? '2px solid #4f46e5' : 'none',
                                    marginBottom: '-2px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer'
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Briefcase size={18} /> Offres
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('payments')}
                                style={{
                                    padding: '0.5rem 1rem', fontWeight: '600',
                                    color: activeTab === 'payments' ? '#4f46e5' : '#6b7280',
                                    borderBottom: activeTab === 'payments' ? '2px solid #4f46e5' : 'none',
                                    marginBottom: '-2px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer'
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <CreditCard size={18} /> Paiements
                                </span>
                            </button>
                        </div>

                        {/* Action Buttons */}
                        {activeTab === 'offers' && (
                            <button className="btn btn-primary btn-sm" onClick={() => setShowOfferModal(true)} style={{ display: 'flex', gap: '0.5rem' }}>
                                <Briefcase size={16} /> Ajouter Offre
                            </button>
                        )}

                        {/* Search */}
                        <div style={{ position: 'relative' }}>
                            <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={18} />
                            <input
                                type="text"
                                placeholder={activeTab === 'users' ? "Rechercher un utilisateur..." : "Rechercher une offre..."}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    paddingRight: '1rem', paddingLeft: '2.5rem', paddingTop: '0.5rem', paddingBottom: '0.5rem',
                                    border: '1px solid #e5e7eb', borderRadius: '0.5rem', outline: 'none', minWidth: '300px'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        {activeTab === 'users' && (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Utilisateur</th>
                                        <th style={{ padding: '1rem' }}>Rôle</th>
                                        <th style={{ padding: '1rem' }}>Date d'inscription</th>
                                        <th style={{ padding: '1rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(u => (
                                        <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6', opacity: u.is_active ? 1 : 0.6 }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: '32px', height: '32px', borderRadius: '50%',
                                                        background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                                                    }}>
                                                        {u.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div
                                                            style={{ fontWeight: '500', cursor: 'pointer', color: '#4f46e5' }}
                                                            onClick={() => navigate(`/admin/user/${u.id}`)}
                                                        >
                                                            {u.name}
                                                        </div>
                                                        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold',
                                                    background: u.role === 'student' ? '#eff6ff' : u.role === 'admin' ? '#fef3c7' : '#fdf2f8',
                                                    color: u.role === 'student' ? '#1d4ed8' : u.role === 'admin' ? '#92400e' : '#be185d'
                                                }}>
                                                    {u.role === 'student' ? 'Étudiant' : u.role === 'admin' ? 'Admin' : 'Entreprise'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                                                {new Date(u.created_at).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        className="btn btn-sm btn-outline"
                                                        onClick={() => navigate(`/admin/user/${u.id}`)}
                                                        title="Voir détails"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-outline"
                                                        style={{ color: u.is_active ? '#ef4444' : '#10b981', borderColor: 'currentColor' }}
                                                        onClick={() => handleBlockUser(u.id, u.is_active)}
                                                        title={u.is_active ? "Bloquer" : "Débloquer"}
                                                    >
                                                        {u.is_active ? <Shield size={16} /> : <Shield size={16} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {activeTab === 'offers' && (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Titre</th>
                                        <th style={{ padding: '1rem' }}>Entreprise</th>
                                        <th style={{ padding: '1rem' }}>Type</th>
                                        <th style={{ padding: '1rem' }}>Candidats</th>
                                        <th style={{ padding: '1rem' }}>Date de création</th>
                                        <th style={{ padding: '1rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOffers.map(o => (
                                        <tr key={o.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                            <td style={{ padding: '1rem', fontWeight: '500' }}>{o.title}</td>
                                            <td style={{ padding: '1rem' }}>{o.company_name}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold',
                                                    background: '#e0e7ff', color: '#4f46e5', textTransform: 'capitalize'
                                                }}>
                                                    {o.type}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                                                {new Date(o.created_at).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <button
                                                    className="btn btn-sm btn-outline btn-danger"
                                                    onClick={() => handleDeleteOffer(o.id)}
                                                    title="Supprimer"
                                                    style={{ color: '#ef4444', borderColor: '#ef4444' }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredOffers.length === 0 && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                                Aucune offre trouvée.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}

                        {activeTab === 'payments' && (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #f3f4f6', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Utilisateur</th>
                                        <th style={{ padding: '1rem' }}>Montant</th>
                                        <th style={{ padding: '1rem' }}>Méthode</th>
                                        <th style={{ padding: '1rem' }}>Statut</th>
                                        <th style={{ padding: '1rem' }}>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map(p => (
                                        <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div>
                                                    <div style={{ fontWeight: '500', color: '#1f2937' }}>{p.user_name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{p.user_email}</div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>{p.amount} {p.currency}</td>
                                            <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{p.payment_method}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold',
                                                    background: p.status === 'completed' ? '#dcfce7' : '#fef3c7',
                                                    color: p.status === 'completed' ? '#166534' : '#92400e'
                                                }}>
                                                    {p.status === 'completed' ? 'Complété' : p.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                                                {new Date(p.created_at).toLocaleDateString()} {new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                        </tr>
                                    ))}
                                    {payments.length === 0 && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                                                Aucun paiement trouvé.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Add User Modal */}
                {showAddModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                    }}>
                        <div className="card" style={{ width: '400px', maxWidth: '90%' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Ajouter un utilisateur</h2>
                            <form onSubmit={handleCreateUser}>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nom</label>
                                    <input
                                        type="text" required
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={inviteData.name}
                                        onChange={e => setInviteData({ ...inviteData, name: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
                                    <input
                                        type="email" required
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={inviteData.email}
                                        onChange={e => setInviteData({ ...inviteData, email: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Mot de passe</label>
                                    <input
                                        type="password" required
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={inviteData.password}
                                        onChange={e => setInviteData({ ...inviteData, password: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Rôle</label>
                                    <select
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={inviteData.role}
                                        onChange={e => setInviteData({ ...inviteData, role: e.target.value })}
                                    >
                                        <option value="student">Étudiant</option>
                                        <option value="company">Entreprise</option>
                                    </select>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Annuler</button>
                                    <button type="submit" className="btn btn-primary">Créer</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Add Offer Modal */}
                {showOfferModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                    }}>
                        <div className="card" style={{ width: '500px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Ajouter une offre</h2>
                            <form onSubmit={handleCreateOffer}>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Titre</label>
                                    <input
                                        type="text" required
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={offerData.title}
                                        onChange={e => setOfferData({ ...offerData, title: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Entreprise</label>
                                    <select
                                        required
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={offerData.company_id}
                                        onChange={e => setOfferData({ ...offerData, company_id: e.target.value })}
                                    >
                                        <option value="">Sélectionner une entreprise</option>
                                        {users.filter(u => u.role === 'company').map(u => (
                                            <option key={u.id} value={u.id}>{u.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem' }}>Type</label>
                                        <select
                                            style={{ width: '100%', padding: '0.5rem' }}
                                            value={offerData.type}
                                            onChange={e => setOfferData({ ...offerData, type: e.target.value })}
                                        >
                                            <option value="stage">Stage</option>
                                            <option value="alternance">Alternance</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem' }}>Durée</label>
                                        <input
                                            type="text" placeholder="Ex: 6 mois"
                                            style={{ width: '100%', padding: '0.5rem' }}
                                            value={offerData.duration}
                                            onChange={e => setOfferData({ ...offerData, duration: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Domaine</label>
                                    <input
                                        type="text"
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={offerData.domain}
                                        onChange={e => setOfferData({ ...offerData, domain: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Description</label>
                                    <textarea
                                        required
                                        rows="4"
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        value={offerData.description}
                                        onChange={e => setOfferData({ ...offerData, description: e.target.value })}
                                    ></textarea>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowOfferModal(false)}>Annuler</button>
                                    <button type="submit" className="btn btn-primary">Créer</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </>
    );
};

const StatCard = ({ icon, title, value, sub, color }) => (
    <div className="card" style={{ background: color, color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', opacity: 0.9 }}>{title}</h3>
            <div style={{ opacity: 0.8 }}>{icon}</div>
        </div>
        <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{value}</p>
        <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>{sub}</div>
    </div>
);

export default AdminDashboard;

