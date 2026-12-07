import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Link2, X, MapPin, Search, Navigation } from 'lucide-react';
import { clsx } from 'clsx';

/**
 * Reusable 360° Virtual Campus Tour modal with fullscreen toggle, Esc shortcut, and searchable building quick-jump.
 */
const VirtualTourModal = ({
  isOpen,
  onClose,
  buildings = [],
  onSelectBuilding,
  onNavigateBuilding,
  tourUrl = 'https://tour.lnct.ac.in/LNCT/',
}) => {
  const [showBuildings, setShowBuildings] = useState(false);
  const [search, setSearch] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen, onClose]);

  const handleClose = () => {
    setIsFullscreen(false);
    onClose();
  };

  const filteredBuildings = buildings.filter(
    (b) =>
      !search.trim() ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      (b.type && b.type.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={clsx(
            'fixed inset-0 z-[3000] bg-slate-950/85 backdrop-blur-md flex items-center justify-center',
            isFullscreen ? 'p-0' : 'p-2 sm:p-6'
          )}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={clsx(
              'w-full h-full bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col transition-all duration-300',
              isFullscreen ? 'rounded-none max-w-none max-h-none' : 'max-w-6xl max-h-[90vh] rounded-3xl'
            )}
          >
            <div className="px-4 py-3 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <Globe size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">LNCT 360° Virtual Campus Tour</h3>
                  <p className="text-[11px] text-slate-400">Official interactive 3D walkthrough</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  className="hidden sm:flex px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold items-center gap-1.5 transition-colors"
                >
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                </button>
                <a
                  href={tourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Link2 size={14} />
                  <span className="hidden sm:inline">Open in New Tab</span>
                </a>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  aria-label="Close virtual tour"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-black relative">
              <iframe
                src={tourUrl}
                title="LNCT 360° Virtual Campus Tour"
                className="w-full h-full border-0"
                allowFullScreen
                allow="accelerometer; gyroscope; xr-spatial-tracking"
              />

              {buildings.length > 0 && (
                <div className="absolute bottom-14 left-3 right-3 z-10 pointer-events-none flex flex-col items-start gap-2">
                  <button
                    onClick={() => setShowBuildings((prev) => !prev)}
                    className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-blue-600 backdrop-blur-xl border border-slate-700/80 hover:border-blue-400 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-xl transition-all"
                  >
                    <MapPin size={13} className="text-blue-400" />
                    <span>{showBuildings ? 'Hide Campus Buildings' : `Campus Buildings (${buildings.length})`}</span>
                  </button>

                  {showBuildings && (
                    <div className="pointer-events-auto w-full max-w-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl p-2.5 shadow-2xl space-y-2">
                      <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Find a building on the map..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="w-full overflow-x-auto no-scrollbar pb-0.5">
                        <div className="flex items-center gap-2 w-max">
                          {filteredBuildings.map((building) => (
                            <div
                              key={building.id || building.name}
                              className="rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 transition-all shadow flex items-center p-1 gap-1"
                            >
                              <button
                                onClick={() => {
                                  setIsFullscreen(false);
                                  if (onSelectBuilding) onSelectBuilding(building);
                                }}
                                title={`Locate ${building.name} on map`}
                                className="px-2.5 py-1 rounded-lg hover:bg-slate-700/60 text-left transition-colors flex items-center gap-2 group"
                              >
                                <span className="w-2 h-2 rounded-full bg-blue-400 group-hover:bg-blue-300 flex-shrink-0" />
                                <span className="text-xs font-bold text-white whitespace-nowrap">{building.name}</span>
                                {building.type && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-slate-700/70 text-slate-300 whitespace-nowrap">
                                    {building.type}
                                  </span>
                                )}
                              </button>
                              {onNavigateBuilding && (
                                <button
                                  onClick={() => {
                                    setIsFullscreen(false);
                                    onNavigateBuilding(building);
                                  }}
                                  title={`Navigate to ${building.name}`}
                                  className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/25 hover:border-blue-500 text-[11px] font-bold flex items-center gap-1 transition-all"
                                >
                                  <Navigation size={11} />
                                  <span>Go</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VirtualTourModal;
