import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Compass, AlertCircle, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const termsList = [
  {
    icon: Compass,
    title: 'Campus Wayfinding Purpose',
    content:
      'LNCT Smart Campus Navigator is provided as a free informational and navigation aid for students, faculty, and visitors at Lakshmi Narain College of Technology (LNCT), Bhopal.',
  },
  {
    icon: AlertCircle,
    title: 'Route & Map Accuracy',
    content:
      'While we strive to keep building locations, indoor floor plans, walkways, and campus event schedules accurate, temporary construction, restricted areas, or room changes may occur. Always follow on-campus signage and security instructions.',
  },
  {
    icon: Scale,
    title: 'Map Data & Attributions',
    content:
      'Base map vector data is powered by OpenStreetMap contributors and Protomaps. Satellite and CyclOSM layers are provided by their respective map providers. The LNCT 360° Virtual Tour is hosted by LNCT Group.',
  },
  {
    icon: FileText,
    title: 'Acceptable Use',
    content:
      'You agree not to misuse the application, attempt unauthorized access to administrative endpoints, or disrupt campus data services. Features may be updated or modified at any time to improve reliability.',
  },
];

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20 dark:opacity-10">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
      </div>

      <button
        onClick={() => navigate(-1)}
        className="fixed top-20 left-6 p-3 bg-white dark:bg-slate-900 rounded-full shadow-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-all z-40 border border-slate-100 dark:border-slate-800"
        aria-label="Go back"
      >
        <ArrowLeft size={20} />
      </button>

      <div className="max-w-4xl mx-auto w-full pt-24 pb-12 px-6 space-y-10 relative z-10">
        <div className="text-center space-y-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-widest"
          >
            <FileText size={14} />
            <span>Terms of Use</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white"
          >
            Terms &amp; Guidelines
          </motion.h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Last updated 2026 • By using LNCT Smart Campus Navigator, you agree to the guidelines below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {termsList.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.content}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Terms;
