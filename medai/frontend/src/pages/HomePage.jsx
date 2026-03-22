import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  History, 
  Stethoscope, 
  ShieldCheck, 
  MapPin, 
  ArrowRight, 
  Heart, 
  Thermometer, 
  Droplets, 
  Wind,
  Zap,
  TrendingUp,
  MessageSquare,
  Bell,
  CheckCircle2,
  Calendar,
  Sparkles,
  Fingerprint,
  Lock,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [federatedStatus, setFederatedStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, forecastRes, federatedRes] = await Promise.all([
          api.get('/history'),
          api.get('/health/forecast'),
          api.get('/federated/status')
        ]);
        setHistory(historyRes.data.slice(0, 3));
        setForecast(forecastRes.data);
        setFederatedStatus(federatedRes.data);
      } catch (err) {
        console.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const vitals = [
    { label: 'Heart Rate', value: '72', unit: 'bpm', icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50', trend: '+2%' },
    { label: 'Temperature', value: '98.6', unit: '°F', icon: Thermometer, color: 'text-amber-500', bg: 'bg-amber-50', trend: 'Stable' },
    { label: 'Oxygen (SpO2)', value: '99', unit: '%', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-50', trend: '+1%' },
    { label: 'Respiratory', value: '16', unit: 'bpm', icon: Wind, color: 'text-emerald-500', bg: 'bg-emerald-50', trend: '-1%' },
  ];

  const quickActions = [
    { 
      title: 'AI Diagnosis', 
      desc: 'Analyze symptoms with our ensemble ML models', 
      icon: Stethoscope, 
      path: '/symptoms', 
      color: 'bg-blue-600', 
      shadow: 'shadow-blue-200' 
    },
    { 
      title: 'Nearby Care', 
      desc: 'Find top-rated hospitals specializing in your needs', 
      icon: MapPin, 
      path: '/hospitals', 
      color: 'bg-slate-900', 
      shadow: 'shadow-slate-200' 
    },
    { 
      title: 'Health Plans', 
      desc: 'Insurance policies curated for your condition', 
      icon: ShieldCheck, 
      path: '/insurance', 
      color: 'bg-indigo-600', 
      shadow: 'shadow-indigo-200' 
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full max-w-[1400px] mx-auto pb-20"
    >
      {/* Header & Welcome */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
        <motion.div variants={itemVariants}>
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-600/10 px-4 py-1.5 rounded-full flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-blue-600 fill-current" />
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">MedAI Dashboard Live</span>
            </div>
            <div className="bg-slate-50 border border-slate-100 px-4 py-1.5 rounded-full flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
          <h2 className="text-5xl sm:text-6xl font-black text-slate-900 tracking-tighter leading-[1.1]">
            Welcome back, <br />
            <span className="text-blue-600 underline decoration-slate-200 underline-offset-8">{user?.name}</span>
          </h2>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="flex gap-4"
        >
          <button className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 hover:bg-slate-50 transition-all relative">
            <Bell className="w-6 h-6 text-slate-400" />
            <span className="absolute top-5 right-5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
          <button className="bg-slate-900 text-white px-8 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/20 hover:bg-black transition-all flex items-center gap-3 group">
            Patient Portal
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Left Column: Vitals & Actions */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {vitals.map((v, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-50 flex flex-col justify-between"
              >
                <div className={`${v.bg} ${v.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6`}>
                  <v.icon className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{v.label}</p>
                    <span className={`text-[9px] font-black ${v.trend.includes('+') ? 'text-rose-500' : v.trend === 'Stable' ? 'text-slate-400' : 'text-emerald-500'}`}>
                      {v.trend}
                    </span>
                  </div>
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">
                    {v.value}<span className="text-lg opacity-30 ml-1">{v.unit}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid sm:grid-cols-3 gap-6">
            {quickActions.map((action, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                whileHover={{ y: -10 }}
                onClick={() => navigate(action.path)}
                className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-50 cursor-pointer group hover:shadow-[0_50px_100px_-20px_rgba(37,99,235,0.15)] hover:border-blue-100 transition-all"
              >
                <div className={`${action.color} text-white w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-8 shadow-2xl ${action.shadow} group-hover:scale-110 transition-transform duration-500`}>
                  <action.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 group-hover:text-blue-600 transition-colors tracking-tight">
                  {action.title}
                </h3>
                <p className="text-sm font-bold text-slate-400 leading-relaxed mb-8">
                  {action.desc}
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                  Launch App
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Health Stats / AI Forecasting Chart */}
          <motion.div 
            variants={itemVariants}
            className="bg-slate-900 p-12 rounded-[4.5rem] text-white shadow-[0_50px_100px_-20px_rgba(15,23,42,0.4)] relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-12">
                <div>
                  <h3 className="text-3xl font-black mb-2 flex items-center gap-4">
                    <TrendingUp className="w-8 h-8 text-blue-400" />
                    AI Health Forecast
                  </h3>
                  <p className="text-slate-400 font-medium italic max-w-md">
                    {forecast?.forecast_summary || "Analyzing your diagnostic sequence for chronic risk patterns..."}
                  </p>
                </div>
                <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-md text-right">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Risk Level</p>
                  <p className={`text-xl font-black ${
                    forecast?.overall_risk > 0.7 ? 'text-rose-400' : 
                    forecast?.overall_risk > 0.4 ? 'text-amber-400' : 
                    'text-emerald-400'
                  }`}>
                    {forecast ? (forecast.overall_risk * 100).toFixed(0) : '--'}%
                  </p>
                </div>
              </div>
              
              {/* Actual Forecasting Chart */}
              <div className="h-64 flex items-end gap-3 px-4">
                {(forecast?.data_points || [0.2, 0.3, 0.25, 0.4]).map((score, i) => (
                  <motion.div 
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${score * 100}%` }}
                    transition={{ delay: 1 + (i * 0.05), duration: 1, ease: "circOut" }}
                    className={`flex-1 rounded-t-xl cursor-pointer relative group/bar ${
                      score > 0.7 ? 'bg-gradient-to-t from-rose-600 to-rose-400' : 
                      score > 0.4 ? 'bg-gradient-to-t from-amber-600 to-amber-400' : 
                      'bg-gradient-to-t from-blue-600 to-indigo-400'
                    } ${i === (forecast?.data_points?.length || 0) - 1 ? 'opacity-100 ring-4 ring-white/20' : 'opacity-40 hover:opacity-100'}`}
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-slate-900 px-3 py-1 rounded-lg text-[10px] font-black opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                      {(score * 100).toFixed(0)}% Intensity
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-between mt-8 px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <span>Timeline Start</span>
                <span className="text-blue-400 font-black flex items-center gap-2">
                  Current Trend: {forecast?.trend || "Stable"}
                  <div className={`w-2 h-2 rounded-full animate-pulse ${
                    forecast?.trend === 'Rising Risk' ? 'bg-rose-500' : 
                    forecast?.trend === 'Improving' ? 'bg-emerald-500' : 
                    'bg-blue-500'
                  }`}></div>
                </span>
                <span>Latest Scan</span>
              </div>
            </div>
          </motion.div>

          {/* Federated Learning Status Card */}
          {federatedStatus && (
            <motion.div 
              variants={itemVariants}
              className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/40 border border-slate-50 flex flex-col sm:flex-row items-center gap-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Lock className="w-24 h-24" />
              </div>
              <div className="bg-emerald-500 text-white w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-emerald-200 shrink-0">
                <Fingerprint className="w-10 h-10" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Federated Node Active</h3>
                </div>
                <p className="text-sm font-bold text-slate-400 leading-relaxed mb-4">
                  Privacy-preserving model refinement is active. Your data stays on your device while 
                  contributing to global diagnostic accuracy.
                </p>
                <div className="flex flex-wrap gap-3">
                  <div className="bg-slate-50 px-4 py-2 rounded-xl text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-100">
                    Protocol: {federatedStatus.privacy_protocol}
                  </div>
                  <div className="bg-slate-50 px-4 py-2 rounded-xl text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-100">
                    Node: {federatedStatus.node_id}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Contributions</p>
                <p className="text-4xl font-black text-emerald-500 tracking-tighter">{federatedStatus.total_contributions}</p>
                <div className="flex items-center gap-2 justify-end mt-2 text-slate-300">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span className="text-[8px] font-black uppercase tracking-tighter">Syncing...</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column: History & AI Tips */}
        <div className="space-y-10">
          
          {/* Recent History Sidebar */}
          <motion.div 
            variants={itemVariants}
            className="bg-white p-12 rounded-[4rem] shadow-2xl shadow-slate-200/50 border border-slate-50"
          >
            <div className="flex justify-between items-center mb-12">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4">
                <History className="w-4 h-4 text-blue-600" />
                Recent Results
              </h3>
              <Link to="/history" className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline underline-offset-4 transition-all">
                View All
              </Link>
            </div>

            <div className="space-y-8">
              {loading ? (
                [1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-50 animate-pulse rounded-[2rem]"></div>)
              ) : history.length > 0 ? (
                history.map((entry, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ x: 10 }}
                    onClick={() => {
                      localStorage.setItem('lastResult', JSON.stringify(entry));
                      navigate('/results');
                    }}
                    className="flex items-center gap-5 group cursor-pointer"
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-inner ${
                      entry.severity === 'mild' ? 'bg-emerald-50 text-emerald-600' : 
                      entry.severity === 'moderate' ? 'bg-amber-50 text-amber-600' : 
                      'bg-rose-50 text-rose-600'
                    }`}>
                      <Activity className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight truncate max-w-[150px]">
                        {entry.disease}
                      </p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-blue-600 transition-all" />
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="bg-slate-50 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <History className="w-10 h-10 text-slate-200" />
                  </div>
                  <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No recent records</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* AI Insights Card */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -10 }}
            className="bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 p-12 rounded-[4rem] text-white shadow-2xl shadow-blue-300/40 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-[100px] group-hover:scale-150 transition-transform duration-1000"></div>
            
            <div className="relative z-10">
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-10 border border-white/10 backdrop-blur-xl">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-3xl font-black mb-6 tracking-tight leading-tight">Daily Wellness Tip</h4>
              <p className="text-blue-50 text-lg font-medium mb-12 leading-relaxed opacity-90 italic">
                "Maintaining hydration is key for detoxification. Aim for at least 3 liters of water today to support your metabolic recovery."
              </p>
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-white/60">
                <CheckCircle2 className="w-4 h-4" />
                Verified By MedAI
              </div>
            </div>
          </motion.div>

          {/* Help / Support FAB Simulation */}
          <motion.div 
            variants={itemVariants}
            className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-50 flex items-center justify-between group cursor-pointer hover:bg-slate-900 transition-all duration-500"
          >
            <div className="flex items-center gap-5">
              <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 group-hover:text-white transition-colors">AI Health Chat</p>
                <p className="text-[10px] font-black text-slate-400 group-hover:text-slate-500 uppercase tracking-widest">Always Available</p>
              </div>
            </div>
            <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-white/10 transition-all">
              <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

// Helper Icon for history mapping (since I didn't import ChevronRight globally)
const ChevronRight = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
  </svg>
);

export default HomePage;
