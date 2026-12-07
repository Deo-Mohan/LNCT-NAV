import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, MapPin, Database, Lock, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const sections = [
  {
    icon: MapPin,
    title: 'Location & Compass Data',
    content:
      'Your device GPS location and compass heading are used strictly in real time on your device to show your position on the LNCT campus map and calculate turn-by-turn walking routes. Location coordinates are not sold or shared with third-party advertisers.',
  },
  {
    icon: Database,
    title: 'Offline Storage & PWA Cache',
    content:
      'LNCT Smart Campus Navigator stores app assets, campus building metadata, and the local map archive (.pmtiles) in your browser cache so navigation works reliably even with low or no internet connectivity.',
  },
  {
    icon: Lock,
    title: 'Accounts & Admin Access',
    content:
      'Students and visitors can browse the campus map, indoor floor plans, events, and 360° tour without creating an account. Administrative login is restricted to authorized campus staff for updating building, path, and event records.',
  },
  {
    icon: Globe,
    title: 'External Services & Links',
    content:
      'Features such as the 360° Virtual Tour (tour.lnct.ac.in), satellite imagery, and weather updates may load content from external services subject to their respective privacy policies.',
  },
];

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20 dark:opacity-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]" />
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
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest"
          >
            <Shield size={14} />
            <span>Privacy Policy</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white"
          >
            Your Privacy on Campus
          </motion.h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Effective 2026 • LNCT Smart Campus Navigator is built to respect student and visitor privacy while delivering fast indoor and outdoor wayfinding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <motion.div
                key={sec.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{sec.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{sec.content}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Privacy;
