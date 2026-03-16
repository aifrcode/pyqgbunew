import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Bookmark, 
  Upload, 
  ExternalLink, 
  Bell, 
  Calendar,
  ArrowRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalPapers: 0, totalDownloads: 0 });
  const [savedCount, setSavedCount] = useState(0);
  const [recentPapers, setRecentPapers] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, savedRes, papersRes] = await Promise.allSettled([
          api.get('/api/stats'),
          api.get('/api/papers/saved'),
          api.get('/api/papers', { limit: '3' })
        ]);

        if (statsRes.status === 'fulfilled') setStats(statsRes.value);
        if (savedRes.status === 'fulfilled') setSavedCount(savedRes.value.length);
        if (papersRes.status === 'fulfilled') setRecentPapers(papersRes.value);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchDashboardData();
  }, []);

  const quickLinks = [
    { name: 'GBU ERP', url: 'https://gbu.ac.in/erp', color: 'bg-blue-500' },
    { name: 'Official Website', url: 'https://gbu.ac.in', color: 'bg-emerald-500' },
    { name: 'Exam Results', url: 'https://gbu.ac.in/results', color: 'bg-purple-500' },
    { name: 'Library Portal', url: 'https://gbu.ac.in/library', color: 'bg-orange-500' },
  ];

  const notices = [
    { title: 'End Semester Exam Schedule Released', date: 'Mar 15, 2026', tag: 'Exams' },
    { title: 'New PYQs added for School of ICT', date: 'Mar 12, 2026', tag: 'Updates' },
    { title: 'Holiday Notice: Holi Festival', date: 'Mar 10, 2026', tag: 'General' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Welcome Header */}
      <header className="mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Welcome back, <span className="text-emerald-500">{user?.displayName}</span>!
            </h1>
            <p className="text-white/40 font-medium">Here's what's happening in your student portal today.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-bold">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span>
            </div>
            <button className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors relative">
              <Bell className="w-5 h-5 text-white/60" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#0A0A0A]" />
            </button>
          </div>
        </motion.div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Saved Papers', value: savedCount, icon: Bookmark, color: 'text-blue-400' },
              { label: 'Total PYQs', value: stats.totalPapers, icon: BookOpen, color: 'text-emerald-400' },
              { label: 'Downloads', value: stats.totalDownloads, icon: TrendingUp, color: 'text-purple-400' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/[0.02] border border-white/5 p-6 rounded-[2rem] hover:bg-white/[0.04] transition-all"
              >
                <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-xs font-bold text-white/30 uppercase tracking-widest">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Recent Papers Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-500" />
                Recently Added Papers
              </h2>
              <Link to="/papers" className="text-sm font-bold text-emerald-500 hover:text-emerald-400 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentPapers.map((paper, i) => (
                <Link 
                  key={i}
                  to="/papers" 
                  className="group bg-white/[0.02] border border-white/5 p-5 rounded-2xl hover:border-emerald-500/30 transition-all flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                    <BookOpen className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold truncate group-hover:text-emerald-400 transition-colors">{paper.subject}</h3>
                    <p className="text-xs text-white/40">{paper.examType} • {paper.examYear}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Quick Links Grid */}
          <section>
            <h2 className="text-xl font-bold mb-6">University Quick Links</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {quickLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white/[0.02] border border-white/5 p-4 rounded-2xl hover:bg-white/[0.04] transition-all text-center"
                >
                  <div className={`w-10 h-10 ${link.color} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                    <ExternalLink className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-bold text-white/60 group-hover:text-white transition-colors">{link.name}</span>
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          {/* Notice Board */}
          <section className="bg-emerald-500/5 border border-emerald-500/10 rounded-[2.5rem] p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-500" />
              Notice Board
            </h2>
            <div className="space-y-6">
              {notices.map((notice, i) => (
                <div key={i} className="relative pl-6 border-l border-white/10 group cursor-pointer">
                  <div className="absolute left-[-5px] top-0 w-2 h-2 bg-emerald-500 rounded-full group-hover:scale-150 transition-transform" />
                  <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">{notice.tag}</div>
                  <h3 className="text-sm font-bold leading-tight mb-1 group-hover:text-emerald-400 transition-colors">{notice.title}</h3>
                  <p className="text-[10px] text-white/30">{notice.date}</p>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">
              View All Notices
            </button>
          </section>

          {/* Quick Action Card */}
          <section className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-[2.5rem] p-8 text-black">
            <Upload className="w-10 h-10 mb-6" />
            <h2 className="text-2xl font-bold mb-2">Contribute to GBU</h2>
            <p className="text-black/70 text-sm font-medium mb-6">
              Help your fellow students by uploading previous year question papers.
            </p>
            <Link 
              to="/papers?upload=true" 
              className="block w-full py-4 bg-black text-white rounded-2xl font-bold text-center hover:bg-black/80 transition-all active:scale-95"
            >
              Upload Now
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
