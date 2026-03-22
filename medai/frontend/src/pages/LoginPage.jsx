import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, ShieldCheck, Zap, Activity, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/symptoms');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-6xl mx-auto flex flex-col md:flex-row bg-white rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden min-h-[700px] border border-slate-50"
    >
      {/* Left Side: Branding/Hero */}
      <div className="md:w-1/2 bg-blue-600 p-12 lg:p-16 text-white flex flex-col justify-between relative overflow-hidden">
        {/* Video Background */}
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        >
          <source src="/videos/login_bg.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-blue-900/40 pointer-events-none"></div>

        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-20 -right-20 w-96 h-96 bg-blue-500 rounded-full opacity-20 blur-3xl"
        ></motion.div>
        
        <div className="relative z-10">
          <Link to="/" className="text-3xl font-black tracking-tighter flex items-center gap-3 mb-16">
            <div className="bg-white text-blue-600 w-12 h-12 flex items-center justify-center rounded-2xl shadow-xl">
              <Activity className="w-7 h-7" />
            </div>
            MedAI
          </Link>
          <h1 className="text-6xl font-black leading-[1.1] mb-8 tracking-tight">Your Health,<br/>Reimagined.</h1>
          <p className="text-blue-100 text-xl max-w-md font-medium leading-relaxed opacity-80">
            Secure, instant, and intelligent diagnostic insights powered by advanced machine learning.
          </p>
        </div>

        <div className="relative z-10 space-y-6 mt-12">
          <div className="flex items-center gap-5 bg-white/10 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-xl">
            <div className="bg-blue-500 p-3 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-lg font-black leading-none mb-1">Secure</p>
              <p className="text-xs text-blue-100 font-bold uppercase tracking-widest opacity-60">Encrypted Health Data</p>
            </div>
          </div>
          <div className="flex items-center gap-5 bg-white/10 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-xl">
            <div className="bg-blue-500 p-3 rounded-xl">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-lg font-black leading-none mb-1">Instant</p>
              <p className="text-xs text-blue-100 font-bold uppercase tracking-widest opacity-60">Real-time Assessment</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="md:w-1/2 p-12 lg:p-24 flex flex-col justify-center bg-white relative">
        <div className="max-w-md w-full mx-auto">
          <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">Welcome back</h2>
          <p className="text-slate-400 mb-12 font-medium text-lg italic">Please sign in to access your dashboard.</p>
          
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-rose-50 text-rose-600 p-5 rounded-2xl mb-10 text-sm font-bold flex items-center gap-4 border border-rose-100 shadow-sm"
              >
                <div className="bg-rose-500 p-1.5 rounded-lg text-white">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                {error}
              </motion.div>
            )}
          </AnimatePresence>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 shadow-inner"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Password</label>
                <Link to="#" className="text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest transition-all">Recovery?</Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300 font-bold text-slate-700 shadow-inner"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-6 rounded-3xl hover:bg-black font-black text-xl transition-all shadow-2xl shadow-slate-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-4 group mt-10"
            >
              {loading ? (
                <span className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="group-hover:translate-x-3 transition-transform w-6 h-6" />
                </>
              )}
            </button>
          </form>
          
          <div className="mt-16 pt-10 border-t border-slate-50 text-center">
            <p className="text-slate-400 font-bold">
              New to MedAI? <Link to="/register" className="text-blue-600 hover:text-blue-700 font-black decoration-2 underline-offset-8 hover:underline ml-2 transition-all">Join the platform</Link>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LoginPage;
