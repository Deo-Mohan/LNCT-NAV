import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, HelpCircle, Mail, MapPin, WifiOff, Compass, Send, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import useToastStore from '../store/useToastStore';

const faqs = [
  {
    icon: MapPin,
    q: 'Why is my live location not updating?',
    a: 'Make sure Location Services (GPS) are enabled on your device and browser permissions are allowed for this site. Outdoors near open walkways gives the most accurate GPS fix.',
  },
  {
    icon: WifiOff,
    q: 'Does the campus map work offline?',
    a: 'Yes. Install the app as a PWA or visit once while online—the campus map archive (.pmtiles) and core assets are cached for offline use.',
  },
  {
    icon: Compass,
    q: 'How do I view buildings in 360°?',
    a: 'Click the 360° Tour card on the Home page or the 360° TOUR button on the Map page. Use the Panorama List inside the tour to switch between campus spots.',
  },
];

const Support = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showToast('Please enter both a subject and a message.');
      return;
    }
    const mailto = `mailto:krishnamohan813101@gmail.com?subject=${encodeURIComponent(
      `[LNCT Nav Support] ${subject.trim()}`
    )}&body=${encodeURIComponent(message.trim())}`;
    window.location.href = mailto;
    showToast('Opening your email client to send feedback!');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20 dark:opacity-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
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
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest"
          >
            <HelpCircle size={14} />
            <span>Support Center</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white"
          >
            How Can We Help?
          </motion.h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Quick answers for navigating LNCT Bhopal, reporting incorrect room/building details, or contacting the project team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {faqs.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg space-y-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <form
            onSubmit={handleSubmit}
            className="md:col-span-3 p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg space-y-4"
          >
            <div className="flex items-center gap-2">
              <Mail size={18} className="text-blue-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Report an Issue or Suggestion</h2>
            </div>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g., Missing lab room, route update)"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the building, floor, or issue..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-colors"
            >
              <Send size={15} />
              <span>Send Message</span>
            </button>
          </form>

          <div className="md:col-span-2 p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Users size={20} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Development Team</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Maintained by the LNCT Smart Campus Navigator core team. Reach out for campus data updates or technical help.
              </p>
            </div>
            <Link
              to="/developer"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-blue-600 text-white text-sm font-bold text-center transition-colors"
            >
              Meet the Core Team
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Support;
