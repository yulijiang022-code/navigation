import { Bookmark, Map, Settings as SettingsIcon } from 'lucide-react';
import { ScreenId } from '../types.ts';

interface BottomNavProps {
  currentScreen: ScreenId;
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

export default function BottomNav({ currentScreen, navigateTo }: BottomNavProps) {
  const tabs = [
    { id: 'saved-places', label: '收藏', icon: Bookmark },
    { id: 'navigation', label: '导航', icon: Map },
    { id: 'settings', label: '设置', icon: SettingsIcon },
  ];

  return (
    <nav 
      id="bottom-nav"
      className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-surface-container-highest/85 backdrop-blur-xl rounded-t-[32px] pb-safe"
    >
      {tabs.map((tab) => {
        const isActive = currentScreen === tab.id;
        const Icon = tab.icon;
        
        return (
            <a
              key={tab.id}
              href="#"
              id={`nav-tab-${tab.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(tab.id as ScreenId);
              }}
              className={`flex flex-col items-center justify-center transition-all duration-300 active:scale-95 px-6 py-2 rounded-[24px] ${
                isActive 
                  ? 'bg-surface-container-lowest/90 text-primary shadow-sm' 
                  : 'text-on-surface opacity-70 hover:bg-surface/50'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
              <span className="text-[12px] font-semibold mt-1">{tab.label}</span>
            </a>
        );
      })}
    </nav>
  );
}
