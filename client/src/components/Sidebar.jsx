import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/tasks', label: 'Tasks', icon: 'check_circle' },
  { path: '/daily-planner', label: 'Daily Planner', icon: 'calendar_today' },
  { path: '/habits', label: 'Habits', icon: 'cached' },
  { path: '/goals', label: 'Goals', icon: 'flag' },
  { path: '/finance', label: 'Finance', icon: 'account_balance_wallet' },
  { path: '/notes', label: 'Notes', icon: 'edit_note' },
  { path: '/health', label: 'Health', icon: 'vital_signs' },
  { path: '/weekly-overview', label: 'Weekly Overview', icon: 'view_week' },
  { path: '/monthly-overview', label: 'Monthly Overview', icon: 'calendar_month' },
  { path: '/settings', label: 'Settings', icon: 'tune' },
];

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || 'SV')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col justify-between glass-sidebar transition-all duration-200 overflow-y-auto ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'} bg-forest-green text-oat-milk`}
      >
        <div className="flex flex-col">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between flex-shrink-0">
            <div
              onClick={() => {
                navigate('/dashboard');
                onCloseMobile();
              }}
              className="flex items-center gap-2.5 cursor-pointer min-w-0"
            >
              <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center flex-shrink-0 shadow-sm">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 3C7 3 4 8 4 13c0 4 3 8 8 8s8-4 8-8c0-5-3-10-8-10Z" strokeLinecap="round" />
                  <path d="M12 7v11M12 12c2.5-2 4.5-2 6-2" strokeLinecap="round" />
                </svg>
              </div>
              {!collapsed && (
                <div className="flex flex-col truncate">
                  <span className="font-headline-sm text-headline-sm text-primary tracking-tight leading-none">
                    LifeOS
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mt-0.5">
                    Personal OS
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                {collapsed ? 'chevron_right' : 'chevron_left'}
              </span>
            </button>
          </div>

          {!collapsed && (
            <div className="px-4 py-1.5">
              <div className="px-2 py-1 flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  Workspace
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                  Intention
                </span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex flex-col gap-0.5 px-3 py-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-primary text-on-primary font-label-md text-label-md shadow-sm'
                      : 'font-body-md text-body-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px] flex-shrink-0">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Footer Card */}
        <div className="p-3 flex-shrink-0">
          <div className="p-2.5 rounded-xl bg-surface-container/80 border border-outline-variant/30 flex items-center justify-between gap-2">
            <div
              onClick={() => {
                navigate('/settings');
                onCloseMobile();
              }}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <div className="relative flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md text-label-md">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-primary border-2 border-surface-container"></span>
              </div>
              {!collapsed && (
                <div className="flex flex-col truncate">
                  <span className="font-label-md text-label-md text-primary truncate">{user?.name || 'Member'}</span>
                  <span className="font-meta-italic text-meta-italic text-on-surface-variant truncate text-xs">
                    Deep Work
                  </span>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                className="text-on-surface-variant hover:text-tertiary transition-colors p-1 rounded-md"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
