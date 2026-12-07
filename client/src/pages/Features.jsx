import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  WifiOff,
  Compass,
  Globe,
  Layers,
  Search,
  Battery,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const quickSteps = [
  {
    step: '1',
    title: 'Search or Tap',
    desc: 'Pick any building, classroom, lab, canteen, or hostel from Search or popular spots.',
  },
  {
    step: '2',
    title: 'Preview Your Walk',
    desc: 'See exact distance, walking time, and choose Fastest Walk or Step-Free route.',
  },
  {
    step: '3',
    title: 'Follow Live Guidance',
    desc: 'Follow the blue path on the map—even if your mobile data drops inside campus.',
  },
];

const featureCards = [
  {
    icon: MapPin,
    title: 'Fast Campus Map (Works Offline)',
    badge: 'Always Ready',
    color: 'text-blue-600 dark:text-blue-400 bg-blue-600/10',
    description:
      'The entire LNCT campus map is stored right inside the app, so buildings, roads, and grounds load instantly without waiting on slow mobile internet.',
    link: '/map',
    cta: 'Open Map',
  },
  {
    icon: WifiOff,
    title: 'Automatic Offline Mode',
    badge: 'No Signal Needed',
    color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-600/10',
    description:
      'If your internet disconnects or gets slow while walking, the app automatically switches to offline campus routing so your directions never stop.',
    link: '/navigate',
    cta: 'Try Navigation',
  },
  {
    icon: Compass,
    title: 'Smooth & Accurate Live Dot',
    badge: 'Steady GPS',
    color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-600/10',
    description:
      'Reduces jumpy GPS signals near tall buildings and keeps your blue dot smoothly aligned with real campus walkways and your phone compass.',
    link: '/navigate',
    cta: 'Start Route',
  },
  {
    icon: Navigation,
    title: 'Smart Route Preview & Auto-Fix',
    badge: 'Easy GO',
    color: 'text-purple-600 dark:text-purple-400 bg-purple-600/10',
    description:
      'Check walking time, distance, and step count before you start. Pick one-tap popular spots, choose Step-Free paths, and get automatic rerouting if you take a wrong turn.',
    link: '/navigate',
    cta: 'Plan Route',
  },
  {
    icon: Globe,
    title: '360° Virtual Campus Tour',
    badge: 'See Before You Go',
    color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-600/10',
    description:
      'Look around LNCT in interactive 360° street view before visiting, go fullscreen, or tap any building in the tour to jump straight to it on the map.',
    link: '/map',
    cta: 'Launch Tour',
  },
  {
    icon: Search,
    title: 'Find Any Room or Lab',
    badge: 'Indoor Guide',
    color: 'text-amber-600 dark:text-amber-400 bg-amber-600/10',
    description:
      'Search for classrooms, labs, departments, libraries, hostels, and canteens across campus and view indoor floor layouts.',
    link: '/search',
    cta: 'Search Rooms',
  },
  {
    icon: Layers,
    title: '4 Map Views (Including Satellite)',
    badge: 'Custom View',
    color: 'text-rose-600 dark:text-rose-400 bg-rose-600/10',
    description:
      'Switch between Light, Vibrant, Real Satellite Imagery, and Dark Mode anytime, or highlight the LNCT campus boundary.',
    link: '/map',
    cta: 'Switch Layers',
  },
  {
    icon: Calendar,
    title: 'Campus Events & Directions',
    badge: 'Stay Updated',
    color: 'text-teal-600 dark:text-teal-400 bg-teal-600/10',
    description:
      'See upcoming college events with live countdowns and tap once to get walking directions straight to the event venue.',
    link: '/events',
    cta: 'View Events',
  },
  {
    icon: Battery,
    title: 'Battery Saver & Installable App',
    badge: 'Phone Friendly',
    color: 'text-orange-600 dark:text-orange-400 bg-orange-600/10',
    description:
      'Automatically switches to power-saving mode when your battery drops below 20%. You can also install it on your phone home screen like a normal app.',
    link: '/',
    cta: 'Go Home',
  },
];

const Features = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20 dark:opacity-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500 rounded-full blur-[120px]" />
      </div>

      <button
        onClick={() => navigate(-1)}
        className="fixed top-20 left-6 p-3 bg-white dark:bg-slate-900 rounded-full shadow-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-all z-40 border border-slate-100 dark:border-slate-800"
        aria-label="Go back"
      >
        <ArrowLeft size={20} />
      </button>

      <div className="max-w-6xl mx-auto w-full pt-24 pb-12 px-6 space-y-10 relative z-10">
        <div className="text-center space-y-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest"
          >
            <Sparkles size={14} />
            <span>Made Simple for Everyone</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white"
          >
            What You Can Do With LNCT Nav
          </motion.h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Whether you are a new student, parent, or visitor—here is how LNCT Smart Campus Navigator helps you get around effortlessly.
          </p>
        </div>

        {/* 3 Easy Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickSteps.map((item) => (
            <div
              key={item.step}
              className="p-5 rounded-2xl bg-blue-600/5 dark:bg-blue-500/10 border border-blue-500/20 flex items-start gap-3.5"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center flex-shrink-0 shadow">
                {item.step}
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Plain-Language Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureCards.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800 shadow-lg flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.color}`}>
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {feat.badge}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">{feat.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{feat.description}</p>
                </div>

                <Link
                  to={feat.link}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{feat.cta} →</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Features;
