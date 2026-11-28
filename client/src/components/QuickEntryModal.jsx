import React, { useState } from 'react';
import { Modal } from './UIPrimitives';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function QuickEntryModal({ open, onClose, onCreated }) {
  const { showToast } = useToast();
  const [entryType, setEntryType] = useState('task');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [amount, setAmount] = useState('');
  const [txType, setTxType] = useState('expense');
  const [dateKey, setDateKey] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (entryType === 'task') {
        await apiRequest('/tasks', {
          method: 'POST',
          body: JSON.stringify({ title, description, priority, dueDate: dateKey }),
        });
      } else if (entryType === 'habit') {
        await apiRequest('/habits', {
          method: 'POST',
          body: JSON.stringify({ title, description, category: 'Morning Cadence' }),
        });
      } else if (entryType === 'note') {
        await apiRequest('/notes', {
          method: 'POST',
          body: JSON.stringify({ title, content: description, collection: 'Daily Reflections' }),
        });
      } else if (entryType === 'event') {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify({ title, description, dateKey, startTime: '10:00', endTime: '11:00' }),
        });
      } else if (entryType === 'transaction') {
        await apiRequest('/finance/transactions', {
          method: 'POST',
          body: JSON.stringify({
            entity: title,
            subtitle: description,
            amount: Number(amount) || 0,
            type: txType,
            date: dateKey,
          }),
        });
      }
      showToast('Entry saved to your LifeOS vault.');
      setTitle('');
      setDescription('');
      setAmount('');
      onCreated?.();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Quick Capture" subtitle="Add directly to your LifeOS workspace">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-surface-container">
          {[
            { id: 'task', label: 'Task' },
            { id: 'habit', label: 'Habit' },
            { id: 'event', label: 'Event' },
            { id: 'note', label: 'Note' },
            { id: 'transaction', label: 'Transaction' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEntryType(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-label-md text-label-md transition-all ${
                entryType === tab.id ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block font-label-md text-label-md text-primary mb-1">
            {entryType === 'transaction' ? 'Entity / Merchant' : 'Title'}
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              entryType === 'task'
                ? 'e.g., Draft Q4 Strategy Brief'
                : entryType === 'transaction'
                ? 'e.g., Studio Stationery'
                : 'Enter title...'
            }
            className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
          />
        </div>

        {entryType === 'transaction' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="120.00"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Flow Type</label>
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              >
                <option value="expense">Expenditure</option>
                <option value="income">Revenue Inflow</option>
              </select>
            </div>
          </div>
        )}

        {entryType === 'task' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              >
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Due Date</label>
              <input
                type="date"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        {entryType === 'event' && (
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Date</label>
            <input
              type="date"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
            />
          </div>
        )}

        <div>
          <label className="block font-label-md text-label-md text-primary mb-1">
            {entryType === 'note' ? 'Content' : 'Notes / Details'}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional context..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Entry'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
