import React, { useState } from 'react';
import { ScreenTab, LocationData } from '../types';

interface HeaderProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
  currentLocation: LocationData;
  onOpenLocationModal: () => void;
  onOpenReportModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  currentLocation,
  onOpenLocationModal,
  onOpenReportModal
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { tab: ScreenTab; label: string }[] = [
    { tab: 'overview', label: 'Overview' },
    { tab: 'explore-map', label: 'Explore Map' },
    { tab: 'environmental-reports', label: 'Environmental Reports' },
    { tab: 'ai-assistant', label: 'AI Assistant' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/40">
      <div className="h-16 w-full px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-space-lg">
        {/* Brand Zone */}
        <div className="flex items-center gap-space-md shrink-0">
          <button
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-2.5 group text-left focus:outline-none"
            type="button"
          >
            {/* EcoLens Sensor Ring Mark */}
            <div className="w-8 h-8 rounded-full border-2 border-primary/80 flex items-center justify-center relative p-1 shrink-0 bg-surface-container-lowest shadow-xs group-hover:border-primary transition-colors">
              <div className="w-3.5 h-3.5 rounded-full bg-primary flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed"></span>
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 text-secondary-container">✦</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-none group-hover:text-primary transition-colors">
                EcoLens <span className="text-primary font-bold">AI</span>
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mt-0.5">
                Environmental Intelligence
              </span>
            </div>
          </button>
        </div>

        {/* Center Navigation Capsule */}
        <nav className="hidden lg:flex items-center p-1 bg-surface-container rounded-full">
          {navItems.map(item => {
            const isActive = currentTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => onSelectTab(item.tab)}
                className={`px-4 py-1.5 rounded-full font-title-sm text-title-sm transition-all ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium'
                }`}
                type="button"
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-space-sm shrink-0">
          {/* Location Selector Trigger */}
          <button
            onClick={onOpenLocationModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors cursor-pointer border border-outline-variant/30"
            type="button"
            title="Switch Location"
          >
            <span className="material-symbols-outlined text-primary text-[18px]">location_on</span>
            <span className="font-title-sm text-title-sm font-medium">{currentLocation.name}</span>
            <span className="material-symbols-outlined text-outline text-[16px]">keyboard_arrow_down</span>
          </button>

          {/* Report Issue CTA */}
          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-title-sm text-title-sm transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] cursor-pointer active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span className="hidden md:inline font-semibold">Report Issue</span>
          </button>

          {/* Profile Avatar */}
          <div className="relative flex items-center pl-space-xs">
            <button
              className="relative rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              type="button"
              title="Dr. Sarah Jenkins - Environmental Data Analyst"
            >
              <img
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-outline-variant/60"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAkCyKWJ4_VcwyDvJHBxsTi3A4ZHDQ3n4CfFiXhmfkNp6xI5WwPZY2cl4_e7gOQcIHaxLtackPDgW15p9op-AZdcaybYMasQtJ-NuyLpVnlLHlQbT3-Cti595vDcN7RkUXRaS22TrnakBj05xO8UTaeZPFW-2nxg0NBsxX4X7zhwQxrmK-F4GX9hZsgF72votwh_6EVxvH4ow8rfQAmBKGm9V8C8bVvtl6his81jc57LRttHAGLYG6dsg"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary-fixed-dim rounded-full ring-2 ring-surface"></span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-on-surface hover:bg-surface-container transition-colors"
            type="button"
            aria-label="Toggle navigation"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 py-3 bg-surface border-b border-outline-variant/40 flex flex-col gap-2">
          {navItems.map(item => {
            const isActive = currentTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => {
                  onSelectTab(item.tab);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl font-title-sm text-title-sm transition-all ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
                type="button"
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between">
            <button
              onClick={() => {
                onOpenLocationModal();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-on-surface py-1.5"
              type="button"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">location_on</span>
              <span className="font-title-sm text-title-sm">{currentLocation.name}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
