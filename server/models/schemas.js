import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    vocation: { type: String, default: 'Architectural Theorist & Independent Creator' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    mantra: {
      type: String,
      default: 'Restraint is not the absence of energy, but the mastery of its direction.',
    },
    preferences: {
      theme: { type: String, enum: ['light', 'paper', 'dark'], default: 'light' },
      glassBlur: { type: Number, default: 20, min: 4, max: 32 },
      fontScale: { type: String, enum: ['editorial', 'ergonomic'], default: 'editorial' },
      weekStartsOn: { type: String, enum: ['monday', 'sunday'], default: 'monday' },
      timeFormat: { type: String, enum: ['12h', '24h'], default: '12h' },
      quietHoursEnabled: { type: Boolean, default: true },
      quietStart: { type: String, default: '21:30' },
      quietEnd: { type: String, default: '07:30' },
      pomodoro: {
        workDuration: { type: Number, default: 25, min: 1, max: 120 },
        shortBreakDuration: { type: Number, default: 5, min: 1, max: 60 },
        longBreakDuration: { type: Number, default: 15, min: 1, max: 90 },
        autoStartBreaks: { type: Boolean, default: false },
      },
    },
  },
  { timestamps: true }
);

const taskSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    energyColumn: { type: String, enum: ['deep_work', 'admin', 'wellbeing'], default: 'deep_work' },
    category: { type: String, default: 'Strategy' },
    durationMinutes: { type: Number, default: 45 },
    dueDate: { type: String, default: null },
    dueLabel: { type: String, default: 'Today' },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    marginNotes: { type: String, default: '' },
    subtasks: [
      {
        id: String,
        title: String,
        completed: { type: Boolean, default: false },
        meta: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

const habitSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '' },
    category: { type: String, enum: ['Morning Cadence', 'Cognitive Vitality', 'Evening Unwind'], default: 'Morning Cadence' },
    icon: { type: String, default: 'self_improvement' },
    targetDaysPerWeek: { type: Number, default: 7, min: 1, max: 7 },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const habitLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    dateKey: { type: String, required: true }, // YYYY-MM-DD
    status: { type: String, enum: ['completed', 'partial', 'missed'], default: 'completed' },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
habitLogSchema.index({ userId: 1, habitId: 1, dateKey: 1 }, { unique: true });

const goalSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['Annual Horizons', 'Creative Studio', 'Physical Sanctuary', 'Financial Autonomy'],
      default: 'Annual Horizons',
    },
    tierLabel: { type: String, default: 'Tier 1 Focus' },
    deadline: { type: String, default: '' },
    isUrgent: { type: Boolean, default: false },
    linkedRoutines: [{ type: String }],
    progress: { type: Number, default: 0, min: 0, max: 100 },
    milestones: [
      {
        id: String,
        title: String,
        completed: { type: Boolean, default: false },
        badge: { type: String, default: '' },
      },
    ],
    keyResults: [
      {
        label: String,
        current: String,
        target: String,
      },
    ],
  },
  { timestamps: true }
);

const transactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    entity: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    category: { type: String, default: 'Essential Foundation' },
    vaultSource: { type: String, default: 'Treasury Operating' },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const envelopeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    limit: { type: Number, required: true, min: 0 },
    spent: { type: Number, default: 0, min: 0 },
    colorToken: { type: String, default: 'primary' },
  },
  { timestamps: true }
);

const noteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    content: { type: String, default: '' },
    collection: { type: String, default: 'Daily Reflections' },
    tags: [{ type: String }],
    mood: { type: String, default: 'Contemplative & Focused' },
    location: { type: String, default: 'Quiet Study' },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

const eventSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    dateKey: { type: String, required: true }, // YYYY-MM-DD
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '10:00' },
    allDay: { type: Boolean, default: false },
    type: { type: String, enum: ['event', 'deadline', 'important'], default: 'event' },
    blockType: { type: String, enum: ['deep_focus', 'restorative', 'hard_stop', 'sync'], default: 'deep_focus' },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const focusSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionType: { type: String, enum: ['work', 'short_break', 'long_break'], default: 'work' },
    durationMinutes: { type: Number, required: true, min: 1 },
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
    taskTitle: { type: String, default: '' },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const healthLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dateKey: { type: String, required: true }, // YYYY-MM-DD
    sleepHours: { type: Number, default: 8.0 },
    sleepQuality: { type: Number, default: 92 },
    deepSleepHours: { type: Number, default: 2.2 },
    remSleepHours: { type: Number, default: 1.8 },
    hydrationLiters: { type: Number, default: 2.5 },
    hydrationTarget: { type: Number, default: 3.2 },
    steps: { type: Number, default: 8420 },
    hrvMs: { type: Number, default: 78 },
    restingHr: { type: Number, default: 52 },
    energyScore: { type: Number, default: 9 },
    anchors: [
      {
        id: String,
        title: String,
        timeLabel: String,
        completed: { type: Boolean, default: false },
      },
    ],
    workouts: [
      {
        id: String,
        title: String,
        category: String,
        durationMinutes: Number,
        rpe: Number,
        notes: String,
      },
    ],
  },
  { timestamps: true }
);

export const Models = {
  users: mongoose.models.User || mongoose.model('User', userSchema),
  tasks: mongoose.models.Task || mongoose.model('Task', taskSchema),
  habits: mongoose.models.Habit || mongoose.model('Habit', habitSchema),
  habitLogs: mongoose.models.HabitLog || mongoose.model('HabitLog', habitLogSchema),
  goals: mongoose.models.Goal || mongoose.model('Goal', goalSchema),
  transactions: mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema),
  envelopes: mongoose.models.Envelope || mongoose.model('Envelope', envelopeSchema),
  notes: mongoose.models.Note || mongoose.model('Note', noteSchema),
  events: mongoose.models.Event || mongoose.model('Event', eventSchema),
  focusSessions: mongoose.models.FocusSession || mongoose.model('FocusSession', focusSessionSchema),
  healthLogs: mongoose.models.HealthLog || mongoose.model('HealthLog', healthLogSchema),
};
