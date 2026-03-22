import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  History, 
  Stethoscope, 
  LogOut, 
  User, 
  Menu, 
  X, 
  LayoutDashboard,
  ShieldPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/symptoms', label: 'Diagnosis', icon: Stethoscope },
    { path: '/history', label: 'History', icon: History },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/80 backdrop-blur-2xl border-b border-slate-100/50 sticky top-0 z-[100] transition-all duration-300">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-12 py-5 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3 group transition-transform hover:scale-105">
          <div className="bg-blue-600 text-white w-12 h-12 flex items-center justify-center rounded-[1.25rem] shadow-2xl shadow-blue-200 group-hover:rotate-12 transition-all duration-500">
            <Activity className="w-7 h-7" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tighter leading-none bg-gradient-to-br from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">MedAI</span>
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-blue-500/60 mt-1">Intelligence</span>
          </div>
        </Link>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-12">
          {user ? (
            <>
              <div className="flex items-center gap-2">
                {navLinks.map((link) => (
                  <Link 
                    key={link.path}
                    to={link.path} 
                    className={`relative px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2.5 ${
                      isActive(link.path) 
                        ? 'text-blue-600' 
                        : 'text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {isActive(link.path) && (
                      <motion.div 
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-blue-50 rounded-2xl -z-10"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <link.icon className={`w-4 h-4 ${isActive(link.path) ? 'text-blue-600' : 'text-slate-300 group-hover:text-slate-400'}`} />
                    {link.label}
                  </Link>
                ))}
              </div>
              
              <div className="flex items-center gap-6 pl-8 border-l border-slate-100">
                <div className="flex items-center gap-4 group cursor-default">
                  <div className="text-right">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] mb-0.5">Patient Account</p>
                    <p className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</p>
                  </div>
                  <div className="w-11 h-11 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:border-blue-100 group-hover:text-blue-600 transition-all shadow-sm">
                    <User className="w-5 h-5" />
                  </div>
                </div>
                
                <button 
                  onClick={handleLogout}
                  className="bg-slate-50 text-slate-400 p-3.5 rounded-2xl hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 border border-transparent transition-all group shadow-sm"
                  title="Secure Logout"
                >
                  <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-4 items-center">
              <Link to="/login" className="text-[11px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-[0.2em] px-8 transition-all">Sign In</Link>
              <Link to="/register" className="bg-slate-900 text-white px-10 py-4 rounded-2xl hover:bg-black font-black text-[11px] transition-all shadow-2xl shadow-slate-200 uppercase tracking-[0.2em] flex items-center gap-2 group">
                Join Platform
                <ShieldPlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-4 rounded-2xl bg-slate-50 text-slate-900 hover:bg-slate-100 transition-all shadow-sm active:scale-95"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-50 overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)]"
          >
            <div className="px-6 py-10 space-y-8">
              {user ? (
                <>
                  <div className="space-y-4">
                    {navLinks.map((link) => (
                      <Link 
                        key={link.path}
                        to={link.path} 
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-5 p-6 rounded-[2rem] border transition-all ${
                          isActive(link.path)
                            ? 'bg-blue-50 border-blue-100 text-blue-600 shadow-xl shadow-blue-50'
                            : 'bg-white border-slate-50 text-slate-600'
                        }`}
                      >
                        <link.icon className="w-6 h-6" />
                        <span className="text-xl font-black tracking-tight">{link.label}</span>
                      </Link>
                    ))}
                  </div>
                  
                  <div className="pt-8 border-t border-slate-50 flex items-center justify-between px-2">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                        <User className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Signed in as</p>
                        <p className="text-xl font-black text-slate-900">{user.name}</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="bg-rose-50 text-rose-600 p-5 rounded-2xl transition-all active:scale-90"
                    >
                      <LogOut className="w-6 h-6" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-4 px-2">
                  <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 py-6 text-center font-black text-slate-900 border-2 border-slate-100 rounded-[2rem] text-lg">
                    Sign In
                    <LayoutDashboard className="w-5 h-5" />
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-3 py-6 bg-slate-900 text-white font-black text-center rounded-[2rem] shadow-2xl shadow-slate-200 text-lg">
                    Join Platform
                    <ShieldPlus className="w-5 h-5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;

