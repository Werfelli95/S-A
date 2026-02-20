import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import CompanyMap from '../components/CompanyMap';

const CompanyProfile = () => {
    const { id } = useParams();
    const [company, setCompany] = useState(null);
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCompanyProfile();
        fetchCompanyOffers();
    }, [id]);

    const fetchCompanyProfile = async () => {
        try {
            const res = await axios.get(`/profile/company/${id}`);
            setCompany(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const fetchCompanyOffers = async () => {
        try {
            const res = await axios.get('/offers');
            setOffers(res.data.filter(o => o.company_id === parseInt(id)));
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

    if (!company) {
        return (
            <>
                <Navbar />
                <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <h2>Entreprise non trouvée</h2>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                {/* Header Section */}
                <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', border: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        {company.logo_url ? (
                            <img src={company.logo_url} alt={company.name} style={{ width: '100px', height: '100px', borderRadius: '16px', objectFit: 'cover', background: 'white' }} />
                        ) : (
                            <div style={{ width: '100px', height: '100px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                                🏢
                            </div>
                        )}
                        <div style={{ flex: 1 }}>
                            <h1 style={{ color: 'white', marginBottom: '0.5rem' }}>{company.name}</h1>
                            {company.industry && <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '1.1rem' }}>{company.industry}</p>}
                            {company.company_size && <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0.25rem 0 0 0' }}>👥 {company.company_size} employés</p>}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    {/* Main Content */}
                    <div>
                        {/* About Section */}
                        {company.description && (
                            <div className="card" style={{ marginBottom: '2rem' }}>
                                <h2>À propos</h2>
                                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{company.description}</p>
                            </div>
                        )}

                        {/* Location Map */}
                        {(company.latitude && company.longitude) && (
                            <div className="card" style={{ marginBottom: '2rem' }}>
                                <h2 style={{ marginBottom: '1rem' }}>📍 Localisation</h2>
                                <CompanyMap
                                    latitude={company.latitude}
                                    longitude={company.longitude}
                                    companyName={company.name}
                                />
                                {(company.address_street || company.address_city) && (
                                    <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--border-radius)' }}>
                                        <p style={{ margin: 0, fontWeight: '500' }}>
                                            {company.address_street && <>{company.address_street}<br /></>}
                                            {company.address_postal} {company.address_city}
                                            {company.address_country && <>, {company.address_country}</>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Offers Section */}
                        <div className="card">
                            <h2 style={{ marginBottom: '1.5rem' }}>Offres disponibles ({offers.length})</h2>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {offers.map(offer => (
                                    <div key={offer.id} style={{ padding: '1.5rem', background: 'var(--bg-color)', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)' }}>
                                        <h3 style={{ marginBottom: '0.5rem' }}>{offer.title}</h3>
                                        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0' }}>
                                            {offer.domain} • {offer.type} • {offer.duration}
                                        </p>
                                        <p style={{ marginTop: '1rem' }}>{offer.description}</p>
                                    </div>
                                ))}
                                {offers.length === 0 && (
                                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                                        Aucune offre disponible pour le moment
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div>
                        <div className="card" style={{ position: 'sticky', top: '2rem' }}>
                            <h3 style={{ marginBottom: '1.5rem' }}>Contact</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {company.website && (
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>Site web</p>
                                        <a href={company.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                                            🌐 Visiter le site
                                        </a>
                                    </div>
                                )}
                                {company.phone && (
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>Téléphone</p>
                                        <a href={`tel:${company.phone}`} style={{ color: 'var(--primary)', fontWeight: '500' }}>
                                            📞 {company.phone}
                                        </a>
                                    </div>
                                )}
                                <div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>Membre depuis</p>
                                    <p style={{ margin: 0, fontWeight: '500' }}>
                                        {new Date(company.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CompanyProfile;
