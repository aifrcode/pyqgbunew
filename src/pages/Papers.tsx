import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { SCHOOLS, DEPARTMENTS, EXAM_TYPES, YEARS, SEMESTERS } from '../constants';
import { Search, Filter, Download, FileText, Plus, X, AlertCircle, Bookmark, BookmarkCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const Papers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [papers, setPapers] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(searchParams.get('upload') === 'true');
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    school: searchParams.get('school') || '',
    department: searchParams.get('department') || '',
    year: searchParams.get('year') || '',
    semester: searchParams.get('semester') || '',
    search: searchParams.get('search') || ''
  });

  useEffect(() => {
    fetchPapers();
    if (user) fetchSavedIds();
  }, [searchParams, user]);

  const fetchPapers = async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      searchParams.forEach((value, key) => { params[key] = value; });
      const data = await api.get('/api/papers', params);
      setPapers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSavedIds = async () => {
    try {
      const data = await api.get('/api/papers/saved');
      setSavedIds(new Set(data.map((p: any) => p.id)));
    } catch (error) {
      console.error(error);
    }
  };

  const toggleSave = async (paperId: number) => {
    if (!user) {
      setShowUpload(true); // Show login prompt
      return;
    }

    try {
      if (savedIds.has(paperId)) {
        await api.delete(`/api/papers/save/${paperId}`);
        setSavedIds(prev => {
          const next = new Set(prev);
          next.delete(paperId);
          return next;
        });
      } else {
        await api.post(`/api/papers/save/${paperId}`, {});
        setSavedIds(prev => new Set(prev).add(paperId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    const newParams = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) newParams.set(k, v as string);
    });
    setSearchParams(newParams);
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploadError('');
    setIsUploading(true);

    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/api/papers/upload', formData, true);
      setShowUpload(false);
      fetchPapers();
    } catch (error: any) {
      setUploadError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4 text-emerald-500" />
              Filters
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">School</label>
                <select 
                  value={filters.school}
                  onChange={(e) => handleFilterChange('school', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Schools</option>
                  {SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Year</label>
                <select 
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Years</option>
                  {YEARS.map(y => <option key={y} value={y}>{y} Year</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Semester</label>
                <select 
                  value={filters.semester}
                  onChange={(e) => handleFilterChange('semester', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Semesters</option>
                  {SEMESTERS.map(s => <option key={s} value={s}>Sem {s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setShowUpload(true)}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Upload Paper
          </button>
        </aside>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">
              {filters.search ? `Results for "${filters.search}"` : 'Browse Papers'}
            </h1>
            <p className="text-white/40 text-sm font-medium">{papers.length} papers found</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-48 bg-white/5 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : papers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {papers.map((paper) => (
                <motion.div
                  key={paper.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => toggleSave(paper.id)}
                        className={`p-2 rounded-xl transition-all ${
                          savedIds.has(paper.id) 
                            ? 'bg-emerald-500 text-black' 
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {savedIds.has(paper.id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                      <span className="px-2 py-1 rounded-lg bg-white/5 text-[10px] font-bold uppercase tracking-widest text-white/40 flex items-center">
                        {paper.examType}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-lg mb-1 line-clamp-1">{paper.subject}</h3>
                  <p className="text-white/40 text-xs mb-4">{paper.school} • {paper.examYear}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="text-[10px] text-white/30">
                      <p>By {paper.uploadedByName}</p>
                    </div>
                    <a 
                      href={paper.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-white/5 hover:bg-emerald-500 hover:text-black transition-all"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/[0.02] rounded-3xl border border-dashed border-white/10">
              <FileText className="w-12 h-12 text-white/10 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No papers found</h3>
              <p className="text-white/40">Try adjusting your filters or search query.</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUpload(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#111] border border-white/10 rounded-[32px] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">Upload Question Paper</h2>
                <button onClick={() => setShowUpload(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {!user ? (
                <div className="text-center py-12 space-y-6">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                    <AlertCircle className="w-8 h-8 text-white/20" />
                  </div>
                  <p className="text-white/60">You must be logged in to upload papers.</p>
                  <button 
                    onClick={() => { setShowUpload(false); window.location.href = '/login'; }}
                    className="px-8 py-3 bg-white text-black rounded-2xl font-bold"
                  >
                    Login Now
                  </button>
                </div>
              ) : (
                <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Subject Name</label>
                    <input name="subject" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500" placeholder="e.g. Data Structures" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">School</label>
                    <select name="school" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500">
                      {SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Department</label>
                    <input name="department" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500" placeholder="e.g. Computer Science" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Year</label>
                    <select name="year" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500">
                      {YEARS.map(y => <option key={y} value={y}>{y} Year</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Semester</label>
                    <select name="semester" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500">
                      {SEMESTERS.map(s => <option key={s} value={s}>Sem {s}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Exam Type</label>
                    <select name="examType" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500">
                      {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Exam Year</label>
                    <input name="examYear" type="number" required defaultValue={new Date().getFullYear()} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-emerald-500" />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest">PDF File</label>
                    <input name="file" type="file" accept=".pdf" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20" />
                  </div>

                  <input type="hidden" name="title" value="Question Paper" />

                  {uploadError && (
                    <div className="md:col-span-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      {uploadError}
                    </div>
                  )}

                  <div className="md:col-span-2 pt-4">
                    <button 
                      disabled={isUploading}
                      className="w-full py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isUploading ? 'Uploading...' : 'Submit for Review'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Papers;
