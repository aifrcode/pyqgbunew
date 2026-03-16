import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import Papers from './pages/Papers';
import SavedPapers from './pages/SavedPapers';
import Dashboard from './pages/Dashboard';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;

  return <>{children}</>;
};

const HomeOrDashboard = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  return user ? <Dashboard /> : <Home />;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30">
          <Navbar />
          <main className="pt-16 min-h-[calc(100vh-160px)]">
            <Routes>
              <Route path="/" element={<HomeOrDashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/papers" element={<Papers />} />
              <Route 
                path="/saved" 
                element={
                  <ProtectedRoute>
                    <SavedPapers />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>

          <footer className="border-t border-white/5 py-12 bg-[#050505]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 flex items-center justify-center">
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/en/3/3a/Gautam_Buddha_University_logo.png" 
                      alt="GBU Logo" 
                      className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://api.dicebear.com/7.x/initials/svg?seed=GBU&backgroundColor=059669';
                      }}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-lg">Gautam Buddha University</p>
                    <p className="text-sm text-white/40">Greater Noida, Uttar Pradesh</p>
                  </div>
                </div>

                <div className="text-center md:text-right space-y-2">
                  <p className="text-sm text-white/60">
                    &copy; {new Date().getFullYear()} GBU PYQ Hub. All rights reserved.
                  </p>
                  <div className="flex items-center justify-center md:justify-end gap-4 pt-2">
                    <a href="https://www.gbu.ac.in" target="_blank" rel="noopener noreferrer" className="text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-emerald-400 transition-colors">Main Website</a>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
