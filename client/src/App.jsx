import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Components & Layouts
import Layout from './components/Layout';
import DashboardFeed from './components/dashboard/DashboardFeed';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import ForgotPassword from './pages/ForgotPassword';
import Library from './pages/Library';
import Symposium from './pages/Symposium';
import Inscribe from './pages/Inscribe';
import BookReader from './pages/BookReader';
import BookDetails from './pages/BookDetails';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-cream-50 dark:bg-ink-900 text-vermilion text-xl font-bold font-serif"><i className="ri-loader-4-line animate-spin mr-3"></i> Loading Archive...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default function App() {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/forgot-password" element={user ? <Navigate to="/dashboard" replace /> : <ForgotPassword />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Layout title={`Welcome back, ${user?.name?.split(' ')[0] || 'Scholar'}.`} subtitle="Your reading overview"><DashboardFeed /></Layout></ProtectedRoute>} />
        <Route path="/library" element={<ProtectedRoute><Layout title="The Grand Archive" subtitle="Your complete collection"><Library /></Layout></ProtectedRoute>} />
        <Route path="/symposium" element={<ProtectedRoute><Layout title="Symposium" subtitle="Community Discourse"><Symposium /></Layout></ProtectedRoute>} />
        <Route path="/inscribe" element={<ProtectedRoute><Layout title="Inscribe" subtitle="Upload to the Archive"><Inscribe /></Layout></ProtectedRoute>} />
        <Route path="/book/:id" element={<ProtectedRoute><Layout title="Tome Details" subtitle="Archive Entry"><BookDetails /></Layout></ProtectedRoute>} />
        <Route path="/read/:id" element={<ProtectedRoute><BookReader /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
