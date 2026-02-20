import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CompanyDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '', description: '', type: 'stage', domain: '', duration: ''
    });
    const [myOffers, setMyOffers] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [applications, setApplications] = useState([]);
    const [viewApps, setViewApps] = useState(false);
    const [viewProfile, setViewProfile] = useState(false);
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        description: '',
        website: '',
        phone: '',
        address_street: '',
        address_city: '',
        address_postal: '',
        address_country: '',
        latitude: '',
        longitude: '',
        industry: '',
        company_size: ''
    });

    useEffect(() => {
        if (!user || user.role !== 'company') {
            navigate('/');
            return;
        }

        // Check for tab param
        const params = new URLSearchParams(window.location.search);
        if (params.get('tab') === 'profile') {
            setViewProfile(true);
            setViewApps(false);
        }

        fetchMyOffers();
        fetchApplications();
        fetchProfile();
    }, [user, window.location.search]);

    const fetchProfile = async () => {
        try {
            const res = await axios.get(`/profile/${user.id}`);
            setProfileData({
                name: res.data.name || '',
                description: res.data.description || '',
                website: res.data.website || '',
                phone: res.data.phone || '',
                address_street: res.data.address_street || '',
                address_city: res.data.address_city || '',
                address_postal: res.data.address_postal || '',
                address_country: res.data.address_country || '',
                latitude: res.data.latitude || '',
                longitude: res.data.longitude || '',
                industry: res.data.industry || '',
                company_size: res.data.company_size || ''
            });
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyOffers = async () => {
        try {
            const res = await axios.get('/offers');
            setMyOffers(res.data.filter(o => o.company_id === user.id));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchApplications = async () => {
        try {
            const res = await axios.get('/applications/company-applications');
            setApplications(res.data);
        } catch (err) {
            console.error(err);
        }
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/offers', { ...formData, company_id: user.id });
            setFormData({ title: '', description: '', type: 'stage', domain: '', duration: '' });
            setShowForm(false);
            fetchMyOffers();
        } catch (err) {
            alert('Erreur lors de la création');
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Voulez-vous supprimer cette offre ?')) {
            await axios.delete(`/offers/${id}`);
            fetchMyOffers();
        }
    };

    const handleStatusChange = async (appId, newStatus) => {
        try {
            await axios.put(`/applications/${appId}/status`, { status: newStatus });
            fetchApplications();
        } catch (err) {
            alert('Erreur lors de la mise à jour');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.put('/profile', profileData);
            alert('Profil mis à jour avec succès!');
            fetchProfile();
        } catch (err) {
            alert('Erreur lors de la mise à jour du profil');
        }
    };

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1>Mon Espace Entreprise</h1>
                    <div>
                        <button className={`btn ${!viewApps && !viewProfile ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setViewApps(false); setViewProfile(false); }} style={{ marginRight: '0.5rem' }}>
                            Mes Offres
                        </button>
                        <button className={`btn ${viewApps ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setViewApps(true); setViewProfile(false); }} style={{ marginRight: '0.5rem' }}>
                            Candidatures Reçues
                        </button>
                        <button className={`btn ${viewProfile ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setViewApps(false); setViewProfile(true); }}>
                            Mon Profil
                        </button>
                    </div>
                </div>

                {viewProfile ? (
                    <div className="card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                🏢 Mon Profil Entreprise
                            </h2>
                            <button
                                className="btn btn-outline"
                                onClick={() => navigate(`/company/${user.id}`)}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                👁️ Voir mon profil public
                            </button>
                        </div>

                        <form onSubmit={handleProfileUpdate}>
                            {/* Information Générale */}
                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ fontSize: '1.1rem', color: '#4b5563', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    📝 Informations Générales
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">Nom de l'entreprise</label>
                                        <input className="input-field" value={profileData.name} onChange={e => setProfileData({ ...profileData, name: e.target.value })} required placeholder="Nom officiel" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Taille de l'entreprise</label>
                                        <select className="input-field" value={profileData.company_size} onChange={e => setProfileData({ ...profileData, company_size: e.target.value })}>
                                            <option value="">Sélectionner</option>
                                            <option value="1-10">1-10 employés</option>
                                            <option value="11-50">11-50 employés</option>
                                            <option value="51-200">51-200 employés</option>
                                            <option value="201-500">201-500 employés</option>
                                            <option value="500+">500+ employés</option>
                                        </select>
                                    </div>
                                    <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="input-label">Secteur d'activité</label>
                                        <input className="input-field" value={profileData.industry} onChange={e => setProfileData({ ...profileData, industry: e.target.value })} placeholder="Ex: Informatique, Santé, Commerce..." />
                                    </div>
                                    <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="input-label">Description</label>
                                        <textarea
                                            className="input-field"
                                            rows="4"
                                            value={profileData.description}
                                            onChange={e => setProfileData({ ...profileData, description: e.target.value })}
                                            placeholder="Décrivez votre activité, vos valeurs et ce que vous recherchez..."
                                            style={{ resize: 'vertical' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Contact */}
                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ fontSize: '1.1rem', color: '#4b5563', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    📞 Contact
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">Site web</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}>🌐</span>
                                            <input
                                                className="input-field"
                                                type="url"
                                                value={profileData.website}
                                                onChange={e => setProfileData({ ...profileData, website: e.target.value })}
                                                placeholder="https://exemple.com"
                                                style={{ paddingLeft: '2.5rem' }}
                                            />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Téléphone</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}>📱</span>
                                            <input
                                                className="input-field"
                                                type="tel"
                                                value={profileData.phone}
                                                onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                                                placeholder="+33 1 23 45 67 89"
                                                style={{ paddingLeft: '2.5rem' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Adresse */}
                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ fontSize: '1.1rem', color: '#4b5563', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    📍 Adresse
                                </h3>
                                <div className="input-group" style={{ marginBottom: '1rem' }}>
                                    <label className="input-label">Rue</label>
                                    <input className="input-field" value={profileData.address_street} onChange={e => setProfileData({ ...profileData, address_street: e.target.value })} placeholder="123 Rue de la Paix" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '1rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">Code postal</label>
                                        <input className="input-field" value={profileData.address_postal} onChange={e => setProfileData({ ...profileData, address_postal: e.target.value })} placeholder="75001" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Ville</label>
                                        <input className="input-field" value={profileData.address_city} onChange={e => setProfileData({ ...profileData, address_city: e.target.value })} placeholder="Paris" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Pays</label>
                                        <input className="input-field" value={profileData.address_country} onChange={e => setProfileData({ ...profileData, address_country: e.target.value })} placeholder="France" />
                                    </div>
                                </div>
                            </div>

                            <div style={{ textAlign: 'right', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
                                    💾 Enregistrer les modifications
                                </button>
                            </div>
                        </form>
                    </div>
                ) : viewApps ? (
                    <div>
                        <h2>Candidatures Reçues</h2>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {applications.map(app => (
                                <div key={app.id} className="card">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <h3 style={{ cursor: 'pointer', color: 'var(--primary)', textDecoration: 'underline' }} onClick={() => {
                                                console.log('Navigating to student:', app.student_id, app);
                                                navigate(`/student/${app.student_id}`);
                                            }}>
                                                {app.student_name}
                                            </h3>
                                            <p style={{ color: 'var(--text-muted)' }}>Pour: <span style={{ fontWeight: '600' }}>{app.offer_title}</span></p>
                                            <p>Email: <a href={`mailto:${app.student_email}`}>{app.student_email}</a></p>
                                            {app.cv_path && (
                                                <div style={{ marginTop: '0.5rem' }}>
                                                    <a
                                                        href={`http://localhost:5000/${app.cv_path}`}
                                                        target="_blank"
                                                        className="btn"
                                                        style={{
                                                            fontSize: '0.9rem',
                                                            padding: '0.4rem 0.8rem',
                                                            backgroundColor: 'var(--primary)',
                                                            color: 'white',
                                                            border: 'none',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            textDecoration: 'none'
                                                        }}
                                                    >
                                                        📄 Voir le CV (PDF)
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ marginBottom: '0.5rem' }}>Statut: <strong>{app.status}</strong></p>
                                            {app.status === 'pending' && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button onClick={() => handleStatusChange(app.id, 'accepted')} className="btn" style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.25rem 0.5rem', border: 'none', marginRight: '0.5rem' }}>Accepter</button>
                                                    <button onClick={() => handleStatusChange(app.id, 'rejected')} className="btn" style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.25rem 0.5rem', border: 'none' }}>Refuser</button>
                                                </div>
                                            )}
                                            {app.status === 'accepted' && <span style={{ color: 'green' }}>Email envoyé</span>}
                                            {app.status === 'rejected' && <span style={{ color: 'red' }}>Refusée</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {applications.length === 0 && <p>Aucune candidature reçue.</p>}
                        </div>
                    </div>
                ) : (
                    <>
                        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
                            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                                {showForm ? 'Fermer' : 'Nouvelle Offre'}
                            </button>
                        </div>

                        {showForm && (
                            <div className="card" style={{ marginBottom: '2rem' }}>
                                <h2>Publier une offre</h2>
                                <form onSubmit={handleSubmit}>
                                    <div className="input-group">
                                        <label className="input-label">Titre</label>
                                        <input className="input-field" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div className="input-group">
                                            <label className="input-label">Type</label>
                                            <select className="input-field" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                                <option value="stage">Stage</option>
                                                <option value="alternance">Alternance</option>
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label">Domaine</label>
                                            <input className="input-field" required value={formData.domain} onChange={e => setFormData({ ...formData, domain: e.target.value })} placeholder="Ex: Informatique, Marketing..." />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Durée</label>
                                        <input className="input-field" required value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} placeholder="Ex: 6 mois" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Description</label>
                                        <textarea className="input-field" required rows="5" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                    </div>
                                    <button type="submit" className="btn btn-primary">Publier</button>
                                </form>
                            </div>
                        )}

                        <h2>Mes Offres Publiées</h2>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {myOffers.map(offer => (
                                <div key={offer.id} className="card" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <h3>{offer.title}</h3>
                                        <p>{offer.domain} • {offer.type}</p>
                                    </div>
                                    <div>
                                        <button onClick={() => handleDelete(offer.id)} className="btn btn-outline" style={{ color: 'red', borderColor: 'red' }}>
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {myOffers.length === 0 && <p>Aucune offre publiée.</p>}
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

export default CompanyDashboard;
