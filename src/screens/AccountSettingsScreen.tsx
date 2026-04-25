import { ArrowLeft, Edit2, User, Lock, Shield, Languages, Ruler, Database, ShieldCheck, LogOut, ChevronRight } from 'lucide-react';
import { ScreenId } from '../types.ts';

interface AccountSettingsScreenProps {
  navigateTo: (screen: ScreenId, transition?: 'none' | 'push' | 'push_back') => void;
}

export default function AccountSettingsScreen({ navigateTo }: AccountSettingsScreenProps) {
  const sections = [
    {
      title: '账户详情',
      items: [
        { label: '个人信息', icon: User },
        { label: '修改密码', icon: Lock },
        { label: '双重身份验证', icon: ShieldCheck }
      ]
    },
    {
      title: '偏好设置',
      items: [
        { label: '语言', icon: Languages, value: '中文' },
        { label: '距离单位', icon: Ruler, value: '公制' }
      ]
    },
    {
      title: '数据与隐私',
      items: [
        { label: '管理数据', icon: Database },
        { label: '隐私中心', icon: Shield }
      ]
    }
  ];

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
        <h1 className="flex-1 text-center font-bold text-lg text-on-surface mr-6">
          账户
          <span className="sr-only">arrow_back</span>
        </h1>
      </header>

      <main className="px-6 py-4 space-y-8 max-w-lg mx-auto w-full">
        {/* Profile Info */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-surface-container shadow-xl">
              <img 
                src="https://picsum.photos/seed/person/200/200" 
                alt="Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <button className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg active:scale-90 transition-transform">
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">Julian Rivera</h2>
            <p className="text-on-surface-variant font-medium">julian.r@ecoway.com</p>
          </div>
          <button className="mt-6 px-8 py-2.5 bg-primary text-on-primary rounded-full font-bold shadow-md hover:bg-primary-dim transition-colors text-sm tracking-wide">
            编辑资料
          </button>
        </div>

        {/* Setting Groups */}
        <div className="space-y-6">
          {sections.map((section, sidx) => (
            <div key={sidx} className="space-y-3">
              <h3 className="px-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant opacity-70">
                {section.title}
              </h3>
              <div className="bg-surface-container-low rounded-xl overflow-hidden shadow-sm border border-on-surface/5">
                {section.items.map((item, iidx) => (
                  <button 
                    key={iidx}
                    className={`w-full flex items-center justify-between p-4 hover:bg-surface-container transition-colors group ${iidx !== 0 ? 'border-t border-on-surface/5' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5 text-primary" />
                      <span className="font-semibold text-on-surface">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.value && <span className="text-sm font-medium text-on-surface-variant">{item.value}</span>}
                      <ChevronRight className="w-4 h-4 text-outline-variant group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sign Out */}
        <button className="w-full flex items-center justify-center gap-2 p-5 rounded-2xl bg-error-container/10 border border-error-container/20 mt-4 active:scale-95 transition-transform group text-error font-bold">
          <LogOut className="w-5 h-5" />
          退出登录
        </button>
      </main>
    </div>
  );
}
