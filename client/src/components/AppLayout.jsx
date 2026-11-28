import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import CommandPalette from './CommandPalette';
import QuickEntryModal from './QuickEntryModal';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('lifeos_sidebar_collapsed') === 'true');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('lifeos_sidebar_collapsed', String(next));
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-surface text-on-surface relative">
      {/* Ambient Radial Orbs from Stitch Reference */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[12%] right-[5%] w-[520px] h-[520px] rounded-full bg-secondary-container/35 blur-[120px]" />
        <div className="absolute top-[35%] -left-[10%] w-[480px] h-[480px] rounded-full bg-primary-fixed/25 blur-[130px]" />
        <div className="absolute bottom-[5%] right-[20%] w-[560px] h-[560px] rounded-full bg-secondary-container/25 blur-[140px]" />
      </div>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`transition-all duration-200 ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <Header
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenCommandPalette={() => setCmdOpen(true)}
          onOpenQuickEntry={() => setQuickOpen(true)}
        />

        <main className="w-full pt-16 min-h-screen relative z-10">
          <Outlet context={{ refreshTick, triggerRefresh: () => setRefreshTick((t) => t + 1) }} />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <QuickEntryModal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        onCreated={() => setRefreshTick((t) => t + 1)}
      />
    </div>
  );
}
