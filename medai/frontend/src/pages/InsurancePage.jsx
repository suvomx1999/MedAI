import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  ChevronRight, 
  Activity, 
  ArrowRight, 
  Info,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Zap
} from 'lucide-react';
import api from '../api/axios';
import Skeleton from '../components/Skeleton';

const InsurancePage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [context, setContext] = useState({ disease: '', severity: '' });

  useEffect(() => {
    const fetchPlans = async () => {
      const lastResult = JSON.parse(localStorage.getItem('lastResult') || '{}');
      const disease = lastResult.primary_disease || '';
      const severity = lastResult.severity || '';
      setContext({ disease, severity });

      try {
        const response = await api.get('/insurance', {
          params: { disease, severity }
        });
        setPlans(response.data);
      } catch (err) {
        setError('Failed to fetch insurance plans');
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const getCSRBadge = (csr) => {
    if (csr >= 95) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    if (csr >= 90) return 'bg-amber-50 text-amber-600 border-amber-100';
    return 'bg-rose-50 text-rose-600 border-rose-100';
  };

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

  if (loading) return (
    <div className="w-full max-w-[1400px] mx-auto space-y-12">
      <Skeleton className="h-96 w-full rounded-[4rem]" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-50">
            <div className="flex justify-between mb-8">
              <div className="space-y-3">
                <Skeleton className="h-8 w-48 rounded-lg" />
                <Skeleton className="h-4 w-32 rounded-lg" />
              </div>
              <Skeleton className="h-10 w-20 rounded-xl" />
            </div>
            <Skeleton className="h-32 w-full rounded-[2rem] mb-8" />
            <div className="space-y-3 mb-8">
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-2/3 rounded-lg" />
            </div>
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="w-full max-w-[1400px] mx-auto pb-20"
    >
      {/* Premium Hero Banner */}
      <motion.div 
        variants={itemVariants}
        className="bg-slate-900 text-white p-12 sm:p-24 rounded-[4rem] mb-16 shadow-[0_50px_100px_-20px_rgba(15,23,42,0.3)] relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full -mr-64 -mt-64 blur-[120px] group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full -ml-48 -mb-48 blur-[100px]"></div>
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600/20 border border-blue-500/20 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-blue-400">
              <Zap className="w-3 h-3 fill-current" />
              Recommended for you
            </div>
            <h2 className="text-5xl sm:text-7xl font-black mb-8 tracking-tight leading-[1.1]">
              Smart <span className="text-blue-500">Coverage</span>
            </h2>
            <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-xl mb-12">
              We've curated these health plans specifically for individuals managing <span className="text-white font-black underline decoration-blue-600 decoration-4 underline-offset-8">{context.disease || 'medical conditions'}</span>.
            </p>
            <div className="flex flex-wrap gap-6">
              <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-[1.5rem] backdrop-blur-md">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Priority Level</p>
                <p className="text-lg font-black capitalize text-blue-400">{context.severity || 'Standard'}</p>
              </div>
              <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-[1.5rem] backdrop-blur-md">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Matching Plans</p>
                <p className="text-lg font-black text-white">{plans.length}</p>
              </div>
            </div>
          </div>
          
          <div className="hidden lg:block">
            <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl relative">
              <div className="absolute -top-6 -right-6 bg-blue-600 p-4 rounded-2xl shadow-xl shadow-blue-600/40">
                <ShieldCheck className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-black mb-6 flex items-center gap-3">
                <Activity className="w-5 h-5 text-blue-500" />
                Why these plans?
              </h4>
              <ul className="space-y-4">
                {[
                  'Critical illness coverage included',
                  'Short waiting periods for pre-existing conditions',
                  'Cashless treatments at 5000+ hospitals',
                  'Highest claim settlement ratios'
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-bold text-slate-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.div>

      {error && (
        <motion.div 
          variants={itemVariants}
          className="bg-rose-50 text-rose-600 p-8 rounded-[2.5rem] mb-12 font-bold border border-rose-100 flex items-center gap-5 shadow-xl shadow-rose-100/20"
        >
          <div className="bg-rose-500 p-3 rounded-xl">
            <AlertCircle className="text-white w-6 h-6" />
          </div>
          <p className="text-lg">{error}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
        {plans.map((plan, i) => (
          <motion.div 
            key={i} 
            variants={itemVariants}
            whileHover={{ y: -10 }}
            className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-200/40 border border-slate-50 overflow-hidden hover:shadow-[0_50px_100px_-20px_rgba(37,99,235,0.15)] hover:border-blue-100 transition-all flex flex-col group"
          >
            <div className="p-10 flex-1">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 mb-1 group-hover:text-blue-600 transition-colors tracking-tight leading-tight">{plan.insurer}</h3>
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">{plan.plan_name}</p>
                </div>
                <div className={`px-4 py-2 rounded-2xl border text-[10px] font-black tracking-tighter ${getCSRBadge(plan.claim_settlement_ratio)} shadow-sm whitespace-nowrap`}>
                  {plan.claim_settlement_ratio}% Settlement
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 mb-12">
                <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-colors">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3" /> Max Sum Insured
                  </p>
                  <div className="flex items-baseline gap-1">
                    <IndianRupee className="w-6 h-6 text-slate-400" />
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">{plan.sum_insured}</p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center px-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Est. Premium</p>
                    <p className="text-base font-black text-slate-700">₹{plan.premium_range} <span className="text-[10px] opacity-40 font-bold uppercase tracking-widest">/ Year</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Cashless</p>
                    <p className="text-base font-black text-slate-700">{plan.cashless_hospitals}+ <span className="text-[10px] opacity-40 font-bold uppercase tracking-widest">Centers</span></p>
                  </div>
                </div>
              </div>

              <div className="mb-12">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-6 ml-2 flex items-center gap-2">
                  <ChevronRight className="w-3 h-3 text-blue-500" />
                  Plan Benefits
                </p>
                <div className="space-y-4">
                  {plan.highlights.map((h, j) => (
                    <div key={j} className="flex items-center text-sm font-bold text-slate-600 bg-slate-50/50 py-3 px-5 rounded-2xl border border-slate-100/50 group-hover:bg-white group-hover:border-blue-50 transition-all">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-4 flex-shrink-0"></div>
                      {h}
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full bg-slate-900 text-white py-6 rounded-[1.5rem] font-black text-sm hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 group/btn">
                Policy Breakdown
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-2 transition-transform" />
              </button>
            </div>
            
            <div className="bg-slate-50 px-10 py-5 flex justify-between items-center group-hover:bg-blue-50/30 transition-colors border-t border-slate-50">
              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                <HelpCircle className="w-4 h-4" />
                Verified Partner
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </div>
          </motion.div>
        ))}
      </div>
      
      {plans.length === 0 && !loading && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-32 bg-white rounded-[4rem] border border-slate-100 shadow-2xl shadow-slate-200/50"
        >
          <div className="bg-slate-50 w-24 h-24 rounded-[3rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <ShieldCheck className="w-10 h-10 text-slate-200" />
          </div>
          <p className="text-slate-400 text-xl font-black uppercase tracking-[0.3em]">No specialized plans found</p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default InsurancePage;

