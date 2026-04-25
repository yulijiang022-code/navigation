import { ArrowLeft, Navigation, Check, Sun, Moon } from 'lucide-react';
import { ScreenId } from '../types.ts';
import { useState } from 'react';

interface AppearanceScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

export default function AppearanceScreen({ navigateTo }: AppearanceScreenProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [accent, setAccent] = useState('green');
  const [fontSize, setFontSize] = useState(2);

  const colors = [
    { name: 'green', hex: '#377214' },
    { name: 'blue', hex: '#1A73E8' },
    { name: 'pink', hex: '#E91E63' },
    { name: 'purple', hex: '#9C27B0' },
    { name: 'orange', hex: '#FF9800' },
    { name: 'teal', hex: '#009688' }
  ];

  const sizes = ['0.75rem', '0.875rem', '1rem', '1.25rem', '1.5rem'];

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto no-scrollbar pb-10">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md px-6 py-4 flex items-center">
        <button 
          onClick={() => navigateTo('settings', 'push_back')}
          className="p-2 -ml-2 text-primary hover:bg-surface-container transition-colors rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="sr-only">arrow_back</span>
        </button>
        <h1 className="flex-1 text-center font-bold text-lg text-on-surface mr-6">外观</h1>
      </header>

      <main className="px-6 py-6 space-y-10 max-w-2xl mx-auto w-full">
        {/* Live Preview */}
        <section>
          <h2 className="text-on-surface font-bold text-xl tracking-tight mb-4 px-2">实时预览</h2>
          <div className={`relative overflow-hidden rounded-3xl h-64 shadow-xl transition-colors duration-500 ${theme === 'dark' ? 'bg-[#1c1d00]' : 'bg-surface-container-highest'}`}>
            <img 
              src="https://picsum.photos/seed/nav/600/400" 
              alt="Map Preview" 
              className={`w-full h-full object-cover opacity-80 mix-blend-multiply transition-all ${theme === 'dark' ? 'brightness-50 grayscale contrast-125' : 'brightness-110 grayscale'}`}
              referrerPolicy="no-referrer"
            />
            
            {/* Floating Glass Card */}
            <div className="absolute bottom-6 left-6 right-6 backdrop-blur-xl bg-white/70 p-5 rounded-2xl flex items-center justify-between border border-white/20">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: colors.find(c => c.name === accent)?.hex }}
                >
                  <Navigation className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">即将转向</p>
                  <p className="text-on-surface text-lg font-extrabold leading-tight">250米 • 公园大道</p>
                </div>
              </div>
              <div className="text-right">
                <p 
                  className="text-2xl font-black"
                  style={{ color: colors.find(c => c.name === accent)?.hex }}
                >
                  12:45
                </p>
                <p className="text-on-surface-variant text-[10px] font-bold lowercase">到达时间</p>
              </div>
            </div>
          </div>
        </section>

        {/* Theme Selection */}
        <section>
          <h2 className="font-bold tracking-tight mb-4 px-2 text-lg text-on-surface-variant">主题模式</h2>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border-2 transition-all text-left space-y-4 ${theme === 'light' ? 'border-primary bg-surface-container-lowest shadow-lg' : 'border-transparent bg-surface-container-low'}`}
            >
              <div className="aspect-[4/3] rounded-lg bg-surface-container relative overflow-hidden">
                <div className="absolute top-4 left-4 w-2/3 h-2 bg-on-surface/10 rounded-full"></div>
                {theme === 'light' && (
                  <div className="absolute bottom-4 right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold">浅色模式</span>
                <Sun className="w-5 h-5 text-primary" />
              </div>
            </button>

            <button 
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border-2 transition-all text-left space-y-4 ${theme === 'dark' ? 'border-primary bg-surface-container-highest shadow-lg' : 'border-transparent bg-surface-container-low'}`}
            >
              <div className="aspect-[4/3] rounded-lg bg-inverse-surface relative overflow-hidden">
                <div className="absolute top-4 left-4 w-2/3 h-2 bg-white/10 rounded-full"></div>
                {theme === 'dark' && (
                  <div className="absolute bottom-4 right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold">深色模式</span>
                <Moon className="w-5 h-5 text-on-surface-variant" />
              </div>
            </button>
          </div>
        </section>

        {/* Accent Color */}
        <section>
          <h2 className="font-bold tracking-tight mb-4 px-2 text-lg text-on-surface-variant">主题色</h2>
          <div className="bg-surface-container p-6 rounded-xl">
            <div className="flex flex-wrap gap-4 justify-center">
              {colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setAccent(c.name)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-12 h-12 rounded-full cursor-pointer transition-all active:scale-90 flex items-center justify-center text-white ring-offset-2 ${accent === c.name ? 'ring-4 ring-primary/20 scale-110' : 'hover:scale-105'}`}
                >
                  {accent === c.name && <Check className="w-5 h-5" />}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Typography Scale */}
        <section>
          <h2 className="text-on-surface font-bold text-xl tracking-tight mb-4 px-2">字体大小</h2>
          <div className="bg-surface-container-high p-8 rounded-xl space-y-6">
            <div className="flex items-center justify-between px-2 text-on-surface-variant font-medium text-sm">
              <span>较小</span>
              <span>较大</span>
            </div>
            <div className="relative flex items-center h-8">
               <input 
                type="range" 
                min="0" 
                max="4" 
                step="1" 
                value={fontSize} 
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full h-2 bg-on-surface/10 rounded-lg appearance-none cursor-pointer accent-primary"
               />
            </div>
            <div className="bg-surface-container-lowest p-4 rounded-xl shadow-sm text-center">
              <p 
                className="text-on-surface font-medium transition-all duration-200" 
                style={{ fontSize: sizes[fontSize] }}
              >
                选择适合的文字大小。
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
