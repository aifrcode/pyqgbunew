import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Upload, LogOut, User, ShieldCheck, Bookmark, LayoutDashboard } from 'lucide-react';
import { motion } from 'motion/react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <img 
                src="https://upload.wikimedia.org/wikipedia/en/3/3a/Gautam_Buddha_University_logo.png" 
                alt="GBU Logo" 
                className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://api.dicebear.com/7.x/initials/svg?seed=GBU&backgroundColor=059669';
                }}
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight leading-none">GBU<span className="text-emerald-500">PYQ</span></span>
              <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">Student Hub</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {user && (
              <Link to="/" className="text-sm font-medium text-white/70 hover:text-white transition-colors flex items-center gap-1.5">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}
            <Link to="/papers" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Browse Papers</Link>
            {user && (
              <Link to="/saved" className="text-sm font-medium text-white/70 hover:text-white transition-colors flex items-center gap-1.5">
                <Bookmark className="w-4 h-4" />
                Saved
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-sm font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link 
                  to="/papers?upload=true" 
                  className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white text-black rounded-full text-sm font-semibold hover:bg-emerald-400 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Upload
                </Link>
                <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-medium text-white">{user.displayName}</p>
                    <p className="text-[10px] text-white/50 uppercase tracking-wider">{user.role}</p>
                  </div>
                  <button 
                    onClick={() => { logout(); navigate('/'); }}
                    className="p-2 text-white/50 hover:text-white transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-white/20 uppercase tracking-widest">Welcome to SOE Hub</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
