import { useState, useEffect, useCallback } from 'react';
import { Compass, Target, Star, History, ChevronRight, Navigation, Search, ArrowLeft, MapPin, X, ArrowUp } from 'lucide-react';
import { ScreenId } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import MapContainer from '../components/MapContainer.tsx';
import AMapLoader from '@amap/amap-jsapi-loader';

interface SearchResult {
  id: string;
  name: string;
  address: string;
  distance?: string;
  location?: any;
}

interface NavigationScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
  isNavigating: boolean;
  setIsNavigating: (isNavigating: boolean) => void;
}

interface NavigationStatus {
  instruction: string;
  distance: number;
  stepBearing: number;
  userHeading: number;
}

export default function NavigationScreen({ navigateTo, isNavigating, setIsNavigating }: NavigationScreenProps) {
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);
  const [amap, setAmap] = useState<any>(null);
  const [selectedLocation, setSelectedLocation] = useState<SearchResult | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [navigationStatus, setNavigationStatus] = useState<NavigationStatus | null>(null);
  const [userHeading, setUserHeading] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  // Keyboard following logic
  useEffect(() => {
    if (!window.visualViewport) return;

    const handleResize = () => {
      if (!window.visualViewport) return;
      const height = window.innerHeight - window.visualViewport.height;
      setKeyboardHeight(Math.max(0, height));
    };

    window.visualViewport.addEventListener('resize', handleResize);
    window.visualViewport.addEventListener('scroll', handleResize);
    return () => {
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('scroll', handleResize);
    };
  }, []);

  // Initialize AMap for search
  useEffect(() => {
    const key = import.meta.env.VITE_AMAP_KEY;
    const securityCode = import.meta.env.VITE_AMAP_SECURITY_CODE;

    if (key) {
      if (securityCode) {
        (window as any)._AMapSecurityConfig = { securityJsCode: securityCode };
      }

      AMapLoader.load({
        key: key,
        version: '2.0',
        plugins: ['AMap.AutoComplete', 'AMap.PlaceSearch'],
      }).then((instance) => {
        setAmap(instance);
      }).catch(err => console.error('AMap load err:', err));
    }
  }, []);

  // Debounced search logic
  useEffect(() => {
    if (!amap || !searchQuery || searchQuery.trim().length === 0) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      setIsSearchingApi(true);
      const autoComplete = new amap.Autocomplete({
        city: '全国'
      });

      autoComplete.search(searchQuery, (status: string, result: any) => {
        setIsSearchingApi(false);
        if (status === 'complete' && result.tips) {
          // Process tips into SearchResult format
          const formatted = result.tips
            .filter((tip: any) => tip.id) // Filter out items without ID
            .map((tip: any) => ({
              id: tip.id,
              name: tip.name,
              address: tip.address || tip.district,
              location: tip.location,
              // Distance calculation would ideally happen here if we had user location
              distance: (Math.random() * 5 + 0.5).toFixed(1) + 'km' // Mock distance for now
            }));
          setResults(formatted);
        } else {
          setResults([]);
        }
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, amap]);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background relative">
      {/* Background Content (Dimmed and blurred when searching) */}
      <motion.div 
        animate={{ 
          opacity: (isSearching && !isNavigating) ? 0.2 : 1, 
          scale: (isSearching && !isNavigating) ? 0.98 : 1,
          filter: (isSearching && !isNavigating) ? 'blur(8px)' : 'blur(0px)'
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col h-full pointer-events-auto"
        style={{ pointerEvents: isSearching ? 'none' : 'auto' }}
      >
        {/* Top Bar */}
        <AnimatePresence>
          {isNavigating ? (
            <motion.div
              layout
              initial={{ y: -100, opacity: 0 }}
              animate={{ 
                y: 0, 
                opacity: 1,
                width: isMinimized ? 72 : 'calc(100% - 48px)',
                height: isMinimized ? 72 : 'auto',
                padding: isMinimized ? 12 : 20,
              }}
              transition={{ 
                type: "spring", 
                stiffness: 400, 
                damping: 38,
                layout: { duration: 0.4 }
              }}
              exit={{ y: -100, opacity: 0 }}
              onClick={() => setIsMinimized(!isMinimized)}
              style={{ left: 24, right: 'auto' }}
              className="fixed top-6 z-50 bg-[#2d4a22] rounded-3xl border border-white/10 shadow-2xl flex items-center gap-6 overflow-hidden cursor-pointer"
            >
              {navigationStatus ? (
                <>
                  {/* Compass Section */}
                  <motion.div 
                    layout
                    animate={{ 
                      width: isMinimized ? 48 : 64, 
                      height: isMinimized ? 48 : 64 
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 38 }}
                    className="relative shrink-0 flex items-center justify-center"
                  >
                    {/* Compass Background */}
                    <div className="absolute inset-0 rounded-full border-2 border-white/20 bg-white/5" />
                    
                    {/* Phone Direction Pointer (Fixed pointing UP) */}
                    <div className="absolute w-1 h-3 bg-[#e8f3d6] rounded-full top-1" />
                    
                    {/* Step Direction Needle */}
                    <motion.div 
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{ rotate: (navigationStatus.stepBearing - userHeading + 360) % 360 }}
                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    >
                      <div className="relative w-0.5 pointer-events-none">
                        {/* Pointing Side (Long) */}
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-7 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
                        {/* Back Side (Short) */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2.5 bg-white/30 rounded-full" />
                      </div>
                    </motion.div>

                    {/* Compass HUD decoration */}
                    <div className="absolute inset-[15%] rounded-full border border-white/5 pointer-events-none" />
                  </motion.div>

                  {/* Instruction Section */}
                  <AnimatePresence mode="popLayout">
                    {!isMinimized && (
                      <motion.div 
                        initial={{ opacity: 0, x: -20, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, x: -20, filter: 'blur(4px)' }}
                        transition={{ duration: 0.2 }}
                        className="flex-1 min-w-0 pr-4"
                      >
                        <p className="text-[#e8f3d6]/60 text-[10px] font-black uppercase tracking-[0.2em] mb-1">导航指令</p>
                        <div className="flex flex-col">
                          <h3 className="font-bold text-[#e8f3d6] text-xl leading-tight truncate">
                            {navigationStatus.instruction || "正在更新..."}
                          </h3>
                          <p className="text-[#e8f3d6] font-medium text-sm opacity-80 mt-0.5">
                            剩余距离約 <span className="font-bold">{navigationStatus.distance}</span> 米
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* Loading State */
                <div className="flex-1 flex items-center gap-4 py-2">
                  <div className="w-10 h-10 rounded-full border-2 border-[#e8f3d6]/20 border-t-[#e8f3d6] animate-spin shrink-0" />
                  {!isMinimized && (
                    <div className="flex-1">
                      <p className="text-[#e8f3d6] font-bold text-lg">正在规划路线...</p>
                      <p className="text-[#e8f3d6]/40 text-xs uppercase tracking-widest font-black">请稍候</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.header 
              initial={{ y: -100 }}
              animate={{ y: 0 }}
              exit={{ y: -100 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 w-full z-50 bg-background flex justify-between items-center px-6 h-16"
            >
              <div className="flex items-center gap-3">
                <Compass className="w-6 h-6 text-primary" />
                <span className="font-bold text-lg text-on-surface">导航</span>
              </div>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Full Screen Map Area */}
        <section id="map-area" className="fixed inset-0 z-0 overflow-hidden">
          <MapContainer 
            destination={selectedLocation} 
            isNavigating={isNavigating} 
            onNavigationUpdate={(status) => setNavigationStatus(status)}
            onHeadingUpdate={(h) => setUserHeading(h)}
          />
        </section>

        {!isNavigating && (
          <main className="flex-grow pt-24 pb-48 overflow-y-auto no-scrollbar relative z-10 pointer-events-none">
            <div className="px-6 py-6 space-y-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              </motion.div>
            </div>
          </main>
        )}
      </motion.div>

      {/* Search Interaction Layer */}
      <AnimatePresence>
        {(isSearching && !isNavigating) ? (
          <div key="searching" className="fixed inset-0 z-[100] flex flex-col">
            {/* Overlay Shroud */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.15, duration: 0.4 } }}
              onClick={() => setIsSearching(false)}
              className="absolute inset-0 bg-black/15 backdrop-blur-[12px]"
            />

            {/* Top Bar Container */}
            <motion.div 
              layoutId="search-container"
              className="relative w-full pt-4 pb-3 px-6"
              transition={{ type: "spring", stiffness: 300, damping: 35 }}
              exit={{ 
                opacity: 0, 
                transition: { delay: 0.2, duration: 0.2 } 
              }}
            >
              <div className="flex items-center gap-3">
                <motion.button 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  onClick={() => {
                    if (selectedLocation) {
                      setSelectedLocation(null);
                    } else {
                      setIsSearching(false);
                    }
                  }}
                  className="w-16 h-16 rounded-full bg-[#2d4a22] flex items-center justify-center shrink-0"
                >
                  <ArrowLeft className="w-8 h-8 text-[#e8f3d6]" />
                </motion.button>
                <div className="flex-1 relative flex items-center">
                  <motion.div 
                    layoutId="search-icon-anim"
                    className="absolute left-4 z-10"
                  >
                    <Search className="w-6 h-6 text-[#e8f3d6]" />
                  </motion.div>
                  <motion.div layoutId="search-input-bg" className="w-full absolute inset-0">
                    <div className="w-full h-full bg-[#2d4a22] rounded-full border border-white/10" />
                  </motion.div>
                  <input 
                    ref={input => {
                      if (input && document.activeElement !== input) {
                        // Delay focus to prevent mobile keyboard from popping up *during* 
                        // the layoutId animation and breaking the viewport bounds
                        setTimeout(() => input.focus(), 400);
                      }
                    }}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (selectedLocation) setSelectedLocation(null);
                    }}
                    placeholder="输入目的地"
                    className="relative z-10 w-full h-16 pl-14 pr-6 bg-transparent border-none outline-none focus:ring-4 focus:ring-[#2d4a22]/30 text-[#e8f3d6] font-bold text-xl placeholder:text-[#e8f3d6]/50"
                  />
                </div>
              </div>
            </motion.div>

            {/* Search Results / Navigation Area */}
            <motion.div 
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="flex-1 overflow-y-auto no-scrollbar px-6 pb-20 relative z-10"
            >
              <AnimatePresence mode="wait">
                {selectedLocation ? (
                  <motion.div
                    key="nav-mode"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col h-full"
                  >
                    {/* Selected Location Banner (Now inside scrollable area but at top) */}
                    <motion.div
                      layoutId={selectedLocation.id}
                      onClick={() => setSelectedLocation(null)}
                      className="mt-0 bg-[#2d4a22] rounded-3xl p-6 border border-white/10 flex items-center justify-between shadow-2xl cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <div className="flex-1 min-w-0 pointer-events-none">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="w-4 h-4 text-[#e8f3d6]/60" />
                          <span className="text-[#e8f3d6]/60 text-xs font-bold uppercase tracking-widest">目的地</span>
                        </div>
                        <h4 className="font-bold text-[#e8f3d6] text-2xl truncate">{selectedLocation.name}</h4>
                        <p className="text-[#e8f3d6]/60 text-sm font-medium truncate">{selectedLocation.address}</p>
                      </div>
                    </motion.div>
                  </motion.div>
                ) : results.length > 0 ? (
                  <motion.div 
                    key="results-list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-4"
                  >
                    {results.map((item, idx) => (
                      <motion.div 
                        key={item.id}
                        layoutId={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white/90 backdrop-blur-lg rounded-2xl p-5 shadow-xl border border-white/40 flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
                        onClick={() => {
                          setSelectedLocation(item);
                          setSearchQuery(item.name);
                        }}
                      >
                        <div className="w-12 h-12 rounded-xl bg-[#2d4a22]/10 flex items-center justify-center shrink-0">
                          <MapPin className="w-6 h-6 text-[#2d4a22]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-[#2d4a22] text-lg leading-tight truncate">{item.name}</h4>
                          <p className="text-sm text-[#2d4a22]/60 font-medium truncate">{item.address}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-[#2d4a22]">{item.distance}</p>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#2d4a22]/40">距离</p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                ) : searchQuery.trim() !== '' && !isSearchingApi ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20"
                  >
                    <p className="text-white/60 font-bold">未找到相关地点</p>
                  </motion.div>
                ) : isSearchingApi ? (
                   <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20"
                  >
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-white/60 font-bold">搜索中...</p>
                  </motion.div>
                ) : (
                  null
                )}
              </AnimatePresence>
            </motion.div>

          </div>
        ) : (!isSearching && !isNavigating) ? (
          /* Bottom Trigger */
          <motion.div 
            key="trigger" 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-18 left-0 w-full px-6 py-4 z-40"
          >
            <motion.div 
              layoutId="search-container"
              className="w-full h-18 overflow-hidden flex items-center justify-center"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedLocation(null);
                  setIsSearching(true);
                }}
                className="w-full h-16 px-8 flex items-center gap-4 active:scale-[0.98] transition-all relative"
              >
                <motion.div layoutId="search-input-bg" className="absolute inset-0 bg-[#2d4a22] rounded-full border border-white/10" />
                <motion.div layoutId="search-icon-anim" className="shrink-0 z-10">
                  <Search className="w-6 h-6 text-[#e8f3d6]" />
                </motion.div>
                <span className="flex-1 text-left text-[#e8f3d6] font-bold text-lg z-10 relative">输入目的地</span>
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Unified Action Button (Start / Terminate) */}
      <AnimatePresence>
        {(isNavigating || (isSearching && selectedLocation)) && (
          <motion.div
            key="action-button-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 left-0 w-full px-6 pb-4 z-[200] pointer-events-auto"
            style={{ 
              transform: `translateY(-${keyboardHeight}px)`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            <button 
              onClick={() => {
                if (isNavigating) {
                  setIsNavigating(false);
                  setIsSearching(false);
                  setSelectedLocation(null);
                  setSearchQuery('');
                } else {
                  setIsNavigating(true);
                  setIsSearching(false);
                }
              }}
              className={`w-full h-16 rounded-full border border-white/10 font-bold text-xl shadow-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 ${
                isNavigating ? 'bg-[#801a1a] text-white' : 'bg-[#2d4a22] text-[#e8f3d6]'
              }`}
            >
              {isNavigating ? (
                <>
                  <div className="w-6 h-6 rounded-sm bg-white shrink-0" />
                  终止导航
                </>
              ) : (
                <>
                  <Navigation className="w-6 h-6 fill-current" />
                  开始导航
                </>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
