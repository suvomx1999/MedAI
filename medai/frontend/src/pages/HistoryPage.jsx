import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  ChevronRight, 
  FileText, 
  Plus, 
  Trash2, 
  Search,
  ArrowUpRight,
  Stethoscope,
  Pill,
  AlertTriangle
} from 'lucide-react';
import api from '../api/axios';
import Skeleton from '../components/Skeleton';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/history');
        setHistory(response.data);
      } catch (err) {
        setError('Failed to load diagnosis history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredHistory = history.filter(item => 
    item.disease.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.symptoms.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return (
    <div className="w-full max-w-[1200px] mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div className="space-y-4">
          <Skeleton className="h-12 w-64 rounded-2xl" />
          <Skeleton className="h-6 w-96 rounded-xl" />
        </div>
        <Skeleton className="h-14 w-40 rounded-2xl" />
      </div>
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-64 w-full rounded-[2.5rem]" />
        ))}
      </div>
    </div>
  );

  const handleViewDetails = (entry) => {
    localStorage.setItem('lastResult', JSON.stringify(entry));
    navigate('/results');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-[1400px] mx-auto pb-20"
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
              <Stethoscope className="text-white w-6 h-6" />
            </div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tight">Diagnosis History</h2>
          </div>
          <p className="text-slate-500 font-medium text-lg italic">Tracking your medical journey through AI-powered assessments.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-80 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search history..."
              className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 shadow-xl shadow-slate-200/40"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => navigate('/symptoms')}
            className="bg-slate-900 text-white px-8 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/20 whitespace-nowrap flex items-center gap-3 group"
          >
            New Assessment
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
          </button>
        </div>
      </div>
      
      {error && (
        <div className="bg-rose-50 text-rose-600 p-6 rounded-2xl mb-8 font-bold border border-rose-100 flex items-center gap-4 shadow-sm">
          <AlertTriangle className="w-5 h-5" /> {error}
        </div>
      )}
      
      <AnimatePresence mode="popLayout">
        {filteredHistory.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-24 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 text-center border border-slate-50"
          >
            <div className="bg-slate-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
              <FileText className="w-10 h-10 text-slate-200" />
            </div>
            <p className="text-slate-400 text-xl font-bold uppercase tracking-[0.3em] mb-10">No records available</p>
            <button 
              onClick={() => navigate('/symptoms')}
              className="bg-slate-900 text-white px-12 py-5 rounded-[1.5rem] font-black hover:bg-black transition-all shadow-2xl shadow-slate-200"
            >
              Start Your First Journey
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
            {filteredHistory.map((entry, idx) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={entry.id} 
                className="bg-white p-8 sm:p-12 rounded-[3.5rem] shadow-2xl shadow-slate-200/40 border border-slate-50 hover:shadow-[0_50px_100px_-20px_rgba(37,99,235,0.15)] hover:border-blue-100 transition-all group relative overflow-hidden cursor-pointer"
                onClick={() => handleViewDetails(entry)}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 opacity-50 group-hover:bg-blue-50 transition-colors"></div>
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-10 relative z-10">
                  <div className="flex items-center gap-8">
                    <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl shadow-inner ${
                      entry.severity === 'mild' ? 'bg-emerald-50 text-emerald-600 shadow-emerald-100' : 
                      entry.severity === 'moderate' ? 'bg-amber-50 text-amber-600 shadow-amber-100' : 
                      'bg-rose-50 text-rose-600 shadow-rose-100'
                    }`}>
                      {entry.severity === 'mild' ? '🌿' : entry.severity === 'moderate' ? '⚡' : '🔥'}
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight mb-2">{entry.disease}</h3>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-lg">
                          <Calendar className="w-3 h-3" />
                          {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-lg">
                          <Clock className="w-3 h-3" />
                          {new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1">AI Confidence</p>
                      <p className="text-2xl font-black text-slate-700">{(entry.confidence * 100).toFixed(0)}%</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="bg-slate-50 text-slate-400 p-5 rounded-[1.5rem] hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm">
                        <ArrowUpRight className="w-6 h-6" />
                      </button>
                      <button className="bg-slate-50 text-slate-400 p-5 rounded-[1.5rem] hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 relative z-10">
                  <div className="lg:col-span-3">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6 ml-1 flex items-center gap-2">
                      <ChevronRight className="w-3 h-3 text-blue-600" />
                      Reported Symptoms
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {entry.symptoms.map((s, i) => (
                        <span key={i} className="bg-white text-slate-600 px-5 py-3 rounded-2xl text-xs font-black border border-slate-100 shadow-sm capitalize group-hover:border-blue-100 transition-all">
                          {s.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  {entry.dosage && entry.dosage.length > 0 && (
                    <div className="lg:col-span-2 bg-slate-50/80 backdrop-blur-sm p-8 rounded-[2.5rem] border border-slate-100/50 shadow-inner">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                        <Pill className="w-3 h-3" />
                        Medication Guide
                      </p>
                      <div className="space-y-5">
                        {entry.dosage.map((d, i) => (
                          <div key={i} className="flex items-center justify-between group/pill">
                            <div className="flex items-center gap-5">
                              <div className="bg-white p-3 rounded-xl shadow-sm group-hover/pill:bg-blue-600 group-hover/pill:text-white transition-all">
                                <Pill className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-800">{d.drug}</p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{d.dose} • {d.frequency}</p>
                              </div>
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${
                              d.type === 'Rx' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
                            }`}>{d.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HistoryPage;
