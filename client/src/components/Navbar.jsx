import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Notifications from './Notifications';
import './Navbar.css'; // We can add specific styles here or use global

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMenuOpen(false);
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" className="logo" onClick={closeMenu}>
                    Stage<span className="logo-highlight">&</span>Alternance
                </Link>

                {/* Mobile Menu Button */}
                <button className="mobile-menu-btn" onClick={toggleMenu} aria-label="Toggle menu">
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* Desktop & Mobile Links */}
                <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
                    <Link to="/" onClick={closeMenu}>Accueil</Link>
                    <Link to="/offres" onClick={closeMenu}>Offres</Link>
                    {user ? (
                        <>
                            {user.role === 'company' && <Link to="/mon-espace" onClick={closeMenu}>Mon Espace</Link>}
                            {user.role === 'student' && <Link to="/mes-candidatures" onClick={closeMenu}>Mes Candidatures</Link>}
                            {user.role === 'admin' && <Link to="/admin/dashboard" onClick={closeMenu}>Admin Dashboard</Link>}
                            <Notifications />
                            <div className="user-menu">
                                <Link
                                    to={user.role === 'company' ? '/mon-espace?tab=profile' : user.role === 'admin' ? '/admin/dashboard' : `/student/${user.id}`}
                                    className="user-name-link"
                                    onClick={closeMenu}
                                    style={{ fontWeight: '600', marginRight: '1rem', color: 'var(--text-main)' }}
                                >
                                    {user.name}
                                </Link>
                                <button onClick={handleLogout} className="btn btn-sm btn-secondary">Déconnexion</button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-2 mobile-auth-btns">
                            <Link to="/login" className="btn btn-sm btn-secondary" onClick={closeMenu}>Connexion</Link>
                            <Link to="/register" className="btn btn-sm btn-primary" onClick={closeMenu}>Inscription</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
