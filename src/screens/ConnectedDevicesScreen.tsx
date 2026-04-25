import { ArrowLeft, Smartphone, Car, Watch, Tablet, ChevronRight, Plus, Link, X, Cpu, AppWindow } from 'lucide-react';
import { ScreenId } from '../types.ts';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ConnectedDevicesScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

type Device = {
  name: string;
  status: string;
  icon: any;
  active: boolean;
  image?: string;
};

export default function ConnectedDevicesScreen({ navigateTo }: ConnectedDevicesScreenProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const [devices, setDevices] = useState<Device[]>([
    { name: 'iPhone 15 Pro', status: '已连接', icon: Smartphone, active: true, image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=400' },
    { name: 'Tesla Model Y', status: '已连接', icon: Car, active: true, image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=400' },
    { name: 'Pixel Watch 2', status: '未连接', icon: Watch, active: false, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=400' },
    { name: 'iPad Air', status: '已连接', icon: Tablet, active: true, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400' }
  ]);

  useEffect(() => {
    if (selectedDevice && !selectedDevice.active) {
      const timer = setTimeout(() => {
        setDevices(prev => prev.map(d => 
          d.name === selectedDevice.name ? { ...d, active: true, status: '已连接' } : d
        ));
        setSelectedDevice(prev => prev ? { ...prev, active: true, status: '已连接' } : null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [selectedDevice]);

  const availableDevices = [
    { name: 'Eco-Smart Hub', icon: Cpu, type: 'hub' },
    { name: 'Leaf Speaker', icon: AppWindow, type: 'speaker' },
    { name: 'Green Band 2', icon: Watch, type: 'watch' }
  ];

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto no-scrollbar pb-10">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md px-6 py-4 flex items-center border-b border-surface-container-low">
        <button 
          onClick={() => navigateTo('settings', 'push_back')}
          className="p-2 -ml-2 text-primary hover:bg-surface-container transition-colors rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="sr-only">arrow_back</span>
        </button>
        <h1 className="flex-1 text-center font-bold text-lg text-on-surface mr-6">设备连接</h1>
      </header>

      <main className="max-w-xl mx-auto px-6 pt-8 space-y-8 w-full">
        {/* Hero Card */}
        <section className="relative h-64 rounded-xl overflow-hidden shadow-lg group">
          <img 
            src="https://picsum.photos/seed/devices/600/400" 
            alt="Devices" 
            className="absolute inset-0 h-full w-full object-cover grayscale transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          <div className="absolute bottom-6 left-6 right-6">
            <p className="text-white font-bold text-2xl leading-tight">连接设备体验更多功能</p>
          </div>
        </section>

        {/* Device List */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-on-surface">我的设备</h2>
          <div className="space-y-3">
            {devices.map((device, idx) => (
              <div 
                key={idx} 
                onClick={() => setSelectedDevice(device)}
                className="group bg-surface-container-low hover:bg-surface-container-high transition-colors p-4 rounded-xl flex items-center justify-between shadow-sm cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-surface-container-lowest rounded-xl flex items-center justify-center shadow-sm">
                    <device.icon className="w-6 h-6 text-on-surface-variant" />
                  </div>
                  <div>
                    <h4 className="font-bold text-on-surface">{device.name}</h4>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`w-2 h-2 rounded-full ${device.active ? 'bg-primary' : 'bg-outline'}`} />
                      <span className="text-xs font-medium text-on-surface-variant">{device.status}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
              </div>
            ))}
          </div>
        </section>

        {/* Add Button */}
        <section className="pb-8">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-gradient-to-br from-primary to-primary-dim text-white p-6 rounded-xl flex items-center justify-center gap-3 shadow-lg hover:shadow-primary/30 active:scale-[0.98] transition-all"
          >
            <Plus className="w-6 h-6" />
            <span className="font-bold">添加新设备</span>
          </button>
        </section>
      </main>

      {/* Add Device Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[70] p-4 flex justify-center"
            >
              <div className="bg-surface w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl border border-white/20">
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-on-surface">可用设备</h3>
                    <button 
                      onClick={() => setIsModalOpen(false)}
                      className="p-2 hover:bg-surface-container rounded-full transition-colors text-on-surface-variant"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {availableDevices.map((device, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-surface-container-low rounded-2xl border border-on-surface/5">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${idx === 0 ? 'bg-primary-container text-on-primary-container' : idx === 1 ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-highest text-primary'}`}>
                            <device.icon className="w-6 h-6" />
                          </div>
                          <p className="font-bold text-on-surface">{device.name}</p>
                        </div>
                        <button className="w-10 h-10 flex items-center justify-center bg-primary/10 text-primary rounded-full hover:bg-primary/20 active:scale-95 transition-all">
                          <Link className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button className="w-full py-4 text-primary font-bold text-sm border-2 border-primary/20 rounded-xl hover:bg-primary/5 transition-colors">
                    搜索更多设备
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Device Details Modal */}
      <AnimatePresence>
        {selectedDevice && (
          <>
             <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDevice(null)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[70] p-4 flex justify-center"
            >
              <div className="bg-surface w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl border border-white/20">
                <div className="relative h-64 bg-surface-container flex flex-col items-center justify-center p-6">
                  {selectedDevice.image ? (
                    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-lg">
                      <img src={selectedDevice.image} alt={selectedDevice.name} className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 border border-black/10 rounded-2xl pointer-events-none" />
                    </div>
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-surface shadow-xl flex items-center justify-center relative z-10">
                      <selectedDevice.icon className="w-16 h-16 text-primary" />
                    </div>
                  )}
                  <button 
                    onClick={() => setSelectedDevice(null)}
                    className="absolute top-4 right-4 p-2 bg-black/10 backdrop-blur-md hover:bg-black/20 rounded-full transition-colors text-on-surface z-10"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="p-8 pt-6 flex flex-col items-center text-center space-y-4">
                  <div>
                    <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">
                      {selectedDevice.name}
                    </h2>
                    <div className="flex items-center justify-center gap-2">
                       <span className={`flex w-3 h-3 rounded-full relative ${selectedDevice.active ? 'bg-primary' : 'bg-orange-500'}`}>
                         {selectedDevice.active ? (
                           <span className="animate-ping absolute inset-0 rounded-full bg-primary opacity-75"></span>
                         ) : (
                           <span className="animate-pulse absolute inset-0 rounded-full bg-orange-500 opacity-75"></span>
                         )}
                       </span>
                       <span className="font-bold text-on-surface-variant uppercase tracking-wider text-sm">
                         {selectedDevice.active ? '已连接' : '正在连接...'}
                       </span>
                    </div>
                  </div>
                  

                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

