import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Star, 
  Clock, 
  Phone, 
  ExternalLink, 
  Navigation,
  Search,
  AlertCircle,
  Stethoscope,
  ChevronRight
} from 'lucide-react';
import api from '../api/axios';
import Skeleton from '../components/Skeleton';

const HospitalsPage = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locationDenied, setLocationDenied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const getLocationAndFetch = () => {
      if (!navigator.geolocation) {
        setError('Geolocation not supported');
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const lastResult = JSON.parse(localStorage.getItem('lastResult') || '{}');
          const disease = lastResult.primary_disease || '';
          
          try {
            const response = await api.get('/hospitals', {
              params: { lat: latitude, lng: longitude, disease }
            });
            setHospitals(response.data);
          } catch (err) {
            setError('Failed to fetch hospitals');
          } finally {
            setLoading(false);
          }
        },
        () => {
          setLocationDenied(true);
          setLoading(false);
        }
      );
    };

    getLocationAndFetch();
  }, []);

  const filteredHospitals = hospitals.filter(h => 
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      <div className="flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="space-y-4">
          <Skeleton className="h-16 w-80 rounded-3xl" />
          <Skeleton className="h-6 w-96 rounded-xl" />
        </div>
        <Skeleton className="h-14 w-48 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-50">
            <Skeleton className="h-48 w-full rounded-[2rem] mb-8" />
            <Skeleton className="h-8 w-3/4 mb-4 rounded-lg" />
            <Skeleton className="h-4 w-full mb-2 rounded-lg" />
            <Skeleton className="h-4 w-2/3 mb-8 rounded-lg" />
            <Skeleton className="h-14 w-full rounded-2xl" />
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
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
              <Stethoscope className="text-white w-6 h-6" />
            </div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tight">Specialized Care</h2>
          </div>
          <p className="text-slate-500 font-medium text-lg italic">Finding top-rated medical facilities near your current location.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-80 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search facilities..."
              className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 shadow-xl shadow-slate-200/40"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="bg-slate-900 text-white px-8 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/20 whitespace-nowrap">
            {filteredHospitals.length} Results Found
          </div>
        </div>
      </div>

      <AnimatePresence>
        {locationDenied && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-amber-50 border border-amber-100 p-12 rounded-[3.5rem] mb-16 text-center shadow-2xl shadow-amber-100/20 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="bg-amber-500 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-amber-200">
              <Navigation className="text-white w-10 h-10" />
            </div>
            <h3 className="text-3xl font-black text-amber-900 mb-4 tracking-tight">Location Access Required</h3>
            <p className="text-amber-800 font-medium mb-10 max-w-md mx-auto leading-relaxed">We need your coordinates to find the closest hospitals specializing in your diagnosis.</p>
            <button className="bg-amber-600 text-white px-12 py-5 rounded-[1.5rem] font-black hover:bg-amber-700 transition-all shadow-xl shadow-amber-200 active:scale-95">
              Grant Permission
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div 
          variants={itemVariants}
          className="bg-rose-50 text-rose-600 p-8 rounded-[2.5rem] mb-12 font-bold border border-rose-100 flex items-center gap-5 shadow-xl shadow-rose-100/20"
        >
          <div className="bg-rose-500 p-3 rounded-xl">
            <AlertCircle className="text-white w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">System Error</p>
            <p className="text-lg">{error}</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
        {filteredHospitals.map((hospital, i) => (
          <motion.div 
            key={i} 
            variants={itemVariants}
            whileHover={{ y: -10 }}
            className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-200/40 border border-slate-50 hover:shadow-[0_50px_100px_-20px_rgba(37,99,235,0.15)] hover:border-blue-100 transition-all group overflow-hidden flex flex-col h-full"
          >
            <div className="h-56 bg-slate-100 relative overflow-hidden">
              {/* Mock Image Placeholder with gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 group-hover:scale-110 transition-transform duration-1000"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
              
              <div className="absolute top-8 right-8 bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 shadow-2xl border border-white">
                <Star className="text-amber-500 w-4 h-4 fill-current" />
                <span className="text-sm font-black text-slate-900">{hospital.rating || 'N/A'}</span>
              </div>
              
              <div className="absolute bottom-8 left-8 flex items-center gap-3">
                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${
                  hospital.open_now 
                    ? 'bg-emerald-500 text-white shadow-emerald-500/30' 
                    : 'bg-slate-500 text-white shadow-slate-500/30'
                }`}>
                  {hospital.open_now ? 'Available Now' : 'Currently Closed'}
                </span>
              </div>
            </div>
            
            <div className="p-10 flex-1 flex flex-col">
              <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-4 line-clamp-2 tracking-tight leading-tight">
                {hospital.name}
              </h3>
              
              <div className="space-y-6 mb-10 flex-1">
                <div className="flex items-start gap-4">
                  <div className="bg-slate-50 p-3 rounded-xl text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-slate-500 leading-relaxed pt-1">{hospital.address}</p>
                </div>
                
                {hospital.phone && (
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
                      <Phone className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-black text-slate-700">{hospital.phone}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <a 
                  href={hospital.maps_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-sm text-center hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group/btn"
                >
                  Get Directions
                  <Navigation className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                </a>
                <button className="bg-slate-50 text-slate-400 p-5 rounded-[1.5rem] hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-100 group-hover:border-blue-100">
                  <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="px-10 py-5 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between group-hover:bg-blue-50/30 transition-colors">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <Clock className="w-3 h-3" />
                Distance: {hospital.distance || 'Calculated Nearby'}
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-all group-hover:translate-x-1" />
            </div>
          </motion.div>
        ))}
      </div>
      
      {filteredHospitals.length === 0 && !loading && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-32 bg-white rounded-[4rem] border border-slate-100 shadow-2xl shadow-slate-200/50"
        >
          <div className="bg-slate-50 w-24 h-24 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Search className="w-10 h-10 text-slate-200" />
          </div>
          <p className="text-slate-400 text-xl font-black uppercase tracking-[0.3em]">No matching facilities found</p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default HospitalsPage;

