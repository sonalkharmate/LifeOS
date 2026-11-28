import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard, ProgressRing, Modal, ConfirmDialog } from '../components/UIPrimitives';

const CATEGORIES = ['All Goals', 'Annual Horizons', 'Creative Studio', 'Physical Sanctuary', 'Financial Autonomy'];

export default function GoalsPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All Goals');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [newMilestoneText, setNewMilestoneText] = useState({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Creative Studio',
    tierLabel: 'Tier 1 Focus',
    deadline: '',
    isUrgent: false,
    progress: 0,
    milestonesText: '',
  });

  const loadGoals = useCallback(async () => {
    try {
      const res = await apiRequest('/goals');
      setGoals(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals, refreshTick]);

  const openCreate = () => {
    setEditingGoal(null);
    setForm({
      title: '',
      description: '',
      category: 'Creative Studio',
      tierLabel: 'Tier 1 Focus',
      deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      isUrgent: false,
      progress: 0,
      milestonesText: 'Define initial architecture\nComplete first milestone review',
    });
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setEditingGoal(g);
    setForm({
      title: g.title,
      description: g.description || '',
      category: g.category || 'Annual Horizons',
      tierLabel: g.tierLabel || 'Tier 1 Focus',
      deadline: g.deadline || '',
      isUrgent: Boolean(g.isUrgent),
      progress: g.progress || 0,
      milestonesText: (g.milestones || []).map((m) => m.title).join('\n'),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const lines = form.milestonesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const existingMap = new Map((editingGoal?.milestones || []).map((m) => [m.title, m]));
    const milestones = lines.map((title) => existingMap.get(title) || { title, completed: false });

    try {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        tierLabel: form.tierLabel,
        deadline: form.deadline,
        isUrgent: form.isUrgent,
        progress: Number(form.progress),
        milestones,
      };
      if (editingGoal) {
        await apiRequest(`/goals/${editingGoal._id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        showToast('Objective updated.');
      } else {
        await apiRequest('/goals', { method: 'POST', body: JSON.stringify(payload) });
        showToast('New life objective created.');
      }
      setModalOpen(false);
      loadGoals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleMilestone = async (goal, milestoneId) => {
    const nextMilestones = (goal.milestones || []).map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    try {
      const res = await apiRequest(`/goals/${goal._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ milestones: nextMilestones }),
      });
      setGoals((prev) => prev.map((g) => (g._id === goal._id ? res.data : g)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addMilestoneInline = async (goal) => {
    const text = (newMilestoneText[goal._id] || '').trim();
    if (!text) return;
    const nextMilestones = [...(goal.milestones || []), { title: text, completed: false }];
    try {
      const res = await apiRequest(`/goals/${goal._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ milestones: nextMilestones }),
      });
      setGoals((prev) => prev.map((g) => (g._id === goal._id ? res.data : g)));
      setNewMilestoneText((prev) => ({ ...prev, [goal._id]: '' }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/goals/${deleteTarget._id}`, { method: 'DELETE' });
      showToast('Goal deleted.');
      loadGoals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const visibleGoals =
    activeCategory === 'All Goals' ? goals : goals.filter((g) => g.category === activeCategory);

  const avgVelocity = goals.length
    ? Math.round(goals.reduce((a, g) => a + Number(g.progress || 0), 0) / goals.length)
    : 0;
  const urgentCount = goals.filter((g) => g.isUrgent).length;
  const totalMilestonesDone = goals.reduce(
    (a, g) => a + (g.milestones || []).filter((m) => m.completed).length,
    0
  );

  return (
    <div className="w-full px-margin-mobile md:px-gutter-lg py-space-xl flex flex-col gap-space-xl max-w-[1440px] mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-space-lg">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm tracking-widest text-primary/70 uppercase">
              Aspiration &amp; Horizons
            </span>
            <span className="text-outline-variant">/</span>
            <span className="font-label-sm text-label-sm tracking-widest text-secondary font-semibold uppercase">
              Strategic Intent
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Life Architecture &amp; Goals
          </h1>
          <p className="font-meta-italic text-meta-italic text-on-surface-variant max-w-xl">
            Quiet, measured steps toward lasting substance across physical, financial, and creative pursuits.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-primary text-on-primary px-5 py-2.5 rounded-lg font-label-md text-label-md hover:bg-primary-container shadow-sm transition-all self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>New Life Objective</span>
        </button>
      </header>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-container-low overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg font-label-md text-label-md whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
              }`}
            >
              {cat} {cat === 'All Goals' ? `(${goals.length})` : ''}
            </button>
          ))}
        </div>
        <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm self-start sm:self-auto">
          Active Strategic Cycle
        </span>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Active Horizons
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">explore</span>
          </div>
          <div className="my-3">
            <div className="font-headline-lg text-headline-lg text-primary">
              {goals.length} <span className="font-headline-sm text-on-surface-variant">Pillars</span>
            </div>
            <p className="font-meta-italic text-meta-italic text-on-surface-variant mt-0.5">
              Balanced multi-horizon portfolio
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Milestone Velocity
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">speed</span>
          </div>
          <div className="my-3">
            <div className="font-headline-lg text-headline-lg text-primary">{avgVelocity}%</div>
            <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden mt-2">
              <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${avgVelocity}%` }} />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Critical Focal Path
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container animate-pulse" />
          </div>
          <div className="my-3">
            <div className="font-headline-lg text-headline-lg text-primary">
              {urgentCount} <span className="font-headline-sm text-tertiary">Urgent</span>
            </div>
            <p className="font-meta-italic text-meta-italic text-on-surface-variant mt-0.5">
              High-leverage sprint commitments
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Milestones Closed
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">task_alt</span>
          </div>
          <div className="my-3">
            <div className="font-headline-lg text-headline-lg text-primary">{totalMilestonesDone}</div>
            <p className="font-meta-italic text-meta-italic text-on-surface-variant mt-0.5">
              Verified quarterly steps
            </p>
          </div>
        </GlassCard>
      </section>

      {/* Goals Grid */}
      {loading ? (
        <div className="h-64 rounded-xl bg-surface-container animate-pulse" />
      ) : visibleGoals.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <p className="font-headline-md text-headline-md text-primary">No goals in this category</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-4">
            Create an objective to track milestones and progress.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md"
          >
            + Create Objective
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-lg">
          {visibleGoals.map((goal) => {
            const doneCount = (goal.milestones || []).filter((m) => m.completed).length;
            const totalCount = (goal.milestones || []).length;
            return (
              <GlassCard key={goal._id} className="p-space-lg flex flex-col gap-space-md">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                        {goal.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold">
                        {goal.tierLabel || 'Focus'}
                      </span>
                    </div>
                    <h3 className="font-headline-md text-headline-md text-primary mt-2">{goal.title}</h3>
                    {goal.description && (
                      <p className="font-meta-italic text-meta-italic text-on-surface-variant mt-1">{goal.description}</p>
                    )}
                  </div>

                  <ProgressRing value={goal.progress || 0} size={64} strokeWidth={5}>
                    <span className="font-label-sm text-label-sm text-primary font-bold">{goal.progress || 0}%</span>
                  </ProgressRing>
                </div>

                {/* Deadline + Actions */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    {goal.deadline && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm ${
                          goal.isUrgent
                            ? 'bg-tertiary-container text-on-tertiary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">alarm</span>
                        Target: {goal.deadline}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="px-2.5 py-1 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm hover:bg-surface-container-high"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(goal)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-tertiary"
                      title="Delete goal"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>

                {/* Milestones Check-rail */}
                <div className="bg-surface-container-low/80 rounded-xl p-space-md flex flex-col gap-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Milestone Sequence
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-semibold">
                      {doneCount} of {totalCount} Accomplished
                    </span>
                  </div>

                  {(goal.milestones || []).map((m) => (
                    <label key={m.id} className="flex items-center gap-2.5 cursor-pointer group py-0.5">
                      <input
                        type="checkbox"
                        checked={m.completed}
                        onChange={() => toggleMilestone(goal, m.id)}
                        className="rounded accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span
                        className={`font-body-sm text-body-sm flex-1 ${
                          m.completed ? 'line-through text-on-surface-variant' : 'text-primary font-medium'
                        }`}
                      >
                        {m.title}
                      </span>
                      {m.badge && !m.completed && (
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                          {m.badge}
                        </span>
                      )}
                    </label>
                  ))}

                  <div className="flex gap-1.5 mt-2">
                    <input
                      value={newMilestoneText[goal._id] || ''}
                      onChange={(e) => setNewMilestoneText((p) => ({ ...p, [goal._id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMilestoneInline(goal))}
                      placeholder="Add milestone..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-surface border border-outline-variant/50 text-body-sm text-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addMilestoneInline(goal)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm hover:bg-surface-container-high"
                    >
                      + Step
                    </button>
                  </div>
                </div>

                {/* Key Results if present */}
                {(goal.keyResults || []).length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {goal.keyResults.map((kr, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-surface-container/60">
                        <span className="font-label-sm text-label-sm text-on-surface-variant block truncate">
                          {kr.label}
                        </span>
                        <span className="font-headline-sm text-headline-sm text-primary">
                          {kr.current}{' '}
                          <span className="font-body-sm text-on-surface-variant">/ {kr.target}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Create/Edit Goal Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Life Objective' : 'New Life Objective'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Objective Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Publish Monograph Vol. 1"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Pillar Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="Annual Horizons">Annual Horizons</option>
                <option value="Creative Studio">Creative Studio</option>
                <option value="Physical Sanctuary">Physical Sanctuary</option>
                <option value="Financial Autonomy">Financial Autonomy</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Target Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">
              Milestones (one per line — progress calculates automatically)
            </label>
            <textarea
              rows={4}
              value={form.milestonesText}
              onChange={(e) => setForm({ ...form, milestonesText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary text-sm"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isUrgent}
              onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
              className="rounded accent-primary w-4 h-4"
            />
            <span className="font-body-sm text-body-sm text-primary">Mark as Critical Focal Path (Urgent)</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md">
              {editingGoal ? 'Save Changes' : 'Create Objective'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Objective"
        description={`Permanently remove "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
