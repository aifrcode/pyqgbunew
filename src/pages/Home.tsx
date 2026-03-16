import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, ArrowRight, BookOpen, Download, Users, Star, User, GraduationCap, Book } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { SCHOOLS } from '../constants';

const Home = () => {
  const { user, login } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ totalPapers: 0, totalDownloads: 0 });
  const [welcomeData, setWelcomeData] = useState({ name: '', school: SCHOOLS[0], course: '' });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/stats').then(setStats).catch(console.error);
  }, []);

  const handleWelcomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (welcomeData.name && welcomeData.school && welcomeData.course) {
      // Mock login as guest
      login('guest-token', {
        id: Date.now(),
        email: 'guest@soe.hub',
        displayName: welcomeData.name,
        role: 'student',
        school: welcomeData.school,
        course: welcomeData.course
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/papers?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-emerald-500/10 blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-widest uppercase"
          >
            <Star className="w-3 h-3 fill-emerald-400" />
            Centralized PYQ Hub for GBU
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]"
          >
            Master your exams with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Previous Year Papers.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed"
          >
            Access a curated collection of question papers from Gautam Buddha University. 
            Built by students, for students. Search, download, and excel.
          </motion.p>

          {!user ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="max-w-xl mx-auto bg-white/[0.02] border border-white/10 rounded-[32px] p-8 backdrop-blur-sm relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-[32px] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000" />
              <div className="relative space-y-6">
                <div className="text-left">
                  <h2 className="text-2xl font-bold">Welcome to SOE Hub</h2>
                  <p className="text-white/40 text-sm">Tell us who you are to get started</p>
                </div>

                <form onSubmit={handleWelcomeSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-left">
                      <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Your Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <input 
                          required
                          value={welcomeData.name}
                          onChange={(e) => setWelcomeData({ ...welcomeData, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all" 
                          placeholder="Full Name" 
                        />
                      </div>
                    </div>

                    <div className="space-y-2 text-left">
                      <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">School</label>
                      <div className="relative">
                        <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <select 
                          required
                          value={welcomeData.school}
                          onChange={(e) => setWelcomeData({ ...welcomeData, school: e.target.value as any })}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all appearance-none"
                        >
                          {SCHOOLS.map(s => <option key={s} value={s} className="bg-[#111]">{s}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-left">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-1">Course / Department</label>
                    <div className="relative">
                      <Book className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input 
                        required
                        value={welcomeData.course}
                        onChange={(e) => setWelcomeData({ ...welcomeData, course: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all" 
                        placeholder="e.g. B.Tech CSE" 
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
                  >
                    Enter Hub
                  </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              onSubmit={handleSearch}
              className="relative max-w-2xl mx-auto"
            >
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                <div className="relative flex items-center bg-[#111] border border-white/10 rounded-2xl p-2">
                  <Search className="w-6 h-6 text-white/30 ml-4" />
                  <input
                    type="text"
                    placeholder="Search by subject, code, or keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-white px-4 py-3 text-lg placeholder:text-white/20"
                  />
                  <button 
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2"
                  >
                    Search
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.form>
          )}

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-3 gap-8 pt-12 max-w-3xl mx-auto"
          >
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{stats.totalPapers}+</p>
              <p className="text-sm text-white/40 uppercase tracking-widest font-semibold">Papers Available</p>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{stats.totalDownloads}+</p>
              <p className="text-sm text-white/40 uppercase tracking-widest font-semibold">Total Downloads</p>
            </div>
            <div className="space-y-1 hidden md:block">
              <p className="text-3xl font-bold text-white">8</p>
              <p className="text-sm text-white/40 uppercase tracking-widest font-semibold">Schools Covered</p>
            </div>
          </motion.div>
        </div>

        {/* Quick Links */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'School of ICT', icon: BookOpen, color: 'emerald' },
            { title: 'Engineering', icon: Users, color: 'cyan' },
            { title: 'Management', icon: Star, color: 'violet' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="group p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all cursor-pointer"
              onClick={() => navigate(`/papers?school=${item.title.split(' ').pop()}`)}
            >
              <div className={`w-12 h-12 rounded-2xl bg-${item.color}-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <item.icon className={`w-6 h-6 text-${item.color}-400`} />
              </div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">
                Access all previous year papers for {item.title} departments and courses.
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
