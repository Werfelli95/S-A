import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const PaymentPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const planType = location.state?.planType || user?.role;

    const [paymentMethod, setPaymentMethod] = useState('card');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const pricing = {
        student_trial: 0,
        student_3_months: 50,
        student_1_year: 120
    };

    const amount = pricing[planType] || 0;
    const isTrial = planType === 'student_trial';

    const [cardDetails, setCardDetails] = useState({
        number: '',
        expiry: '',
        cvv: '',
        name: ''
    });

    const [edinarDetails, setEdinarDetails] = useState({
        number: '',
        code: ''
    });

    const handlePayment = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validation
        if (!isTrial) {
            if (paymentMethod === 'card') {
                if (cardDetails.number.length < 16 || isNaN(cardDetails.number)) {
                    setError('Numéro de carte invalide (16 chiffres requis)');
                    setLoading(false);
                    return;
                }
                if (!cardDetails.expiry.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/)) {
                    setError('Date d\'expiration invalide (MM/YY)');
                    setLoading(false);
                    return;
                }
                if (cardDetails.cvv.length < 3 || isNaN(cardDetails.cvv)) {
                    setError('CVV invalide (3 chiffres)');
                    setLoading(false);
                    return;
                }
                if (!cardDetails.name.trim()) {
                    setError('Nom du titulaire requis');
                    setLoading(false);
                    return;
                }
            } else if (paymentMethod === 'edinar') {
                if (edinarDetails.number.length < 10 || isNaN(edinarDetails.number)) {
                    setError('Numéro de carte e-dinar invalide');
                    setLoading(false);
                    return;
                }
                if (edinarDetails.code.length < 4 || isNaN(edinarDetails.code)) {
                    setError('Code confidentiel invalide (4 chiffres)');
                    setLoading(false);
                    return;
                }
            }
        }

        try {
            if (isTrial) {
                // For students, create trial subscription directly
                await axios.post('/payment/subscribe', { plan_type: planType });
                navigate('/payment/success', { state: { isTrial: true } });
            } else {
                // For companies, initiate payment
                const res = await axios.post('/payment/initiate', {
                    payment_method: paymentMethod,
                    plan_type: planType
                });

                // Simulate payment completion (in real app, redirect to gateway)
                setTimeout(async () => {
                    await axios.post('/payment/callback', {
                        payment_id: res.data.payment.id,
                        transaction_id: `TXN${Date.now()}`,
                        status: 'completed'
                    });
                    navigate('/payment/success', { state: { isTrial: false, amount } });
                }, 1500);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors du paiement');
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <div style={{
                minHeight: 'calc(100vh - 4rem)',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)',
                padding: '4rem 0'
            }}>
                <div className="container" style={{ maxWidth: '600px' }}>
                    <div className="card" style={{ padding: '2.5rem' }}>
                        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1.5rem',
                                fontSize: '2.5rem'
                            }}>
                                💳
                            </div>
                            <h2 style={{ marginBottom: '0.5rem' }}>
                                {isTrial ? 'Activer votre essai gratuit' : 'Finaliser le paiement'}
                            </h2>
                            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                                Plan {planType === 'student_3_months' ? 'Étudiant - 3 Mois' : planType === 'student_1_year' ? 'Étudiant - 1 An' : 'Essai Gratuit'}
                            </p>
                        </div>

                        {/* Amount Display */}
                        <div style={{
                            background: 'var(--bg-color)',
                            padding: '1.5rem',
                            borderRadius: 'var(--border-radius)',
                            marginBottom: '2rem',
                            textAlign: 'center'
                        }}>
                            <p style={{ color: 'var(--text-muted)', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                                Montant à payer
                            </p>
                            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                                {isTrial ? '0' : amount} <span style={{ fontSize: '1.5rem' }}>TND</span>
                            </div>
                            {isTrial && (
                                <p style={{ color: 'var(--success)', margin: '0.5rem 0 0 0', fontWeight: '600' }}>
                                    ✨ Premier mois gratuit !
                                </p>
                            )}
                        </div>

                        {error && (
                            <div style={{
                                padding: '1rem',
                                background: '#fee2e2',
                                color: '#991b1b',
                                borderRadius: 'var(--border-radius)',
                                marginBottom: '1.5rem',
                                fontSize: '0.875rem'
                            }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handlePayment}>
                            {!isTrial && (
                                <>
                                    <div className="input-group">
                                        <label style={{ fontWeight: '600', marginBottom: '1rem', display: 'block' }}>
                                            Mode de paiement
                                        </label>
                                        <div style={{ display: 'grid', gap: '1rem' }}>
                                            <label style={{
                                                padding: '1.25rem',
                                                border: `2px solid ${paymentMethod === 'card' ? 'var(--primary)' : 'var(--border-color)'}`,
                                                borderRadius: 'var(--border-radius)',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '1rem',
                                                transition: 'all 0.2s ease'
                                            }}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="card"
                                                    checked={paymentMethod === 'card'}
                                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                                    style={{ width: '20px', height: '20px' }}
                                                />
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                                                        💳 Carte bancaire
                                                    </div>
                                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                        Visa, Mastercard
                                                    </div>
                                                </div>
                                            </label>

                                            <label style={{
                                                padding: '1.25rem',
                                                border: `2px solid ${paymentMethod === 'edinar' ? 'var(--primary)' : 'var(--border-color)'}`,
                                                borderRadius: 'var(--border-radius)',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '1rem',
                                                transition: 'all 0.2s ease'
                                            }}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="edinar"
                                                    checked={paymentMethod === 'edinar'}
                                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                                    style={{ width: '20px', height: '20px' }}
                                                />
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                                                        📮 e-dinar Poste Tunisienne
                                                    </div>
                                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                                        Paiement sécurisé
                                                    </div>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Detailed Forms */}
                                    <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
                                        {paymentMethod === 'card' && (
                                            <div className="fade-in">
                                                <div className="input-group">
                                                    <label>Numéro de carte</label>
                                                    <input
                                                        type="text"
                                                        placeholder="0000 0000 0000 0000"
                                                        maxLength="16"
                                                        value={cardDetails.number}
                                                        onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value.replace(/\D/g, '') })}
                                                        required
                                                    />
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                    <div className="input-group">
                                                        <label>Date d'expiration</label>
                                                        <input
                                                            type="text"
                                                            placeholder="MM/YY"
                                                            maxLength="5"
                                                            value={cardDetails.expiry}
                                                            onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="input-group">
                                                        <label>CVV</label>
                                                        <input
                                                            type="text"
                                                            placeholder="123"
                                                            maxLength="3"
                                                            value={cardDetails.cvv}
                                                            onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="input-group">
                                                    <label>Nom du titulaire</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Nom Prénom"
                                                        value={cardDetails.name}
                                                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {paymentMethod === 'edinar' && (
                                            <div className="fade-in">
                                                <div className="input-group">
                                                    <label>Numéro de carte e-dinar</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Numéro de carte"
                                                        maxLength="16"
                                                        value={edinarDetails.number}
                                                        onChange={(e) => setEdinarDetails({ ...edinarDetails, number: e.target.value.replace(/\D/g, '') })}
                                                        required
                                                    />
                                                </div>
                                                <div className="input-group">
                                                    <label>Code confidentiel</label>
                                                    <input
                                                        type="password"
                                                        placeholder="****"
                                                        maxLength="4"
                                                        value={edinarDetails.code}
                                                        onChange={(e) => setEdinarDetails({ ...edinarDetails, code: e.target.value.replace(/\D/g, '') })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{
                                        marginTop: '1.5rem',
                                        padding: '1rem',
                                        background: '#eff6ff',
                                        borderRadius: 'var(--border-radius)',
                                        fontSize: '0.875rem',
                                        color: '#1e40af'
                                    }}>
                                        🔒 Paiement 100% sécurisé. Vos informations sont protégées.
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary"
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    fontSize: '1.1rem',
                                    fontWeight: '600',
                                    marginTop: '2rem',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Traitement...' : isTrial ? 'Activer l\'essai gratuit' : `Payer ${amount} TND`}
                            </button>

                            <p style={{
                                textAlign: 'center',
                                marginTop: '1rem',
                                fontSize: '0.875rem',
                                color: 'var(--text-muted)'
                            }}>
                                En continuant, vous acceptez nos conditions d'utilisation
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PaymentPage;
