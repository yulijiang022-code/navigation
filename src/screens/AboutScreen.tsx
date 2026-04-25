import { ArrowLeft, Compass, Star, Gavel, Shield, FileText, Globe, ExternalLink, Heart, ChevronRight } from 'lucide-react';
import { ScreenId } from '../types.ts';

interface AboutScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

export default function AboutScreen({ navigateTo }: AboutScreenProps) {
  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto no-scrollbar pb-10">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md px-6 py-4 flex items-center">
        <button 
          onClick={() => navigateTo('settings', 'push_back')}
          className="p-2 -ml-2 text-primary hover:bg-surface-container transition-colors rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="sr-only">arrow_back</span>
        </button>
        <h1 className="flex-1 text-center font-bold text-lg text-on-surface mr-6">关于应用</h1>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8 space-y-12 w-full">
        {/* Hero Branding */}
        <section className="flex flex-col items-center text-center space-y-4">
          <div className="relative w-32 h-32 rounded-[40px] shadow-xl flex items-center justify-center overflow-hidden bg-white">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)]"></div>
            <Compass className="w-16 h-16 text-primary fill-current" />
          </div>
          <div className="space-y-1">
            <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">EcoWay</h2>
            <p className="text-on-surface-variant font-medium bg-surface-container px-4 py-1 rounded-full text-sm inline-block">v2.4.0</p>
          </div>
        </section>

        {/* Mission Statement */}
        <section className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-[32px] blur opacity-25"></div>
          <div className="relative bg-surface-container-low rounded-[32px] p-8 space-y-4 border border-white/40">
            <div className="flex items-center gap-2 text-primary">
              <Star className="w-5 h-5 fill-current" />
              <span className="text-xs font-bold tracking-widest uppercase">我们的使命</span>
            </div>
            <p className="text-xl leading-relaxed font-medium text-on-surface">
              EcoWay 致力于让每一次旅程都更加无障碍。我们专注于为视障人士提供精准的导航服务与关爱支持。
            </p>
          </div>
        </section>

        {/* Links */}
        <section className="space-y-3">
          <h3 className="px-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant opacity-60">
            信息与法律
          </h3>
          <div className="bg-surface-container rounded-[24px] overflow-hidden shadow-sm">
            {[
              { label: '服务条款', icon: Gavel },
              { label: '隐私政策', icon: Shield },
              { label: '开源许可', icon: FileText },
              { label: '官方网站', icon: Globe, external: true }
            ].map((link, idx) => (
              <button 
                key={idx}
                className={`w-full flex items-center justify-between p-5 hover:bg-surface-container-high transition-colors group ${idx !== 0 ? 'border-t border-on-surface-variant/5' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                    <link.icon className="w-5 h-5" />
                  </div>
                  <span className="font-semibold text-on-surface">{link.label}</span>
                </div>
                {link.external ? (
                  <ExternalLink className="w-5 h-5 text-on-surface-variant opacity-60" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-on-surface-variant opacity-60" />
                )}
              </button>
            ))}
          </div>
        </section>


      </main>
    </div>
  );
}
