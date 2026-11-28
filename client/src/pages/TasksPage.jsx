import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { usePomodoro } from '../context/PomodoroContext';
import { GlassCard, Modal, ConfirmDialog } from '../components/UIPrimitives';

const COLUMNS = [
  { id: 'deep_work', title: 'Deep Work', dot: 'bg-primary', addLabel: 'Add Deep Task' },
  { id: 'admin', title: 'Admin & Async', dot: 'bg-secondary', addLabel: 'Add Administrative Task' },
  { id: 'wellbeing', title: 'Well-being', dot: 'bg-outline', addLabel: 'Add Personal Ritual' },
];

export default function TasksPage() {
  const { showToast } = useToast();
  const { startTimer } = usePomodoro();
  const navigate = useNavigate();
  const { refreshTick } = useOutletContext() || {};

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today'); // today | priority | backlog | completed
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    energyColumn: 'deep_work',
    category: 'Strategy',
    durationMinutes: 60,
    dueDate: new Date().toISOString().slice(0, 10),
    marginNotes: '',
  });
  const [newSubtask, setNewSubtask] = useState('');

  const loadTasks = useCallback(async () => {
    try {
      const res = await apiRequest('/tasks');
      const list = res.data || [];
      setTasks(list);
      setSelectedId((prev) => (prev && list.some((t) => t._id === prev) ? prev : list[0]?._id || null));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks, refreshTick]);

  const openCreateModal = (column = 'deep_work') => {
    setEditingTask(null);
    setForm({
      title: '',
      description: '',
      priority: 'medium',
      energyColumn: column,
      category: column === 'admin' ? 'Operations' : column === 'wellbeing' ? 'Health' : 'Strategy',
      durationMinutes: column === 'admin' ? 25 : 60,
      dueDate: new Date().toISOString().slice(0, 10),
      marginNotes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      energyColumn: task.energyColumn || 'deep_work',
      category: task.category || 'Strategy',
      durationMinutes: task.durationMinutes || 45,
      dueDate: task.dueDate || new Date().toISOString().slice(0, 10),
      marginNotes: task.marginNotes || '',
    });
    setModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await apiRequest(`/tasks/${editingTask._id}`, { method: 'PATCH', body: JSON.stringify(form) });
        showToast('Task updated.');
      } else {
        const res = await apiRequest('/tasks', { method: 'POST', body: JSON.stringify(form) });
        setSelectedId(res.data._id);
        showToast('Task added to Execution Horizon.');
      }
      setModalOpen(false);
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleComplete = async (task, e) => {
    e?.stopPropagation();
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });
      showToast(task.completed ? 'Task moved back to active.' : 'Task completed.');
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleSubtask = async (task, subId) => {
    const nextSubs = (task.subtasks || []).map((s) => (s.id === subId ? { ...s, completed: !s.completed } : s));
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ subtasks: nextSubs }),
      });
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addSubtask = async (task) => {
    if (!newSubtask.trim()) return;
    const nextSubs = [...(task.subtasks || []), { title: newSubtask.trim(), completed: false, meta: '' }];
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ subtasks: nextSubs }),
      });
      setNewSubtask('');
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/tasks/${deleteTarget._id}`, { method: 'DELETE' });
      showToast('Task deleted.');
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const q = search.trim().toLowerCase();

  const visibleTasks = tasks.filter((t) => {
    if (activeTab === 'completed') {
      if (!t.completed) return false;
    } else {
      if (t.completed) return false;
      if (activeTab === 'priority' && t.priority !== 'high') return false;
      if (activeTab === 'today' && t.dueDate && t.dueDate > todayStr) return false;
    }
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (q && !`${t.title} ${t.description || ''} ${t.category || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedCount = tasks.filter((t) => t.completed).length;
  const highPriorityTasks = activeTasks.filter((t) => t.priority === 'high');
  const selectedTask = tasks.find((t) => t._id === selectedId) || visibleTasks[0] || null;

  const totalFocusMinutes = activeTasks.reduce((a, t) => a + (t.durationMinutes || 30), 0);
  const capacityPct = Math.min(100, Math.round((totalFocusMinutes / 480) * 100));

  return (
    <div className="w-full px-margin-mobile md:px-gutter-lg py-space-lg flex flex-col gap-space-lg max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
        <div className="flex flex-col max-w-xl">
          <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm uppercase tracking-widest mb-1">
            <span>Ritual Workspace</span>
            <span>/</span>
            <span className="text-primary font-bold">Execution Horizon</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">Tasks &amp; Intentional Work</h1>
          <p className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">
            Organize daily outputs by cognitive energy profile, genuine leverage, and mindful pacing.
          </p>
        </div>

        <div className="flex items-center gap-space-sm flex-wrap">
          <div className="relative">
            <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-2.5">search</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks..."
              className="pl-9 pr-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-body-sm text-primary focus:outline-none w-44"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            type="button"
            onClick={() => openCreateModal('deep_work')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs + Energy Capacity */}
      <div className="flex items-center justify-between gap-space-md flex-wrap">
        <nav className="flex items-center gap-1 p-1 bg-surface-container rounded-xl">
          {[
            { id: 'today', label: 'Today', count: activeTasks.filter((t) => !t.dueDate || t.dueDate <= todayStr).length },
            { id: 'priority', label: 'Priority Focus', dot: true },
            { id: 'backlog', label: 'All Active', count: activeTasks.length },
            { id: 'completed', label: 'Completed', count: completedCount },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg font-label-md text-label-md flex items-center gap-1.5 transition-all ${
                activeTab === tab.id
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <span>{tab.label}</span>
              {tab.dot && <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />}
              {tab.count !== undefined && (
                <span className="px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider hidden sm:inline">
            Energy Capacity
          </span>
          <div className="h-2 w-32 bg-surface-container-highest rounded-full overflow-hidden flex">
            <div className="bg-primary h-full transition-all" style={{ width: `${capacityPct}%` }} />
          </div>
          <span className="font-label-sm text-label-sm text-primary font-bold">{capacityPct}%</span>
        </div>
      </div>

      {/* Immediate Priority Banner */}
      {highPriorityTasks.length > 0 && (
        <GlassCard className="relative overflow-hidden p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary" />
          <div className="flex items-center gap-3 pl-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center flex-shrink-0 text-tertiary">
              <span className="material-symbols-outlined text-[18px]">priority_high</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-label-md text-label-md text-tertiary uppercase tracking-wider font-semibold">
                  Immediate Priority
                </span>
                <span className="text-outline-variant">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {highPriorityTasks.length} Critical Commitment{highPriorityTasks.length > 1 ? 's' : ''}
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface truncate">{highPriorityTasks[0].title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              startTimer(highPriorityTasks[0]);
              navigate('/daily-planner');
            }}
            className="px-4 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md flex-shrink-0"
          >
            Focus Mode ({highPriorityTasks[0].durationMinutes || 45}m)
          </button>
        </GlassCard>
      )}

      {/* Main Layout: 3-Column Energy Matrix + Active Inspector */}
      {loading ? (
        <div className="h-72 rounded-xl bg-surface-container animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
          {/* 3-Column Energy Matrix */}
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {COLUMNS.map((col) => {
              const colTasks = visibleTasks.filter((t) => (t.energyColumn || 'deep_work') === col.id);
              return (
                <div key={col.id} className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container/75 border border-outline-variant/30">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                      <span className="font-headline-sm text-headline-sm text-primary">{col.title}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-primary font-label-sm text-label-sm">
                      {colTasks.length}
                    </span>
                  </div>

                  {colTasks.map((task) => {
                    const isSelected = selectedTask?._id === task._id;
                    const subsDone = (task.subtasks || []).filter((s) => s.completed).length;
                    const subsTotal = (task.subtasks || []).length;
                    return (
                      <div
                        key={task._id}
                        onClick={() => setSelectedId(task._id)}
                        className={`group relative rounded-xl p-space-md glass-panel flex flex-col gap-2.5 cursor-pointer transition-all ${
                          task.priority === 'high' && !task.completed ? 'border-l-4 border-l-tertiary' : ''
                        } ${isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          {task.priority === 'high' ? (
                            <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-semibold">
                              URGENT • {task.dueLabel || 'Today'}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                              {task.category || 'Focus'}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => toggleComplete(task, e)}
                            title={task.completed ? 'Reopen task' : 'Complete task'}
                            className={`transition-colors ${
                              task.completed ? 'text-primary' : 'text-outline hover:text-primary'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              {task.completed ? 'check_circle' : 'radio_button_unchecked'}
                            </span>
                          </button>
                        </div>

                        <h3
                          className={`font-headline-sm text-headline-sm text-primary font-medium tracking-tight ${
                            task.completed ? 'line-through opacity-60' : ''
                          }`}
                        >
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-1 text-on-surface-variant">
                          <span className="font-meta-italic text-meta-italic text-outline text-xs">
                            {task.durationMinutes || 30}m • {task.dueDate || 'Today'}
                          </span>
                          {subsTotal > 0 && (
                            <span className="font-label-sm text-label-sm text-primary">
                              {subsDone}/{subsTotal} steps
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => openCreateModal(col.id)}
                    className="w-full py-2.5 rounded-xl text-on-surface-variant hover:text-primary font-label-md text-label-md flex items-center justify-center gap-1.5 border border-dashed border-outline-variant/60 hover:border-primary/40 transition-all"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span>{col.addLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right 4 Cols: Active Inspector */}
          <div className="xl:col-span-4 flex flex-col gap-space-md">
            {selectedTask ? (
              <GlassCard className="p-space-lg flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">center_focus_strong</span>
                    <span className="font-label-md text-label-md text-primary uppercase tracking-wider font-semibold">
                      Active Inspector
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                      selectedTask.completed
                        ? 'bg-primary-fixed text-primary'
                        : 'bg-tertiary-fixed text-on-tertiary-fixed'
                    }`}
                  >
                    {selectedTask.completed ? 'Completed' : 'In Progress'}
                  </span>
                </div>

                <div>
                  <h2 className="font-headline-md text-headline-md text-primary">{selectedTask.title}</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {selectedTask.description || 'No additional description recorded.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-surface-container">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Priority</span>
                    <span className="font-label-md text-label-md text-primary capitalize">{selectedTask.priority}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-container">
                    <span className="font-label-sm text-label-sm text-on-surface-variant block">Allocation</span>
                    <span className="font-label-md text-label-md text-primary">
                      {selectedTask.durationMinutes || 45} Minutes
                    </span>
                  </div>
                </div>

                {/* Subtasks Checklist */}
                <div className="flex flex-col gap-2">
                  <span className="font-label-md text-label-md text-primary">Milestones &amp; Subtasks</span>
                  {(selectedTask.subtasks || []).map((sub) => (
                    <label
                      key={sub.id}
                      className="flex items-start gap-2.5 p-1.5 rounded-lg hover:bg-surface-container cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => toggleSubtask(selectedTask, sub.id)}
                        className="mt-1 rounded accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span
                        className={`font-body-sm text-body-sm ${
                          sub.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </label>
                  ))}
                  <div className="flex gap-1.5 mt-1">
                    <input
                      value={newSubtask}
                      onChange={(e) => setNewSubtask(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask(selectedTask))}
                      placeholder="Add milestone step..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-surface border border-outline-variant/50 text-body-sm text-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addSubtask(selectedTask)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm hover:bg-surface-container-high"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {selectedTask.marginNotes && (
                  <div className="p-3 rounded-lg bg-surface-container font-meta-italic text-meta-italic text-on-surface-variant">
                    “{selectedTask.marginNotes}”
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      startTimer(selectedTask);
                      navigate('/daily-planner');
                    }}
                    className="flex-1 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                    <span>Focus Block</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedTask)}
                    className="px-3.5 py-2 rounded-lg bg-surface-container text-primary hover:bg-surface-container-high font-label-md text-label-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedTask)}
                    className="px-3 py-2 rounded-lg bg-error-container text-tertiary hover:opacity-90 font-label-md text-label-md"
                    title="Delete task"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-space-lg text-center">
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Select a task card to inspect milestones, margin notes, or launch a focus block.
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      )}

      {/* Create/Edit Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'New Intentional Task'}
      >
        <form onSubmit={handleSaveTask} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Energy Column</label>
              <select
                value={form.energyColumn}
                onChange={(e) => setForm({ ...form, energyColumn: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="deep_work">Deep Work</option>
                <option value="admin">Admin &amp; Async</option>
                <option value="wellbeing">Well-being</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Duration (m)</label>
              <input
                type="number"
                min={5}
                max={480}
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Margin Notes</label>
            <input
              value={form.marginNotes}
              onChange={(e) => setForm({ ...form, marginNotes: e.target.value })}
              placeholder="Optional guiding principle..."
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Task"
        description={`Remove "${deleteTarget?.title}" permanently from your horizon?`}
      />
    </div>
  );
}
