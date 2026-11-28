import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { NAV_ITEMS } from './Sidebar';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      apiRequest('/tasks').catch(() => ({ data: [] })),
      apiRequest('/notes').catch(() => ({ data: [] })),
      apiRequest('/goals').catch(() => ({ data: [] })),
      apiRequest('/habits').catch(() => ({ data: [] })),
    ])
      .then(([t, n, g, h]) => {
        if (cancelled) return;
        const combined = [
          ...(t.data || []).map((x) => ({ id: x._id, title: x.title, type: 'Task', path: '/tasks', sub: x.category })),
          ...(n.data || []).map((x) => ({ id: x._id, title: x.title, type: 'Note', path: '/notes', sub: x.collection })),
          ...(g.data || []).map((x) => ({ id: x._id, title: x.title, type: 'Goal', path: '/goals', sub: `${x.progress}%` })),
          ...(h.data || []).map((x) => ({ id: x._id, title: x.title, type: 'Habit', path: '/habits', sub: `${x.currentStreak}d streak` })),
        ];
        setResults(combined);
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const navMatches = NAV_ITEMS.filter((i) => !q || i.label.toLowerCase().includes(q));
  const itemMatches = results.filter((r) => !q || `${r.title} ${r.type} ${r.sub}`.toLowerCase().includes(q)).slice(0, 8);

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-20 p-4 bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-outline-variant/25">
          <span className="material-symbols-outlined text-outline text-[20px]">search</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page or search tasks, notes, goals, habits..."
            className="w-full bg-transparent text-body-md text-primary placeholder-on-surface-variant/50 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-xs px-2 py-1 rounded bg-surface-container text-on-surface-variant">
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 flex flex-col gap-3">
          <div>
            <span className="px-2 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Workspace Modules
            </span>
            <div className="mt-1 grid grid-cols-2 gap-1">
              {navMatches.slice(0, 6).map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-container text-left text-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span className="font-label-md text-label-md">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="px-2 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              {loading ? 'Searching records...' : 'Records'}
            </span>
            <div className="mt-1 flex flex-col gap-1">
              {itemMatches.length === 0 ? (
                <p className="px-3 py-2 font-body-sm text-body-sm text-on-surface-variant">No matching entries.</p>
              ) : (
                itemMatches.map((r) => (
                  <button
                    key={`${r.type}-${r.id}`}
                    type="button"
                    onClick={() => {
                      navigate(r.path);
                      onClose();
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container text-left transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                        {r.type}
                      </span>
                      <span className="font-body-md text-body-md text-primary truncate">{r.title}</span>
                    </div>
                    <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs ml-2 flex-shrink-0">
                      {r.sub}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
