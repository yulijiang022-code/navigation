import { useState, useRef, useEffect } from 'react';
import { Bookmark, Search, Plus, Coffee, Home, Briefcase, Trees, MoreVertical, X, MapPin, Heart, Utensils, Move, Trash2, Edit3, ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine, Loader2 } from 'lucide-react';
import { ScreenId } from '../types.ts';
import { motion, AnimatePresence } from 'motion/react';
import AMapLoader from '@amap/amap-jsapi-loader';

interface SavedPlacesScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

interface ApiResult {
  id: string;
  name: string;
  address: string;
  location: any;
}

export default function SavedPlacesScreen({ navigateTo }: SavedPlacesScreenProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPlaceName, setNewPlaceName] = useState('');
  const [newPlaceType, setNewPlaceType] = useState('home');
  const [locationSearchQuery, setLocationSearchQuery] = useState('');

  const [amap, setAmap] = useState<any>(null);
  const [apiResults, setApiResults] = useState<ApiResult[]>([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);

  const [modalApiResults, setModalApiResults] = useState<ApiResult[]>([]);
  const [isSearchingModalApi, setIsSearchingModalApi] = useState(false);

  const [places, setPlaces] = useState([
    { title: '晨曦咖啡馆', address: '上海市静安区南京西路 1266 号', icon: Coffee },
    { title: '回家', address: '浦东新区张江高科技园区 350 号', icon: Home },
    { title: '公司', address: '徐汇区虹桥路 1 号港汇中心', icon: Briefcase }
  ]);

  // Sync Search Logic
  const localResults = places.filter(place => 
    place.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    place.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Initialize AMap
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
        plugins: ['AMap.AutoComplete'],
      }).then((instance) => {
        setAmap(instance);
      }).catch(err => console.error('AMap load err:', err));
    }
  }, []);

  // API Search Logic
  useEffect(() => {
    if (!amap || !searchQuery || searchQuery.trim().length === 0) {
      setApiResults([]);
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
          const formatted = result.tips
            .filter((tip: any) => tip.id)
            .map((tip: any) => ({
              id: tip.id,
              name: tip.name,
              address: tip.address || tip.district,
              location: tip.location,
            }));
          setApiResults(formatted);
        } else {
          setApiResults([]);
        }
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, amap]);

  // Modal API Search Logic
  useEffect(() => {
    if (!amap || !locationSearchQuery || typeof locationSearchQuery !== 'string' || locationSearchQuery.trim().length === 0) {
      setModalApiResults([]);
      return;
    }

    const timer = setTimeout(() => {
      setIsSearchingModalApi(true);
      const autoComplete = new amap.Autocomplete({
        city: '全国'
      });

      autoComplete.search(locationSearchQuery, (status: string, result: any) => {
        setIsSearchingModalApi(false);
        if (status === 'complete' && result.tips) {
          const formatted = result.tips
            .filter((tip: any) => tip.id)
            .map((tip: any) => ({
              id: tip.id,
              name: tip.name,
              address: tip.address || tip.district,
              location: tip.location,
            }));
          setModalApiResults(formatted);
        } else {
          setModalApiResults([]);
        }
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [locationSearchQuery, amap]);

  const categories = [
    { id: 'home', label: '住宅', icon: Home },
    { id: 'work', label: '办公', icon: Briefcase },
    { id: 'food', label: '餐饮', icon: Utensils },
    { id: 'fav', label: '收藏', icon: Heart },
  ];

  const [activeMenuIndex, setActiveMenuIndex] = useState<number | null>(null);

  const handleAddPlace = () => {
    if (!newPlaceName || !locationSearchQuery) return;

    const selectedCategory = categories.find(c => c.id === newPlaceType);
    const newPlace = {
      title: newPlaceName,
      address: locationSearchQuery,
      icon: selectedCategory ? selectedCategory.icon : Home
    };

    setPlaces([newPlace, ...places]);
    
    // Reset and Close
    setIsAddModalOpen(false);
    setNewPlaceName('');
    setLocationSearchQuery('');
    setNewPlaceType('home');
  };

  const handleDeletePlace = (index: number) => {
    setPlaces(places.filter((_, i) => i !== index));
    setActiveMenuIndex(null);
  };

  const handleMovePlace = (index: number, direction: 'up' | 'down' | 'top' | 'bottom') => {
    if (index < 0 || index >= places.length) return;
    
    const newPlaces = [...places];
    const [item] = newPlaces.splice(index, 1);
    
    if (direction === 'up' && index > 0) {
      newPlaces.splice(index - 1, 0, item);
    } else if (direction === 'down' && index < places.length - 1) {
      newPlaces.splice(index + 1, 0, item);
    } else if (direction === 'top') {
      newPlaces.unshift(item);
    } else if (direction === 'bottom') {
      newPlaces.push(item);
    } else {
      // Restore if no valid move (e.g. up at index 0)
      newPlaces.splice(index, 0, item);
    }
    
    setPlaces(newPlaces);
    setActiveMenuIndex(null);
  };

  // Close menu on scroll or click outside
  useEffect(() => {
    const handleClose = () => setActiveMenuIndex(null);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  return (
    <div className="flex flex-col h-full bg-background" onClick={() => setActiveMenuIndex(null)}>
      {/* Top Bar */}
      <header className="fixed top-0 w-full z-40 bg-background flex items-center px-6 h-16 border-b border-outline/5 transition-all">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-3">
            <Bookmark className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg text-on-surface">收藏</span>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setIsSearchOpen(!isSearchOpen);
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors active:scale-95 relative overflow-hidden"
          >
            <motion.div
              animate={{ 
                y: isSearchOpen ? 40 : 0,
                opacity: isSearchOpen ? 0 : 1
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <Search className="w-5 h-5 text-on-surface" />
            </motion.div>
            {isSearchOpen && (
              <motion.div
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <X className="w-5 h-5 text-primary" />
              </motion.div>
            )}
          </button>
        </div>

        {/* Dropdown Search Box */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -64 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -64 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute left-0 right-0 top-16 px-6 py-4 bg-background z-30 border-b border-outline/5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative flex items-center w-full shadow-lg">
                <div className="absolute left-6 z-10 pointer-events-none">
                  <Search className="w-6 h-6 text-[#e8f3d6]" />
                </div>
                <div className="w-full absolute inset-0 bg-[#2D4A22] rounded-full border border-white/10" />
                <input 
                  autoFocus
                  type="text"
                  placeholder="搜索地名或地址..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="relative z-10 w-full h-16 pl-16 pr-12 bg-transparent border-none outline-none focus:ring-4 focus:ring-[#2d4a22]/30 text-[#e8f3d6] font-bold text-xl placeholder:text-[#e8f3d6]/40"
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsSearchOpen(false);
                  }}
                />
                {searchQuery && (
                   <button 
                     onClick={() => setSearchQuery('')}
                     className="absolute right-4 z-20 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                   >
                     <X className="w-4 h-4 text-[#e8f3d6]" />
                   </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <motion.main 
        animate={{ paddingTop: isSearchOpen ? '160px' : '80px' }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="flex-1 px-6 pb-48 overflow-y-auto no-scrollbar relative"
      >
        <div className="flex flex-col gap-6">
          <AnimatePresence mode="popLayout">
            {/* API Search Results Area */}
            {searchQuery.trim() !== '' && (isSearchingApi || apiResults.length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">全网地点建议</h2>
                  {isSearchingApi && <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />}
                </div>
                <div className="flex flex-col gap-2">
                  {apiResults.map((result) => (
                    <motion.div 
                      key={result.id}
                      onClick={() => {
                        setNewPlaceName(result.name);
                        setLocationSearchQuery(String(result.address || ''));
                        setIsAddModalOpen(true);
                      }}
                      className="flex items-center gap-4 p-3 bg-primary/5 rounded-xl border border-primary/10 hover:bg-primary/10 transition-colors cursor-pointer active:scale-[0.98]"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-on-surface truncate">{result.name}</h4>
                        <p className="text-[10px] text-on-surface-variant/70 truncate">{result.address}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Local Saved Places */}
            {(searchQuery.trim() === '' || localResults.length > 0) ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                {searchQuery.trim() !== '' && (
                  <h2 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">已收藏地点</h2>
                )}
                <div className="flex flex-col gap-3">
                  {localResults.map((place, idx) => (
                    <motion.div 
                      key={place.title + place.address}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      layout
                      className="relative flex items-center gap-4 p-4 bg-surface-container-high rounded-lg hover:bg-surface-variant transition-colors cursor-pointer group shadow-sm border border-outline/5"
                    >
                      <div className="w-12 h-12 flex-shrink-0 rounded-lg bg-surface-container-lowest flex items-center justify-center shadow-sm">
                        <place.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-on-surface truncate">{place.title}</h3>
                        <p className="text-xs text-on-surface-variant truncate">{place.address}</p>
                      </div>
                      <div className="relative">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuIndex(activeMenuIndex === idx ? null : idx);
                          }}
                          className={`p-2 -mr-2 text-on-surface-variant transition-all active:scale-90 rounded-full hover:bg-surface-container-highest ${activeMenuIndex === idx ? 'bg-primary/10 text-primary opacity-100' : 'opacity-40 group-hover:opacity-100'}`}
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>

                        <AnimatePresence>
                          {activeMenuIndex === idx && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.9, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9, y: -10 }}
                              className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-2xl border border-outline-variant/30 z-[60] overflow-hidden"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex flex-col py-1.5">
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-30 disabled:hover:bg-transparent w-full text-left"
                                  onClick={() => handleMovePlace(places.indexOf(place), 'top')}
                                  disabled={places.indexOf(place) === 0}
                                >
                                  <ArrowUpToLine className="w-3.5 h-3.5 text-primary" />
                                  移动到顶部
                                </button>
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-30 disabled:hover:bg-transparent w-full text-left"
                                  onClick={() => handleMovePlace(places.indexOf(place), 'up')}
                                  disabled={places.indexOf(place) === 0}
                                >
                                  <ArrowUp className="w-3.5 h-3.5 text-primary" />
                                  向上移动
                                </button>
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-30 disabled:hover:bg-transparent w-full text-left"
                                  onClick={() => handleMovePlace(places.indexOf(place), 'down')}
                                  disabled={places.indexOf(place) === places.length - 1}
                                >
                                  <ArrowDown className="w-3.5 h-3.5 text-primary" />
                                  向下移动
                                </button>
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant transition-colors disabled:opacity-30 disabled:hover:bg-transparent w-full text-left"
                                  onClick={() => handleMovePlace(places.indexOf(place), 'bottom')}
                                  disabled={places.indexOf(place) === places.length - 1}
                                >
                                  <ArrowDownToLine className="w-3.5 h-3.5 text-primary" />
                                  移动到底部
                                </button>
                                <div className="h-px bg-outline-variant/10 my-1 mx-2" />
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-on-surface hover:bg-surface-variant transition-colors w-full text-left"
                                  onClick={() => setActiveMenuIndex(null)}
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-secondary" />
                                  修改
                                </button>
                                <div className="h-px bg-outline-variant/10 my-1 mx-2" />
                                <button 
                                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-error hover:bg-error/10 transition-colors w-full text-left"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeletePlace(places.indexOf(place));
                                  }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  删除
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : (searchQuery.trim() !== '' && !isSearchingApi && apiResults.length === 0) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <p className="text-on-surface-variant/60 font-medium">未找到匹配的结果</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.main>

      {/* Add Location Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 z-[100] bg-on-surface/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 w-full p-4 z-[110]"
            >
              <div className="bg-surface-container-lowest rounded-3xl shadow-2xl p-6 max-w-lg mx-auto border border-outline-variant/20">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-on-surface">添加新地点</h2>
                  <button onClick={() => setIsAddModalOpen(false)} className="text-on-surface-variant hover:text-on-surface p-1">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Name Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">地点名称</label>
                    <input 
                      type="text" 
                      value={newPlaceName}
                      onChange={(e) => setNewPlaceName(e.target.value)}
                      placeholder="例如：我的秘密花园" 
                      className="w-full px-4 py-3 bg-surface-container rounded-xl border-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-on-surface-variant/50 font-medium"
                    />
                  </div>

                  {/* Location Search Input */}
                  <div className="space-y-1.5 relative">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">地点位置</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5" />
                      <input 
                        type="text" 
                        value={locationSearchQuery}
                        onChange={(e) => {
                          setLocationSearchQuery(e.target.value);
                        }}
                        placeholder="搜索地址或地标" 
                        className="w-full pl-11 pr-4 py-3 bg-surface-container rounded-xl border-none focus:ring-2 focus:ring-primary text-on-surface placeholder:text-on-surface-variant/50 font-medium"
                      />
                      {isSearchingModalApi && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Loader2 className="w-4 h-4 text-primary animate-spin" />
                        </div>
                      )}
                    </div>

                    {/* Modal Search Results Popup */}
                    <AnimatePresence>
                      {typeof locationSearchQuery === 'string' && locationSearchQuery.trim() !== '' && modalApiResults.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-outline-variant/30 z-[120] max-h-60 overflow-y-auto no-scrollbar"
                        >
                          <div className="p-2 space-y-1">
                            {modalApiResults.map((result) => (
                              <button
                                key={result.id}
                                onClick={() => {
                                  setLocationSearchQuery(String(result.address || ''));
                                  if (!newPlaceName) setNewPlaceName(result.name);
                                  setModalApiResults([]);
                                }}
                                className="w-full flex flex-col items-start gap-0.5 p-3 rounded-xl hover:bg-surface-variant transition-colors text-left"
                              >
                                <span className="font-bold text-sm text-on-surface line-clamp-1">{result.name}</span>
                                <span className="text-[10px] text-on-surface-variant line-clamp-1">{result.address}</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">地点类型</label>
                    <div className="grid grid-cols-4 gap-2">
                      {categories.map((cat) => (
                        <button 
                          key={cat.id}
                          onClick={() => setNewPlaceType(cat.id)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-200 ${
                            newPlaceType === cat.id 
                              ? 'bg-primary/10 border-2 border-primary text-primary' 
                              : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant border-2 border-transparent'
                          }`}
                        >
                          <cat.icon className="w-5 h-5" />
                          <span className="text-[10px] font-bold">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add Button */}
                  <button 
                    onClick={handleAddPlace}
                    disabled={!newPlaceName || !locationSearchQuery}
                    className="w-full py-4 mt-4 bg-gradient-to-br from-primary to-primary-dim text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                  >
                    添加地点
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FAB */}
      <button 
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-28 right-6 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-dim text-white shadow-xl flex items-center justify-center z-50 transition-transform active:scale-90 shadow-primary/30"
      >
        <Plus className="w-8 h-8" />
      </button>
    </div>
  );
}
