import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog } from '../components/UIPrimitives';

const COLLECTIONS = ['All Entries', 'Daily Reflections', 'Architectural Monograph', 'Philosophy & Index', 'Morning Pages'];

export default function NotesPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCollection, setActiveCollection] = useState('All Entries');
  const [activeTag, setActiveTag] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftCollection, setDraftCollection] = useState('Daily Reflections');
  const [draftTags, setDraftTags] = useState('');
  const [saveState, setSaveState] = useState('Saved');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadNotes = useCallback(async () => {
    try {
      const res = await apiRequest('/notes');
      const list = res.data || [];
      setNotes(list);
      setSelectedId((prev) => (prev && list.some((n) => n._id === prev) ? prev : list[0]?._id || null));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes, refreshTick]);

  const activeNote = notes.find((n) => n._id === selectedId) || null;

  useEffect(() => {
    if (activeNote) {
      setDraftTitle(activeNote.title || '');
      setDraftContent(activeNote.content || '');
      setDraftCollection(activeNote.collection || 'Daily Reflections');
      setDraftTags((activeNote.tags || []).join(', '));
      setSaveState('Saved');
    }
  }, [activeNote?._id]);

  const handleCreateNote = async () => {
    try {
      const res = await apiRequest('/notes', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Untitled Reflection',
          content: '',
          collection: activeCollection === 'All Entries' ? 'Daily Reflections' : activeCollection,
          tags: ['#Reflection'],
        }),
      });
      await loadNotes();
      setSelectedId(res.data._id);
      showToast('New reflection created.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveCurrent = async () => {
    if (!activeNote) return;
    setSaveState('Saving...');
    try {
      const tagsArray = draftTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => (t.startsWith('#') ? t : `#${t}`));

      const res = await apiRequest(`/notes/${activeNote._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: draftTitle || 'Untitled Reflection',
          content: draftContent,
          collection: draftCollection,
          tags: tagsArray,
        }),
      });
      setNotes((prev) => prev.map((n) => (n._id === activeNote._id ? res.data : n)));
      setSaveState('Saved to Vault');
      showToast('Note saved.');
    } catch (err) {
      setSaveState('Error saving');
      showToast(err.message, 'error');
    }
  };

  const togglePin = async (note) => {
    try {
      const res = await apiRequest(`/notes/${note._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPinned: !note.isPinned }),
      });
      setNotes((prev) =>
        prev
          .map((n) => (n._id === note._id ? res.data : n))
          .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
      );
      showToast(res.data.isPinned ? 'Pinned to Second Brain.' : 'Unpinned.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/notes/${deleteTarget._id}`, { method: 'DELETE' });
      showToast('Note deleted.');
      loadNotes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const insertFormatting = (snippet) => {
    setDraftContent((prev) => `${prev}${prev && !prev.endsWith('\n') ? '\n' : ''}${snippet}`);
    setSaveState('Unsaved changes');
  };

  const exportNote = () => {
    if (!activeNote) return;
    const blob = new Blob([`# ${draftTitle}\n\n${draftContent}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draftTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'note'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allTags = [...new Set(notes.flatMap((n) => n.tags || []))];
  const q = search.trim().toLowerCase();
  const filteredNotes = notes.filter((n) => {
    if (activeCollection !== 'All Entries' && n.collection !== activeCollection) return false;
    if (activeTag && !(n.tags || []).includes(activeTag)) return false;
    if (q && !`${n.title} ${n.content} ${(n.tags || []).join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const wordCount = draftContent.trim() ? draftContent.trim().split(/\s+/).length : 0;

  return (
    <div className="flex flex-col w-full min-h-[calc(100vh-4rem)]">
      {/* Top Action Ribbon */}
      <div className="px-4 md:px-gutter-lg py-space-md border-b border-outline-variant/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-headline-md text-headline-md text-primary tracking-tight">Atelier Journal</span>
          <span className="text-outline-variant">/</span>
          <span className="font-meta-italic text-meta-italic text-on-surface-variant">
            {notes.length} Entries Compiled
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
            <span className={`w-1.5 h-1.5 rounded-full ${saveState.includes('Unsaved') ? 'bg-tertiary' : 'bg-primary'}`} />
            <span>{saveState}</span>
          </div>
          {activeNote && (
            <button
              type="button"
              onClick={exportNote}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-primary font-label-md text-label-md hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[17px]">file_download</span>
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCreateNote}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-on-primary shadow-sm hover:bg-primary-container font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[17px]">edit_note</span>
            <span>New Reflection</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Layout */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 flex-1">
        {/* Pane 1: Collections & Tags */}
        <div className="lg:col-span-3 bg-surface-container-low/70 p-space-md flex flex-col gap-space-lg border-b lg:border-b-0 lg:border-r border-outline-variant/30">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search passages, ideas..."
              className="w-full bg-surface-container-lowest pl-9 pr-3 py-2 rounded-lg font-body-sm text-body-sm text-primary border border-outline-variant/40 focus:outline-none"
            />
            <span className="material-symbols-outlined text-[18px] text-outline absolute left-2.5 top-2.5">search</span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="px-2 mb-1 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Collections
            </span>
            {COLLECTIONS.map((col) => {
              const count = col === 'All Entries' ? notes.length : notes.filter((n) => n.collection === col).length;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setActiveCollection(col)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-label-md text-label-md transition-colors text-left ${
                    activeCollection === col
                      ? 'bg-surface-container text-primary font-semibold'
                      : 'text-on-surface-variant hover:bg-surface-container/60 hover:text-primary'
                  }`}
                >
                  <span className="truncate">{col}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2">
            <div className="px-2 flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Thematic Tags
              </span>
              {activeTag && (
                <button type="button" onClick={() => setActiveTag('')} className="text-xs text-tertiary">
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 px-1">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
                  className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm transition-colors ${
                    activeTag === tag
                      ? 'bg-primary text-on-primary'
                      : 'bg-secondary-container/60 text-primary hover:bg-secondary-container'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pane 2: Entry List */}
        <div className="lg:col-span-3 bg-surface-container-lowest/80 p-space-md flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-outline-variant/30 max-h-[420px] lg:max-h-none overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/25">
            <span className="font-headline-sm text-headline-sm text-primary">{activeCollection}</span>
            <span className="px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant">
              {filteredNotes.length}
            </span>
          </div>

          {loading ? (
            <div className="h-32 rounded-lg bg-surface-container animate-pulse" />
          ) : filteredNotes.length === 0 ? (
            <p className="text-sm text-on-surface-variant py-6 text-center">No matching reflections.</p>
          ) : (
            filteredNotes.map((n) => {
              const selected = activeNote?._id === n._id;
              return (
                <div
                  key={n._id}
                  onClick={() => setSelectedId(n._id)}
                  className={`p-3.5 rounded-xl cursor-pointer relative transition-all ${
                    selected ? 'bg-surface-container-low ring-1 ring-primary shadow-sm' : 'bg-surface hover:bg-surface-container-low/60'
                  }`}
                >
                  {n.isPinned && <div className="absolute left-0 top-3 bottom-3 w-1 bg-primary rounded-r" />}
                  <div className="flex items-center justify-between text-xs text-on-surface-variant mb-1">
                    <span className="font-label-sm uppercase">
                      {n.isPinned ? 'PINNED ESSAY' : n.collection}
                    </span>
                    <span className="font-meta-italic">{String(n.updatedAt || '').slice(0, 10)}</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary leading-snug line-clamp-1">{n.title}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">
                    {n.content || 'Empty note...'}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Pane 3: Editorial Reader & Editor */}
        <div className="lg:col-span-6 bg-surface p-space-lg flex flex-col gap-space-md">
          {!activeNote ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
              <p className="font-headline-md text-headline-md text-primary">Select or create a reflection</p>
              <button
                type="button"
                onClick={handleCreateNote}
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md"
              >
                + New Reflection
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/30">
                <div className="flex items-center gap-2">
                  <select
                    value={draftCollection}
                    onChange={(e) => {
                      setDraftCollection(e.target.value);
                      setSaveState('Unsaved changes');
                    }}
                    className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm focus:outline-none"
                  >
                    {COLLECTIONS.filter((c) => c !== 'All Entries').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                    {wordCount} words • {Math.max(1, Math.ceil(wordCount / 200))} min read
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(activeNote)}
                    title={activeNote.isPinned ? 'Unpin note' : 'Pin to Dashboard'}
                    className={`p-2 rounded-lg transition-colors ${
                      activeNote.isPinned ? 'bg-tertiary-fixed text-tertiary' : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">bookmark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(activeNote)}
                    title="Delete note"
                    className="p-2 rounded-lg bg-surface-container text-on-surface-variant hover:text-tertiary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCurrent}
                    className="px-4 py-1.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container"
                  >
                    Save Note
                  </button>
                </div>
              </div>

              {/* Formatting Toolbar */}
              <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => insertFormatting('# ')}
                  className="px-2 py-1 rounded hover:bg-surface-container text-primary font-headline-sm text-sm"
                >
                  H1
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('## ')}
                  className="px-2 py-1 rounded hover:bg-surface-container text-primary font-headline-sm text-xs"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('> ')}
                  className="p-1.5 rounded hover:bg-surface-container text-primary"
                  title="Blockquote"
                >
                  <span className="material-symbols-outlined text-[16px]">format_quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting('- ')}
                  className="p-1.5 rounded hover:bg-surface-container text-primary"
                  title="List"
                >
                  <span className="material-symbols-outlined text-[16px]">format_list_bulleted</span>
                </button>
              </div>

              <input
                value={draftTitle}
                onChange={(e) => {
                  setDraftTitle(e.target.value);
                  setSaveState('Unsaved changes');
                }}
                placeholder="Reflection title..."
                className="w-full bg-transparent font-headline-lg text-headline-lg text-primary focus:outline-none"
              />

              <input
                value={draftTags}
                onChange={(e) => {
                  setDraftTags(e.target.value);
                  setSaveState('Unsaved changes');
                }}
                placeholder="Tags (comma separated, e.g. #Stillness, #Architecture)"
                className="w-full bg-transparent font-meta-italic text-meta-italic text-on-surface-variant focus:outline-none border-b border-outline-variant/25 pb-2"
              />

              <textarea
                value={draftContent}
                onChange={(e) => {
                  setDraftContent(e.target.value);
                  setSaveState('Unsaved changes');
                }}
                placeholder="Write with quiet clarity..."
                className="w-full flex-1 min-h-[340px] bg-transparent font-body-lg text-body-lg text-on-surface leading-relaxed focus:outline-none resize-none"
              />
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Note"
        description={`Permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
