import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Bookmark, FileText, Download, Trash2, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Paper {
  id: number;
  title: string;
  subject: string;
  school: string;
  department: string;
  year: number;
  semester: number;
  examType: string;
  examYear: number;
  fileUrl: string;
  downloadCount: number;
}

const SavedPapers = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchSavedPapers();
  }, []);

  const fetchSavedPapers = async () => {
    try {
      const data = await api.get('/api/papers/saved');
      setPapers(data);
    } catch (error) {
      console.error('Error fetching saved papers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsave = async (id: number) => {
    try {
      await api.delete(`/api/papers/save/${id}`);
      setPapers(papers.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error unsaving paper:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">My Library</h1>
          <p className="text-white/40">Your collection of saved previous year papers.</p>
        </div>
        <div className="flex items-center gap-4 px-6 py-3 bg-white/[0.02] border border-white/5 rounded-2xl">
          <Bookmark className="w-5 h-5 text-emerald-500" />
          <span className="text-sm font-bold">{papers.length} Papers Saved</span>
        </div>
      </div>

      {papers.length === 0 ? (
        <div className="text-center py-32 bg-white/[0.01] border border-dashed border-white/10 rounded-3xl">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Bookmark className="w-8 h-8 text-white/20" />
          </div>
          <h3 className="text-xl font-bold mb-2">No saved papers yet</h3>
          <p className="text-white/40 mb-8 max-w-xs mx-auto">
            Browse the collection and save papers you want to access later.
          </p>
          <a 
            href="/papers" 
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 text-black rounded-xl font-bold hover:bg-emerald-400 transition-all"
          >
            Browse Papers
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {papers.map((paper, index) => (
            <motion.div
              key={paper.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group relative bg-[#111] border border-white/5 rounded-3xl p-6 hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-emerald-400" />
                </div>
                <button 
                  onClick={() => handleUnsave(paper.id)}
                  className="p-2 text-white/20 hover:text-red-400 transition-colors"
                  title="Remove from saved"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold leading-tight group-hover:text-emerald-400 transition-colors">
                    {paper.subject}
                  </h3>
                  <p className="text-xs text-white/40 uppercase tracking-widest font-bold mt-1">
                    {paper.examType} • {paper.examYear}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-white/5 rounded-md text-[10px] font-bold text-white/60 uppercase">
                    Sem {paper.semester}
                  </span>
                  <span className="px-2 py-1 bg-white/5 rounded-md text-[10px] font-bold text-white/60 uppercase">
                    {paper.department}
                  </span>
                </div>

                <div className="pt-4 flex items-center gap-3">
                  <a
                    href={paper.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-black rounded-xl text-sm font-bold hover:bg-emerald-400 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </a>
                  <a
                    href={paper.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-white/5 text-white/60 rounded-xl hover:bg-white/10 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPapers;
