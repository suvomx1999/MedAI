import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  User, 
  Thermometer, 
  Venus, 
  Mars, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Layers,
  Heart,
  MessageSquare,
  Sparkles,
  Zap,
  Mic,
  RotateCcw,
  Camera,
  Upload,
  X,
  FileText
} from 'lucide-react';
import api from '../api/axios';
import { SYMPTOM_GROUPS } from '../utils/symptomGroups';

const SymptomsPage = () => {
  const [allSymptoms, setAllSymptoms] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [nlpText, setNlpText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFindings, setImageFindings] = useState([]);
  const [activeGroup, setActiveGroup] = useState('All');
  const [vitals, setVitals] = useState({ age: 25, temperature: 98.6, sex: 'male' });
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSymptoms = async () => {
      try {
        const response = await api.get('/symptoms');
        setAllSymptoms(response.data);
      } catch (err) {
        setError('Failed to load symptoms');
      }
    };
    fetchSymptoms();
  }, []);

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom) 
        : [...prev, symptom]
    );
  };

  const handleNLPExtract = async () => {
    if (!nlpText.trim()) return;
    setExtracting(true);
    setError('');
    try {
      console.log('Sending NLP text:', nlpText);
      const response = await api.post('/nlp/extract', { text: nlpText });
      console.log('NLP response:', response.data);
      const extracted = response.data;
      if (extracted.length === 0) {
        setError('No clear symptoms found in your description. Please try being more specific.');
      } else {
        // Merge new symptoms with existing ones
        setSelectedSymptoms(prev => {
          const combined = [...new Set([...prev, ...extracted])];
          return combined;
        });
        // Success feedback
        const successMsg = `Successfully extracted ${extracted.length} symptom${extracted.length > 1 ? 's' : ''}.`;
        // We can temporarily show this in the error state but styled as success or just clear error
        setError(''); 
      }
    } catch (err) {
      setError('NLP extraction failed. Please select symptoms manually.');
    } finally {
      setExtracting(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      analyzeImage(file);
    }
  };

  const analyzeImage = async (file) => {
    setExtracting(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/image/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageFindings(response.data);
    } catch (err) {
      setError('Image analysis failed. Please try a different scan.');
    } finally {
      setExtracting(false);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageFindings([]);
  };

  const filteredSymptoms = allSymptoms.filter(s => {
    const matchesSearch = s.toLowerCase().replace(/_/g, ' ').includes(searchTerm.toLowerCase());
    if (activeGroup === 'All') return matchesSearch;
    return matchesSearch && SYMPTOM_GROUPS[activeGroup]?.includes(s);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      setError('Please select at least one symptom');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/predict', {
        symptoms: selectedSymptoms,
        image_findings: imageFindings,
        ...vitals
      });
      localStorage.setItem('lastResult', JSON.stringify(response.data));
      navigate('/results');
    } catch (err) {
      setError('Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[1400px] mx-auto pb-20"
    >
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Column: Vitals & Search (Sticky on Desktop) */}
        <div className="w-full lg:w-1/3 lg:sticky lg:top-24 space-y-6">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-rose-50 text-rose-600 p-6 rounded-3xl border border-rose-100 flex items-start gap-4 shadow-xl shadow-rose-100/20"
            >
              <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <p className="text-sm font-bold">{error}</p>
            </motion.div>
          )}
          <motion.div 
            className="bg-white p-8 sm:p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-50"
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
                <Heart className="text-white w-6 h-6 fill-current" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Diagnosis</h2>
            </div>
            
            <p className="text-slate-500 mb-10 font-medium leading-relaxed">Provide your vitals and select symptoms for an AI-powered medical assessment.</p>
            
            {/* Vitals Section */}
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                    <User className="w-3 h-3" /> Age
                  </label>
                  <input
                    type="number"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-slate-700 text-lg shadow-inner"
                    value={vitals.age}
                    onChange={(e) => setVitals({...vitals, age: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                    <Thermometer className="w-3 h-3" /> Temp (°F)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-slate-700 text-lg shadow-inner"
                    value={vitals.temperature}
                    onChange={(e) => setVitals({...vitals, temperature: parseFloat(e.target.value)})}
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Biological Sex</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'male', icon: Mars, label: 'Male' },
                    { id: 'female', icon: Venus, label: 'Female' },
                    { id: 'other', icon: Info, label: 'Other' }
                  ].map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setVitals({...vitals, sex: s.id})}
                      className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border flex flex-col items-center gap-2 ${
                        vitals.sex === s.id 
                          ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200 scale-105' 
                          : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      <s.icon className="w-4 h-4" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-12 pt-10 border-t border-slate-100">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-4 block flex items-center gap-2">
                <Search className="w-3 h-3" /> Filter Symptoms
              </label>
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Type to search..."
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 shadow-inner"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </motion.div>

          {/* Selection Stats */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-slate-900/20 flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Selected</p>
              <p className="text-3xl font-black">{selectedSymptoms.length} <span className="text-sm opacity-40">Symptoms</span></p>
            </div>
            <div className="bg-blue-600/20 p-4 rounded-2xl">
              <CheckCircle2 className="w-8 h-8 text-blue-400" />
            </div>
          </motion.div>

          {/* Submit Button (Desktop Only) */}
          <button
            onClick={handleSubmit}
            disabled={loading || selectedSymptoms.length === 0}
            className="hidden lg:flex w-full bg-blue-600 text-white p-8 rounded-[3rem] font-black text-2xl hover:bg-blue-700 transition-all shadow-[0_20px_50px_-10px_rgba(37,99,235,0.4)] disabled:opacity-50 disabled:shadow-none items-center justify-center gap-5 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
            {loading ? (
              <span className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                Analyze Now
                <ArrowRight className="group-hover:translate-x-3 transition-transform w-8 h-8" />
              </>
            )}
          </button>
        </div>

        {/* Right Column: Symptom Grid */}
        <div className="w-full lg:w-2/3 space-y-8">
          {/* Smart NLP Input */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 opacity-40 blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 p-3 rounded-2xl shadow-lg">
                    <Sparkles className="text-blue-400 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">AI Symptom Assistant</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Natural Language Extraction</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-xl">
                  <Zap className="w-4 h-4 text-blue-600 fill-current" />
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Powered by BioBERT</span>
                </div>
              </div>

              <div className="relative mb-8">
                <textarea 
                  className="w-full bg-slate-50/50 border border-slate-100 rounded-[2rem] p-8 text-lg font-bold text-slate-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all min-h-[160px] shadow-inner placeholder:text-slate-300"
                  placeholder="Example: 'I have had a severe headache and high fever for the past two days, along with some body aches and chills...'"
                  value={nlpText}
                  onChange={(e) => setNlpText(e.target.value)}
                />
                <div className="absolute bottom-6 right-6 flex gap-3">
                  <button 
                    onClick={() => setNlpText('')}
                    className="p-3 rounded-xl bg-white border border-slate-100 text-slate-400 hover:text-slate-600 hover:border-slate-200 transition-all shadow-sm"
                    title="Clear text"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                  <button className="p-3 rounded-xl bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm">
                    <Mic className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <button 
                onClick={handleNLPExtract}
                disabled={extracting || !nlpText.trim()}
                className="w-full bg-slate-900 text-white py-6 rounded-[1.5rem] font-black text-sm hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50 group/btn"
              >
                {extracting && !imageFile ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    Analyzing Medical Context...
                  </>
                ) : (
                  <>
                    Extract Symptoms from Text
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Multi-Modal Image Scan */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-50 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-50 rounded-full -ml-32 -mt-32 opacity-40 blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-200">
                    <Camera className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Visual Diagnostics</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Dermatology & Radiology Scan</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-xl border border-indigo-100">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">ResNet-18 Active</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Upload Area */}
                <div className="relative">
                  {!imagePreview ? (
                    <label className="flex flex-col items-center justify-center w-full h-64 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] cursor-pointer hover:bg-slate-100 hover:border-indigo-300 transition-all group/upload overflow-hidden">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 relative z-10">
                        <div className="bg-white p-4 rounded-2xl shadow-lg mb-4 group-hover/upload:scale-110 transition-transform">
                          <Upload className="w-8 h-8 text-indigo-500" />
                        </div>
                        <p className="text-sm font-black text-slate-600 mb-1">Upload Medical Scan</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-8">Supports JPG, PNG (Max 10MB)<br/>Skin photos or X-ray scans</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                  ) : (
                    <div className="relative h-64 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl group/img">
                      <img src={imagePreview} alt="Scan Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          onClick={removeImage}
                          className="bg-white text-rose-500 p-4 rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all"
                        >
                          <X className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Findings Area */}
                <div className="flex flex-col justify-center">
                  {extracting && imageFile ? (
                    <div className="space-y-6 text-center py-10">
                      <div className="relative w-20 h-20 mx-auto">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="w-full h-full border-4 border-indigo-100 border-t-indigo-600 rounded-full"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Zap className="w-6 h-6 text-indigo-600 animate-pulse" />
                        </div>
                      </div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Running Neural Inference...</p>
                    </div>
                  ) : imageFindings.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        AI Visual Findings
                      </p>
                      {imageFindings.map((finding, i) => (
                        <motion.div 
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          key={i}
                          className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between group/item"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full group-hover/item:scale-150 transition-transform"></div>
                            <span className="text-sm font-bold text-slate-700">{finding.observation}</span>
                          </div>
                          <span className="text-[10px] font-black text-indigo-400">{(finding.confidence * 100).toFixed(0)}%</span>
                        </motion.div>
                      ))}
                      <div className="pt-4 border-t border-slate-50">
                        <p className="text-[9px] font-bold text-slate-400 italic">Visual data will be used to weight diagnostic results.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 px-6 bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200">
                      <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4" />
                      <p className="text-xs font-bold text-slate-400 leading-relaxed">No scan uploaded. Add a photo for a multi-modal assessment.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          <div className="bg-white p-6 sm:p-10 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-50 min-h-[800px]">
            {/* Group Tabs */}
            <div className="flex gap-3 overflow-x-auto pb-8 mb-4 no-scrollbar">
              <button
                onClick={() => setActiveGroup('All')}
                className={`px-8 py-4 rounded-2xl text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-[0.2em] flex items-center gap-3 ${
                  activeGroup === 'All' 
                    ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/20 scale-105' 
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-3 h-3" />
                All
              </button>
              {Object.keys(SYMPTOM_GROUPS).map(group => (
                <button
                  key={group}
                  onClick={() => setActiveGroup(group)}
                  className={`px-8 py-4 rounded-2xl text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-[0.2em] ${
                    activeGroup === group 
                      ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/20 scale-105' 
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredSymptoms.length > 0 ? (
                  filteredSymptoms.map((symptom) => {
                    const isSelected = selectedSymptoms.includes(symptom);
                    return (
                      <motion.button
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        key={symptom}
                        onClick={() => toggleSymptom(symptom)}
                        className={`relative p-6 rounded-[2rem] border text-left transition-all group overflow-hidden h-32 flex flex-col justify-between ${
                          isSelected
                            ? 'bg-blue-600 border-blue-600 text-white shadow-2xl shadow-blue-600/30 ring-4 ring-blue-600/10'
                            : 'bg-white border-slate-100 text-slate-600 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-100'
                        }`}
                      >
                        {isSelected && (
                          <motion.div 
                            layoutId="check-bg"
                            className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-2xl"
                          />
                        )}
                        <p className="text-xs sm:text-sm font-black leading-snug relative z-10 uppercase tracking-tight">
                          {symptom.replace(/_/g, ' ')}
                        </p>
                        <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all self-end relative z-10 ${
                          isSelected 
                            ? 'bg-white border-white text-blue-600 scale-110 shadow-lg' 
                            : 'bg-slate-50 border-slate-100 group-hover:border-blue-200'
                        }`}>
                          {isSelected && <CheckCircle2 className="w-5 h-5 fill-current" />}
                        </div>
                      </motion.button>
                    );
                  })
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full flex flex-col items-center justify-center py-40 text-slate-200"
                  >
                    <Search className="w-20 h-20 mb-6 opacity-20" />
                    <p className="font-black text-xl uppercase tracking-[0.3em]">No matches found</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading || selectedSymptoms.length === 0}
            className="lg:hidden w-full bg-blue-600 text-white p-8 rounded-[2.5rem] font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/30 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-4"
          >
            {loading ? 'Analyzing...' : 'Generate Assessment'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SymptomsPage;
