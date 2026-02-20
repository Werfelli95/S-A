import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();

    return (
        <>
            <Navbar />
            {/* Hero Section */}
            <div className="hero">
                <div className="container">
                    <h1 className="animate-fade-in">
                        Trouvez votre stage ou alternance idéal
                    </h1>
                    <p className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                        Connectez-vous avec des centaines d'entreprises innovantes à la recherche de talents comme vous.
                    </p>
                    <div className="flex justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        <Link to="/offres" className="btn btn-secondary">
                            Voir les offres
                        </Link>
                        {!user && (
                            <Link to="/register" className="btn btn-outline">
                                Inscription gratuite
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="container" style={{ padding: '4rem 2rem' }}>
                <h2 className="text-center" style={{ marginBottom: '3rem' }}>Comment ça marche ?</h2>
                <div className="features-grid">
                    <div className="card text-center">
                        <div className="feature-icon">🎓</div>
                        <h3>Pour les Étudiants</h3>
                        <p className="text-muted">
                            Créez votre profil, postulez aux offres en un clic et suivez vos candidatures en temps réel.
                        </p>
                    </div>
                    <div className="card text-center">
                        <div className="feature-icon">🏢</div>
                        <h3>Pour les Entreprises</h3>
                        <p className="text-muted">
                            Publiez vos offres, gérez les candidats et trouvez votre future pépite facilement.
                        </p>
                    </div>
                    <div className="card text-center">
                        <div className="feature-icon">🚀</div>
                        <h3>Simple & Rapide</h3>
                        <p className="text-muted">
                            Une plateforme centralisée et intuitive pour faciliter la communication et le recrutement.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Home;
