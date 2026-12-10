import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavTab } from '../types/recommender';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'analytics', label: 'Dataset Analytics' },
  { id: 'engine', label: 'Recommendation Engine' },
  { id: 'comparison', label: 'Algorithm Comparison' },
  { id: 'performance', label: 'Performance Dashboard' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07101f]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => {
            onSelectTab('home');
            setMobileOpen(false);
          }}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d7afc] text-white shadow-sm shadow-blue-500/30">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M4 17l5-5 4 4 7-8" />
              <path d="M16 8h4v4" />
            </svg>
          </span>
          <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-white">
            RecEngine.AI
          </span>
        </button>

        {/* Zone 2: Navigation Tabs */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-[#1d7afc] text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Capstone Identifier */}
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden sm:inline-block whitespace-nowrap font-mono text-[11px] tracking-widest text-slate-500 uppercase">
            ML CAPSTONE
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden items-center justify-center rounded-md border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800/80 bg-[#07101f] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1d7afc] text-white'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
