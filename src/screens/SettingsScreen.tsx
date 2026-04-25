import { User, Palette, Settings as SettingsIcon, Smartphone, Info, ChevronRight, TrendingUp } from 'lucide-react';
import { ScreenId } from '../types.ts';
import { motion } from 'motion/react';

interface SettingsScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

export default function SettingsScreen({ navigateTo }: SettingsScreenProps) {
  const menuItems = [
    { id: 'account', label: '账户', icon: User },
    { id: 'appearance', label: '外观', icon: Palette },
    { id: 'general', label: '通用', icon: SettingsIcon },
    { id: 'connect', label: '设备连接', icon: Smartphone },
    { id: 'about', label: '关于应用', icon: Info, extra: 'v2.4.0' }
  ];

  return (
    <div className="flex flex-col h-full bg-background">
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed top-0 w-full z-10 bg-background flex items-center px-6 h-16"
      >
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-primary" />
          <h1 className="font-bold text-lg text-on-surface">设置</h1>
        </div>
      </motion.header>

      <main className="px-6 pt-24 pb-32 overflow-y-auto no-scrollbar space-y-8">
        {/* Settings List */}
        <section className="bg-surface-container-low rounded-[28px] p-2 space-y-1">
          {menuItems.map((item) => (
            <a
              key={item.id}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (['account', 'appearance', 'connect', 'about'].includes(item.id)) {
                  navigateTo(item.id as ScreenId, 'push');
                }
              }}
              className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-surface-container-high transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-surface-container-lowest text-primary shadow-sm border border-on-surface/5">
                  <item.icon className="w-6 h-6" />
                </div>
                <span className="text-lg font-semibold">{item.label}</span>
              </div>
              <div className="flex items-center gap-3">
                {item.extra && <span className="text-sm text-on-surface-variant">{item.extra}</span>}
                <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </section>

        {/* Vision Impaired Care Card */}
        <section>
          <div className="relative h-56 rounded-[32px] overflow-hidden bg-primary-dim p-8 flex flex-col justify-end group shadow-lg shadow-primary-dim/20">
            <div className="absolute inset-0 opacity-40">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/2/20/Guide_dog.jpg" 
                alt="Guide Dog Support" 
                className="w-full h-full object-cover grayscale brightness-125 transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative z-10">
              <h4 className="text-white text-xl font-bold">关爱视障</h4>
              <p className="text-white/80">致力于为视障人士提供无障碍导航服务</p>
              <button className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white font-semibold text-sm hover:bg-white/30 transition-colors">
                了解详情 
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
