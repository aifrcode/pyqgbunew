import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Check, X, FileText, ExternalLink, ShieldCheck, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AdminDashboard = () => {
  const [pendingPapers, setPendingPapers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/api/admin/pending');
      setPendingPapers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    try {
      await api.post(`/api/admin/${action}/${id}`, {});
      setPendingPapers(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-white/40">Moderate uploaded question papers</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            Pending Approvals
          </h2>
          <span className="px-3 py-1 rounded-full bg-white/5 text-xs font-bold text-white/60">
            {pendingPapers.length} items
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-white/5 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : pendingPapers.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            <AnimatePresence>
              {pendingPapers.map((paper) => (
                <motion.div
                  key={paper.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all gap-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 text-white/40">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{paper.subject}</h3>
                      <p className="text-sm text-white/40">
                        {paper.school} • {paper.department} • {paper.examType} ({paper.examYear})
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                          By {paper.uploadedByName}
                        </span>
                        <a 
                          href={paper.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white flex items-center gap-1"
                        >
                          View PDF <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                      onClick={() => handleAction(paper.id, 'reject')}
                      className="flex-1 md:flex-none px-6 py-3 rounded-2xl bg-red-500/10 text-red-500 font-bold hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <X className="w-5 h-5" />
                      Reject
                    </button>
                    <button 
                      onClick={() => handleAction(paper.id, 'approve')}
                      className="flex-1 md:flex-none px-6 py-3 rounded-2xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition-all flex items-center justify-center gap-2"
                    >
                      <Check className="w-5 h-5" />
                      Approve
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
            <ShieldCheck className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">All clear!</h3>
            <p className="text-white/40">There are no pending papers to review at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
