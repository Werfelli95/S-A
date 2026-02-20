import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const StudentApplications = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);

    useEffect(() => {
        if (!user || user.role !== 'student') {
            navigate('/');
            return;
        }
        fetchApplications();
    }, [user]);

    const fetchApplications = async () => {
        try {
            const res = await axios.get('/applications/my-applications');
            setApplications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'orange';
            case 'accepted': return 'green';
            case 'rejected': return 'red';
            default: return 'gray';
        }
    };

    return (
        <>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                <h1>Mes Candidatures</h1>
                <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
                    {applications.map(app => (
                        <div key={app.id} className="card">
                            <h3>{app.offer_title}</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Entreprise: {app.company_name}</p>
                            <p>Date: {new Date(app.created_at).toLocaleDateString()}</p>
                            <p>
                                Statut: <span style={{ fontWeight: 'bold', color: getStatusColor(app.status) }}>
                                    {app.status === 'pending' ? 'En attente' : app.status === 'accepted' ? 'Acceptée' : 'Refusée'}
                                </span>
                            </p>
                        </div>
                    ))}
                    {applications.length === 0 && <p>Aucune candidature envoyée.</p>}
                </div>
            </div>
        </>
    );
};

export default StudentApplications;
