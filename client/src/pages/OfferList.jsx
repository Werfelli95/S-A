import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const OfferList = () => {
    const [offers, setOffers] = useState([]);
    const [filters, setFilters] = useState({ domain: '', type: '' });
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [accessDenied, setAccessDenied] = useState(false);

    useEffect(() => {
        fetchOffers();
    }, [filters]);

    const fetchOffers = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.domain) params.append('domain', filters.domain);
            if (filters.type) params.append('type', filters.type);

            const res = await axios.get(`/offers?${params.toString()}`);
            setOffers(res.data);
            setAccessDenied(false);
        } catch (err) {
            console.error(err);
            if (err.response && (err.response.status === 403 || err.response.status === 401)) {
                setAccessDenied(true);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (offerId) => {
        if (!user) {
            alert('Veuillez vous connecter pour postuler.');
            return;
        }

        // Simple prompt for now, could be a modal
        // Creating a hidden file input to trigger
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf';

        input.onchange = async (e) => {
            const file = e.target.files[0];

            // Check if file was selected
            if (!file) {
                alert('❌ Veuillez sélectionner votre CV (PDF) pour postuler.');
                return;
            }

            const formData = new FormData();
            formData.append('cv', file);
            formData.append('offer_id', offerId);

            try {
                await axios.post('/applications', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                alert('✅ Candidature envoyée avec succès !');
                // Refresh the page to update the list
                window.location.reload();
            } catch (err) {
                if (err.response && err.response.data && err.response.data.message === 'MISSING_GEOLOCATION') {
                    if (confirm(err.response.data.error + '\n\nVoulez-vous aller à votre profil pour ajouter votre géolocalisation ?')) {
                        navigate(`/student/${user.id}`);
                    }
                } else if (err.response && err.response.data && err.response.data.message === 'ALREADY_APPLIED') {
                    alert('⚠️ Vous avez déjà postulé à cette offre.');
                } else {
                    alert('❌ Erreur lors de l\'envoi de la candidature.');
                    console.error(err);
                }
            }
        };

        input.click();
    };

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                <h1 style={{ marginBottom: '2rem' }}>Offres de Stage & Alternance</h1>

                {/* Filters */}
                <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                        <input
                            type="text"
                            placeholder="Rechercher par domaine..."
                            value={filters.domain}
                            onChange={(e) => setFilters({ ...filters, domain: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        />
                    </div>
                    <div style={{ width: '200px' }}>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        >
                            <option value="">Tous les types</option>
                            <option value="stage">Stage</option>
                            <option value="alternance">Alternance</option>
                        </select>
                    </div>
                </div>

                {/* List */}
                {loading ? (
                    <p>Chargement...</p>
                ) : accessDenied ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
                        <h2 style={{ marginBottom: '1rem' }}>
                            {user ? 'Accès réservé aux abonnés' : 'Connectez-vous pour voir les offres'}
                        </h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
                            {user
                                ? 'Vous devez avoir un abonnement actif pour consulter les offres de stage et d\'alternance.'
                                : 'Vous devez être connecté et avoir un abonnement actif pour consulter les offres.'}
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            {user ? (
                                <button
                                    onClick={() => navigate('/subscription/plans')}
                                    className="btn btn-primary"
                                    style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
                                >
                                    Voir les plans d'abonnement
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="btn btn-primary"
                                        style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}
                                    >
                                        Se connecter
                                    </button>
                                    <button
                                        onClick={() => navigate('/register')}
                                        className="btn"
                                        style={{
                                            padding: '1rem 2rem',
                                            fontSize: '1.1rem',
                                            border: '1px solid var(--border-color)',
                                            background: 'white'
                                        }}
                                    >
                                        S'inscrire
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {offers.map(offer => (
                            <div key={offer.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 0.5rem 0' }}>{offer.title}</h3>
                                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                        <span
                                            style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
                                            onClick={() => navigate(`/company/${offer.company_id}`)}
                                        >
                                            {offer.company_name}
                                        </span>
                                        <span>•</span>
                                        <span style={{ textTransform: 'capitalize' }}>{offer.type}</span>
                                        <span>•</span>
                                        <span>{offer.domain}</span>
                                        <span>•</span>
                                        <span>{offer.duration}</span>
                                    </div>
                                    <p style={{ margin: 0, color: '#64748b' }}>{offer.description.substring(0, 150)}...</p>
                                </div>
                                {user?.role === 'student' && (
                                    <button onClick={() => handleApply(offer.id)} className="btn btn-primary">
                                        Postuler
                                    </button>
                                )}
                            </div>
                        ))}
                        {offers.length === 0 && (
                            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucune offre trouvée.</p>
                        )}
                    </div>
                )}
            </div>
        </>
    );
};

export default OfferList;
