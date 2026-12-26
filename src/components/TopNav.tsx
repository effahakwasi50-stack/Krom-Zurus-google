import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_INFO } from '../data/kromZurus';

export type AppTab = 'home' | 'order' | 'careers';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_TABS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'order', label: 'Order' },
  { id: 'careers', label: 'Careers' },
];

export function TopNav({ activeTab, onSelectTab }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: AppTab) => {
    setMobileOpen(false);
    onSelectTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="h-1 w-full bg-gradient-to-r from-[#00AEEF] via-[#EC008C] via-50% to-[#D92332]" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('home');
          }}
          className="font-display text-xl font-extrabold tracking-tight text-[#1F2933] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92332]"
        >
          {BRAND_INFO.name}
        </a>

        {/* Zone 2: Separate view tabs (Home, Order, Careers — Services removed) */}
        <nav
          aria-label="Primary navigation"
          role="tablist"
          className="hidden md:flex items-center gap-7 text-sm font-semibold"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelect(tab.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92332] ${
                  isActive
                    ? 'text-[#D92332]'
                    : 'text-slate-600 hover:text-[#1F2933]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#D92332] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('order')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#D92332] rounded-lg hover:bg-[#B81C29] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92332]"
          >
            Start an Order
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-[#1F2933] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(tab.id)}
                className={`px-3 py-2.5 text-sm font-semibold rounded-lg min-h-[44px] flex items-center text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#D92332]/10 text-[#D92332]'
                    : 'text-[#1F2933] hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
