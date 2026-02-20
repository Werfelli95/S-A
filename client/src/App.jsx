import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StudentApplications from './pages/StudentApplications';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import OfferList from './pages/OfferList';
import CompanyDashboard from './pages/CompanyDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CompanyProfile from './pages/CompanyProfile';
import StudentProfile from './pages/StudentProfile';
import SubscriptionPlans from './pages/SubscriptionPlans';
import PaymentPage from './pages/PaymentPage';
import PaymentSuccess from './pages/PaymentSuccess';
import AdminDashboard from './pages/AdminDashboard';
import AdminUserDetail from './pages/AdminUserDetail';
import './App.css'

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="app">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/offres" element={<OfferList />} />
                        <Route path="/mon-espace" element={<CompanyDashboard />} />
                        <Route path="/mes-candidatures" element={<StudentApplications />} />
                        <Route path="/student/dashboard" element={<StudentDashboard />} />
                        <Route path="/company/:id" element={<CompanyProfile />} />
                        <Route path="/student/:id" element={<StudentProfile />} />
                        <Route path="/subscription/plans" element={<SubscriptionPlans />} />
                        <Route path="/payment" element={<PaymentPage />} />
                        <Route path="/payment/success" element={<PaymentSuccess />} />
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/admin/user/:id" element={<AdminUserDetail />} />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    )
}

export default App
