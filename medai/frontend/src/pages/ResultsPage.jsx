import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { 
  AlertTriangle, 
  MapPin, 
  ShieldCheck, 
  Pill, 
  Info, 
  Activity, 
  ArrowRight,
  Download,
  Share2,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  Zap,
  Fingerprint,
  ShieldAlert,
  Navigation,
  Star,
  ExternalLink,
  Loader2
} from 'lucide-react';

const ResultsPage = () => {
  const [result, setResult] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('lastResult');
    if (saved) {
      setResult(JSON.parse(saved));
    } else {
      navigate('/symptoms');
    }
  }, [navigate]);

  const fetchNearbyFacilities = async (lat, lng) => {
    setGeoLoading(true);
    setLocationError(null);
    try {
      const res = await api.get(`/geo/nearby?lat=${lat}&lng=${lng}&facility_type=hospital`);
      setFacilities(res.data);
    } catch (err) {
      console.error('Failed to fetch facilities', err);
      setLocationError('Could not retrieve nearby facilities.');
    } finally {
      setGeoLoading(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchNearbyFacilities(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setGeoLoading(false);
        setLocationError('Permission denied or location unavailable.');
      }
    );
  };

  if (!result) return null;

  const isLowConfidence = result.confidence < 0.6;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const pulseVariants = {
    initial: { scale: 1, opacity: 0.5 },
    animate: { 
      scale: [1, 1.2, 1], 
      opacity: [0.5, 0.8, 0.5],
      transition: { duration: 2, repeat: Infinity }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    // Mock save functionality
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MedAI_Report_${result.primary_disease.replace(/ /g, '_')}.json`;
    link.click();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `MedAI Diagnosis: ${result.primary_disease}`,
        text: `I've been diagnosed with ${result.primary_disease} using MedAI. Confidence: ${(result.confidence * 100).toFixed(0)}%`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert('Sharing is not supported on this browser. You can copy the URL.');
    }
  };

  return (
    <motion.div 
      className="w-full max-w-[1400px] mx-auto pb-20 print:p-0"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex flex-col lg:flex-row gap-10">
        {/* Main Result Column */}
        <div className="flex-1 space-y-10">
          
          <AnimatePresence>
            {isLowConfidence && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-rose-50 border border-rose-100 p-8 rounded-[3rem] flex items-start gap-6 shadow-2xl shadow-rose-100/20 overflow-hidden relative print:hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200/20 rounded-full blur-2xl -mr-16 -mt-16"></div>
                <div className="bg-rose-500 p-4 rounded-2xl shadow-lg shadow-rose-200">
                  <AlertTriangle className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="font-black text-rose-900 uppercase tracking-[0.25em] text-[10px] mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
                    Clinical Advisory
                  </p>
                  <p className="font-black text-rose-800 mb-2 text-xl tracking-tight">Low Confidence Analysis</p>
                  <p className="text-sm text-rose-700/80 leading-relaxed font-bold max-w-2xl">
                    Our AI models indicate a confidence level below 60%. This may be due to complex symptom overlaps or limited historical data for this specific combination. Please consult a physician for a comprehensive clinical evaluation.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary Result Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-white p-10 sm:p-16 rounded-[4rem] shadow-2xl shadow-slate-200/60 border border-slate-50 relative overflow-hidden group print:shadow-none print:border-none"
          >
            <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-blue-50 rounded-full opacity-40 blur-[100px] group-hover:scale-110 transition-transform duration-1000 print:hidden"></div>
            <div className="absolute -bottom-32 -left-32 w-[300px] h-[300px] bg-indigo-50 rounded-full opacity-30 blur-[80px] print:hidden"></div>
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-10 mb-16">
                <div className="flex-1">
                  <div className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-8 border shadow-sm ${
                    result.severity === 'mild' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                    result.severity === 'moderate' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                    'bg-rose-50 text-rose-600 border-rose-100'
                  }`}>
                    <Activity className="w-3.5 h-3.5" />
                    {result.severity} Priority Case
                  </div>
                  <h2 className="text-6xl sm:text-8xl font-black text-slate-900 leading-[1] tracking-tighter mb-8">
                    {result.primary_disease}
                  </h2>
                  <div className="flex flex-wrap gap-4 print:hidden">
                    <button 
                      onClick={handleSave}
                      className="flex items-center gap-3 px-6 py-3 bg-slate-900 text-white hover:bg-black rounded-2xl text-xs font-black transition-all shadow-xl shadow-slate-200 group/btn"
                    >
                      <Download className="w-4 h-4 group-hover/btn:-translate-y-1 transition-transform" /> Save Report
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex items-center gap-3 px-6 py-3 bg-white hover:bg-slate-50 text-slate-600 rounded-2xl text-xs font-black transition-all border border-slate-100 shadow-sm"
                    >
                      <Share2 className="w-4 h-4" /> Share Results
                    </button>
                    <button 
                      onClick={handlePrint}
                      className="flex items-center gap-3 px-6 py-3 bg-white hover:bg-slate-50 text-slate-600 rounded-2xl text-xs font-black transition-all border border-slate-100 shadow-sm"
                    >
                      <Printer className="w-4 h-4" /> Print
                    </button>
                  </div>
                </div>
                
                <div className="bg-slate-900 text-white p-10 rounded-[3rem] text-center min-w-[220px] shadow-2xl shadow-slate-900/30 relative group/conf overflow-hidden">
                  <motion.div 
                    variants={pulseVariants}
                    initial="initial"
                    animate="animate"
                    className="absolute inset-0 bg-blue-500 rounded-[3rem]"
                  ></motion.div>
                  <div className="absolute inset-0 bg-slate-900 rounded-[3rem] m-1"></div>
                  
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 mb-3">AI Accuracy</p>
                    <p className="text-6xl font-black mb-2 tracking-tighter">{(result.confidence * 100).toFixed(0)}<span className="text-2xl opacity-40">%</span></p>
                    <div className="w-full bg-white/5 h-2 rounded-full mt-6 overflow-hidden border border-white/5">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-blue-600 to-blue-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${result.confidence * 100}%` }}
                        transition={{ duration: 2, ease: "circOut" }}
                      />
                    </div>
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mt-4">Verified Prediction</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 mb-16 relative group/desc">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover/desc:opacity-10 transition-opacity">
                  <FileText className="w-24 h-24" />
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Clinical Definition</span>
                </div>
                <p className="text-3xl text-slate-700 leading-snug font-bold italic tracking-tight">
                  "{result.description}"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                    <span className="w-8 h-[1px] bg-slate-200"></span>
                    Immediate Protocols
                  </h3>
                  <div className="space-y-6">
                    {result.precautions.map((p, i) => (
                      <motion.div 
                        key={i} 
                        whileHover={{ x: 12, backgroundColor: '#f8fafc' }}
                        className="flex items-center gap-6 p-6 rounded-[2rem] border border-slate-100 shadow-sm transition-all cursor-default bg-white group/step"
                      >
                        <span className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-lg font-black shadow-inner group-hover/step:bg-blue-600 group-hover/step:text-white transition-all">{i+1}</span>
                        <p className="text-lg font-black text-slate-700">{p}</p>
                        <CheckCircle2 className="ml-auto w-5 h-5 text-emerald-500 opacity-0 group-hover/step:opacity-100 transition-opacity" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="space-y-10">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
                    <span className="w-8 h-[1px] bg-slate-200"></span>
                    Navigation
                  </h3>
                  <div className="grid gap-6">
                    <button 
                      onClick={() => navigate('/hospitals')}
                      className="w-full bg-blue-600 text-white p-8 rounded-[3rem] font-black text-2xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 flex items-center justify-between group overflow-hidden relative"
                    >
                      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                      <div className="flex items-center gap-5 relative z-10">
                        <div className="bg-white/20 p-3 rounded-2xl">
                          <MapPin className="w-7 h-7" />
                        </div>
                        Find Facilities
                      </div>
                      <ArrowRight className="group-hover:translate-x-3 transition-transform relative z-10 w-8 h-8" />
                    </button>
                    <button 
                      onClick={() => navigate('/insurance')}
                      className="w-full bg-white border-2 border-slate-100 text-slate-900 p-8 rounded-[3rem] font-black text-2xl hover:border-blue-200 hover:bg-blue-50/20 transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-5">
                        <div className="bg-slate-50 p-3 rounded-2xl text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                          <ShieldCheck className="w-7 h-7" />
                        </div>
                        Insurance Plans
                      </div>
                      <ArrowRight className="group-hover:translate-x-3 transition-transform text-slate-300 group-hover:text-blue-600 w-8 h-8" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Dosage Section */}
          <AnimatePresence>
            {result.dosage && result.dosage.length > 0 && (
              <motion.div 
                variants={itemVariants}
                className="bg-slate-900 p-12 sm:p-20 rounded-[4.5rem] text-white shadow-[0_50px_100px_-20px_rgba(15,23,42,0.4)] relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/10 rounded-full blur-[100px]"></div>
                
                <div className="flex flex-col sm:flex-row justify-between items-center mb-16 relative z-10 gap-8">
                  <h3 className="text-4xl font-black flex items-center gap-6">
                    <div className="bg-blue-600 w-16 h-16 flex items-center justify-center rounded-[2rem] shadow-2xl shadow-blue-600/40">
                      <Pill className="w-8 h-8" />
                    </div>
                    Medication Guide
                  </h3>
                  <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Update frequency: Daily</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                  {result.dosage.map((d, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.08)' }}
                      className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-md transition-all group/card relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-6 opacity-0 group-hover/card:opacity-10 transition-opacity">
                        <Pill className="w-20 h-20 rotate-45" />
                      </div>
                      <div className="flex justify-between items-start mb-8 relative z-10">
                        <div>
                          <p className="text-3xl font-black text-white group-hover/card:text-blue-400 transition-colors tracking-tight">{d.drug}</p>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">{d.notes}</p>
                        </div>
                        <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl ${
                          d.type === 'Rx' ? 'bg-rose-500 text-white shadow-rose-500/20' : 'bg-emerald-500 text-white shadow-emerald-500/20'
                        }`}>
                          {d.type}
                        </span>
                      </div>
                      <div className="flex gap-4 relative z-10">
                        <div className="bg-white/10 px-6 py-3 rounded-2xl text-sm font-black text-blue-200 border border-white/5 flex items-center gap-2">
                          <Activity className="w-4 h-4" /> {d.dose}
                        </div>
                        <div className="bg-white/10 px-6 py-3 rounded-2xl text-sm font-black text-blue-200 border border-white/5 flex items-center gap-2">
                          <Clock className="w-4 h-4" /> {d.frequency}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-16 pt-12 border-t border-white/5 text-center relative z-10">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-4">
                    Medical Disclaimer
                  </p>
                  <p className="text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed font-bold italic">
                    This guide is for informational purposes only. Do not start or stop any medication without consulting a licensed healthcare provider.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar: Statistical Analysis */}
        <div className="w-full lg:w-[450px] space-y-10">
          
          {/* Bayesian Uncertainty Analysis Card */}
          {result.uncertainty && (
            <motion.div 
              variants={itemVariants}
              className="bg-white p-12 rounded-[4rem] shadow-2xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden"
            >
              <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${
                result.uncertainty.reliability_score > 0.7 ? 'from-emerald-500 to-teal-400' :
                result.uncertainty.reliability_score > 0.4 ? 'from-amber-500 to-orange-400' :
                'from-rose-600 to-pink-500'
              }`}></div>
              
              <div className="flex justify-between items-start mb-12">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    result.uncertainty.reliability_score > 0.7 ? 'bg-emerald-500' :
                    result.uncertainty.reliability_score > 0.4 ? 'bg-amber-500' :
                    'bg-rose-500'
                  }`}></div>
                  Bayesian Reliability
                </h3>
                <div className={`p-3 rounded-2xl ${
                  result.uncertainty.reliability_score > 0.7 ? 'bg-emerald-50 text-emerald-600' :
                  result.uncertainty.reliability_score > 0.4 ? 'bg-amber-50 text-amber-600' :
                  'bg-rose-50 text-rose-600'
                }`}>
                  <Fingerprint className="w-6 h-6" />
                </div>
              </div>

              <div className="text-center mb-10">
                <div className="relative inline-block">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="transparent"
                      className="text-slate-100"
                    />
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 80}
                      initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - result.uncertainty.reliability_score) }}
                      transition={{ duration: 2, ease: "circOut" }}
                      className={`${
                        result.uncertainty.reliability_score > 0.7 ? 'text-emerald-500' :
                        result.uncertainty.reliability_score > 0.4 ? 'text-amber-500' :
                        'text-rose-500'
                      }`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-slate-900">{(result.uncertainty.reliability_score * 100).toFixed(0)}%</span>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Score</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center justify-between group/stat">
                  <div className="flex items-center gap-4">
                    <div className="bg-white p-2.5 rounded-xl shadow-sm text-blue-600">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Inference Variance</p>
                      <p className="text-lg font-black text-slate-700">{(result.uncertainty.variance * 100).toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-lg border border-slate-100">
                    MC-DROPOUT
                  </div>
                </div>

                <div className={`p-6 rounded-3xl border flex items-start gap-5 ${
                  result.uncertainty.reliability_score > 0.7 ? 'bg-emerald-50 border-emerald-100 text-emerald-900' :
                  result.uncertainty.reliability_score > 0.4 ? 'bg-amber-50 border-amber-100 text-amber-900' :
                  'bg-rose-50 border-rose-100 text-rose-900'
                }`}>
                  <ShieldAlert className={`w-6 h-6 shrink-0 ${
                    result.uncertainty.reliability_score > 0.7 ? 'text-emerald-600' :
                    result.uncertainty.reliability_score > 0.4 ? 'text-amber-600' :
                    'text-rose-600'
                  }`} />
                  <div>
                    <p className="text-sm font-black mb-1 uppercase tracking-tight">Clinical Status: {result.uncertainty.uncertainty_status}</p>
                    <p className="text-xs font-bold opacity-70 leading-relaxed">
                      {result.uncertainty.reliability_score > 0.7 
                        ? "High statistical convergence. The AI is highly confident in this pattern."
                        : result.uncertainty.reliability_score > 0.4
                        ? "Moderate variance detected. Symptoms may overlap with other clinical conditions."
                        : "Critical uncertainty. The input pattern is atypical or extremely rare."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping"></div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bayesian Inference Active</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 italic">
                  *Reliability score calculated via 50 stochastic forward passes with active dropout layers.
                </p>
              </div>
            </motion.div>
          )}

          {/* Geospatial Nearby Facilities Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-white p-12 rounded-[4rem] shadow-2xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
            <div className="flex justify-between items-start mb-10">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
                <MapPin className="w-4 h-4 text-blue-600" />
                Nearby Facilities
              </h3>
              {!facilities.length && !geoLoading && (
                <button 
                  onClick={handleGetLocation}
                  className="bg-blue-50 text-blue-600 p-2 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                  title="Detect Location"
                >
                  <Navigation className="w-5 h-5" />
                </button>
              )}
            </div>

            {geoLoading ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Scanning nearby...</p>
              </div>
            ) : locationError ? (
              <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100 flex items-center gap-4">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <p className="text-xs font-bold text-rose-900">{locationError}</p>
              </div>
            ) : facilities.length > 0 ? (
              <div className="space-y-4">
                {facilities.map((f, i) => (
                  <motion.div 
                    key={i}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-slate-50 p-5 rounded-3xl border border-slate-100 hover:border-blue-200 transition-all group/facility"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-sm font-black text-slate-900 group-hover/facility:text-blue-600 transition-colors">{f.name}</h4>
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-black">{f.rating}</span>
                      </div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 mb-4 flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> {f.address}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-lg ${f.open_now ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                        {f.open_now ? 'Open Now' : 'Closed'}
                      </span>
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.name + ' ' + f.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 p-2 rounded-xl bg-white shadow-sm border border-slate-100 group-hover/facility:bg-blue-600 group-hover/facility:text-white transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </motion.div>
                ))}
                <button 
                  onClick={() => setFacilities([])}
                  className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
                >
                  Clear Results
                </button>
              </div>
            ) : (
              <div className="text-center py-10 px-6 border-2 border-dashed border-slate-100 rounded-[2.5rem]">
                <p className="text-xs font-bold text-slate-400 mb-6 leading-relaxed">
                  Allow location access to find the nearest specialized hospitals and pharmacies.
                </p>
                <button 
                  onClick={handleGetLocation}
                  className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-slate-200"
                >
                  Detect Nearby Care
                </button>
              </div>
            )}
          </motion.div>

          <motion.div 
            variants={itemVariants}
            className="bg-white p-12 rounded-[4rem] shadow-2xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 animate-gradient-x"></div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-12 flex items-center gap-4">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              Differential Analysis
            </h3>
            <div className="space-y-10">
              {result.predictions.map((p, i) => (
                <div key={i} className="group cursor-default">
                  <div className="flex justify-between items-end mb-4">
                    <p className={`text-xl font-black tracking-tighter ${i === 0 ? 'text-blue-900' : 'text-slate-600 group-hover:text-slate-900 transition-colors'}`}>{p.disease}</p>
                    <p className={`text-sm font-black ${i === 0 ? 'text-blue-600' : 'text-slate-300 group-hover:text-blue-400 transition-colors'}`}>{(p.confidence * 100).toFixed(0)}%</p>
                  </div>
                  <div className="w-full bg-slate-50 h-4 rounded-2xl overflow-hidden p-1 border border-slate-100 shadow-inner">
                    <motion.div 
                      className={`h-full rounded-2xl transition-all duration-1000 ${i === 0 ? 'bg-gradient-to-r from-blue-600 to-blue-400 shadow-lg shadow-blue-200' : 'bg-slate-200 group-hover:bg-blue-100'}`} 
                      initial={{ width: 0 }}
                      animate={{ width: `${p.confidence * 100}%` }}
                      transition={{ delay: 0.8, duration: 2, ease: "circOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-16 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Info className="w-3.5 h-3.5" /> Methodology
              </p>
              <p className="text-xs font-bold text-slate-500 leading-relaxed">
                Analysis performed using an ensemble of 5 machine learning models (XGBoost, Random Forest, SVC, MLP, GNB) with soft-voting aggregation.
              </p>
            </div>
          </motion.div>

          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -10 }}
            className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-12 rounded-[4rem] text-white shadow-2xl shadow-slate-900/40 relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full -mr-32 -mt-32 blur-[100px] group-hover:scale-150 transition-transform duration-1000"></div>
            
            <div className="relative z-10">
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-10 border border-white/10 backdrop-blur-xl">
                <Activity className="w-8 h-8 text-blue-400" />
              </div>
              <h4 className="text-3xl font-black mb-6 tracking-tight leading-tight">Expert Consult</h4>
              <p className="text-slate-400 text-lg font-medium mb-10 leading-relaxed">
                Need professional confirmation? Connect with our board-certified specialists in under 15 minutes.
              </p>
              <button className="bg-blue-600 text-white w-full py-6 rounded-[1.5rem] font-black text-sm shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95">
                Book Session
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
          
          <div className="text-center px-8">
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] leading-loose">
              MedAI System v2.4.0 • Secure Health Network • 256-bit Encryption
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ResultsPage;

