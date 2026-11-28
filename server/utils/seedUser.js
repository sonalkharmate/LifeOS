import { getRepo, generateId } from './repo.js';

function isoDateOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export async function seedStarterWorkspace(userId) {
  const today = isoDateOffset(0);
  const yesterday = isoDateOffset(-1);
  const tomorrow = isoDateOffset(1);

  const tasksRepo = getRepo('tasks');
  const habitsRepo = getRepo('habits');
  const habitLogsRepo = getRepo('habitLogs');
  const goalsRepo = getRepo('goals');
  const txRepo = getRepo('transactions');
  const envRepo = getRepo('envelopes');
  const notesRepo = getRepo('notes');
  const eventsRepo = getRepo('events');
  const focusRepo = getRepo('focusSessions');
  const healthRepo = getRepo('healthLogs');

  await tasksRepo.insertMany([
    {
      userId,
      title: 'Synthesize Q4 Strategic Roadmap & Thesis',
      description: 'Consolidate quarterly research notes into an executive monograph with revised unit metrics.',
      priority: 'high',
      energyColumn: 'deep_work',
      category: 'Strategy',
      durationMinutes: 120,
      dueDate: today,
      dueLabel: 'Due 5:00 PM',
      completed: false,
      marginNotes: 'Keep the architectural philosophy central. Do not dilute the focus by addressing edge cases in the first monograph draft.',
      subtasks: [
        { id: generateId(), title: 'Compile metrics from internal product analytics', completed: true, meta: 'Completed 09:30 AM' },
        { id: generateId(), title: 'Draft executive thesis on intentional retention', completed: true, meta: 'Completed 11:15 AM' },
        { id: generateId(), title: 'Cross-reference with studio operating margins', completed: false, meta: 'Critical block next' },
        { id: generateId(), title: 'Publish brief to executive stakeholders', completed: false, meta: 'Estimated 30m' },
      ],
    },
    {
      userId,
      title: 'Review Kinfolk Editorial Draft',
      description: 'Essays on spatial stillness & typography for autumn volume.',
      priority: 'medium',
      energyColumn: 'deep_work',
      category: 'Writing',
      durationMinutes: 90,
      dueDate: today,
      dueLabel: '2:00 PM',
      completed: false,
      marginNotes: 'Check serif pacing and margin proportions across spread 4.',
      subtasks: [
        { id: generateId(), title: 'Proof opening stanza', completed: true, meta: 'Done' },
        { id: generateId(), title: 'Calibrate pull-quote hierarchy', completed: false, meta: '45m' },
      ],
    },
    {
      userId,
      title: 'Evaluate Relational Schema Migrations',
      description: 'Audit sync latency models across offline journal buffers and cloud state engines.',
      priority: 'low',
      energyColumn: 'deep_work',
      category: 'Architecture',
      durationMinutes: 60,
      dueDate: tomorrow,
      dueLabel: 'Tomorrow',
      completed: false,
      subtasks: [],
    },
    {
      userId,
      title: 'Process Studio Retainers & Invoices',
      description: 'Reconcile monthly accounts, approve vendor billings, and disburse retainer drafts.',
      priority: 'medium',
      energyColumn: 'admin',
      category: 'Finance',
      durationMinutes: 25,
      dueDate: today,
      dueLabel: 'Today',
      completed: false,
      subtasks: [],
    },
    {
      userId,
      title: 'Sign off on Specimen Print Proofs',
      description: 'Color match 120gsm uncoated stock swatch against pressroom proofs.',
      priority: 'high',
      energyColumn: 'admin',
      category: 'Operations',
      durationMinutes: 15,
      dueDate: today,
      dueLabel: 'Due 3:30 PM',
      completed: false,
      subtasks: [],
    },
    {
      userId,
      title: 'Confirm Annual Bio-Screening & Dental',
      description: 'Finalize preventative appointment schedule.',
      priority: 'low',
      energyColumn: 'wellbeing',
      category: 'Health',
      durationMinutes: 10,
      dueDate: today,
      dueLabel: '4:00 PM',
      completed: false,
      subtasks: [],
    },
    {
      userId,
      title: 'Morning Stillness & Tea Preparation',
      description: 'Screen-free sunrise grounding ritual.',
      priority: 'low',
      energyColumn: 'wellbeing',
      category: 'Ritual',
      durationMinutes: 20,
      dueDate: today,
      dueLabel: 'Completed',
      completed: true,
      completedAt: new Date().toISOString(),
      subtasks: [],
    },
  ]);

  const createdHabits = await habitsRepo.insertMany([
    { userId, title: '20-min Morning Meditation', description: 'Breath awareness before checking any inbox', category: 'Morning Cadence', icon: 'self_improvement', targetDaysPerWeek: 7 },
    { userId, title: 'Morning Sunlight (15m)', description: 'Natural light exposure within 30m of waking', category: 'Morning Cadence', icon: 'wb_sunny', targetDaysPerWeek: 7 },
    { userId, title: '10,000 Steps / Trail Walk', description: 'Unplugged outdoor cadence', category: 'Cognitive Vitality', icon: 'directions_walk', targetDaysPerWeek: 6 },
    { userId, title: 'Read 20 Pages Non-Fiction', description: 'Physical paper editions only', category: 'Cognitive Vitality', icon: 'auto_stories', targetDaysPerWeek: 7 },
    { userId, title: 'No Screens after 9:30 PM', description: 'Digital sunset for restorative sleep', category: 'Evening Unwind', icon: 'bedtime', targetDaysPerWeek: 7 },
    { userId, title: 'Journaling & Gratitude', description: 'Three quiet lines before rest', category: 'Evening Unwind', icon: 'edit_note', targetDaysPerWeek: 7 },
  ]);

  const habitLogItems = [];
  for (let i = 0; i < createdHabits.length; i++) {
    const h = createdHabits[i];
    for (let d = -6; d <= 0; d++) {
      // Leave a couple open on today or missed on one day for realistic visual matrix
      if (d === 0 && (i === 2 || i === 4)) continue;
      if (d === -1 && i === 4) {
        habitLogItems.push({ userId, habitId: h._id, dateKey: isoDateOffset(d), status: 'missed' });
        continue;
      }
      if (d === -2 && i === 1) {
        habitLogItems.push({ userId, habitId: h._id, dateKey: isoDateOffset(d), status: 'partial' });
        continue;
      }
      habitLogItems.push({ userId, habitId: h._id, dateKey: isoDateOffset(d), status: 'completed' });
    }
  }
  await habitLogsRepo.insertMany(habitLogItems);

  await goalsRepo.insertMany([
    {
      userId,
      title: 'Publish Architecture Monograph Vol. 1',
      description: 'Comprehensive survey of vernacular dwellings & contemporary spatial calm.',
      category: 'Creative Studio',
      tierLabel: 'Tier 1 Focus',
      deadline: isoDateOffset(28),
      isUrgent: true,
      linkedRoutines: ['500 W/Day', 'Drafting 2h'],
      progress: 75,
      milestones: [
        { id: generateId(), title: 'Complete 12 field essay drafts & citations', completed: true },
        { id: generateId(), title: 'Finalize monochrome photo plate selections', completed: true },
        { id: generateId(), title: 'Select clothbound Japanese linen cover samples', completed: true },
        { id: generateId(), title: 'Review galley proof sheet & grant press sign-off', completed: false, badge: 'Final Lap' },
      ],
      keyResults: [
        { label: 'Total Word Count', current: '48,200', target: '50k' },
        { label: 'Plates Cleared', current: '64', target: '64' },
        { label: 'Advance Orders', current: '380', target: '500' },
      ],
    },
    {
      userId,
      title: 'Somatic Half-Marathon Endurance',
      description: 'Sub-1:45 trail pacing with low-inflammation metabolic recovery.',
      category: 'Physical Sanctuary',
      tierLabel: 'Cardiovascular Base',
      deadline: isoDateOffset(14),
      isUrgent: false,
      linkedRoutines: ['Zone 2 Aerobic', '10k Steps'],
      progress: 67,
      milestones: [
        { id: generateId(), title: 'Build 35 km/week aerobic base', completed: true },
        { id: generateId(), title: 'Complete 18 km tempo simulation', completed: true },
        { id: generateId(), title: '7-day taper & race execution', completed: false, badge: 'Next' },
      ],
      keyResults: [
        { label: 'Weekly Peak', current: '42 km', target: '45 km' },
        { label: 'Resting HR', current: '48 bpm', target: '48 bpm' },
        { label: 'Readiness', current: '94%', target: '90%' },
      ],
    },
    {
      userId,
      title: 'Achieve Off-Grid Sanctuary Reserve',
      description: 'Dedicated liquid escrow for quiet studio retreat acquisition.',
      category: 'Financial Autonomy',
      tierLabel: 'Capital Preservation',
      deadline: isoDateOffset(65),
      isUrgent: true,
      linkedRoutines: ['Bi-weekly Sweeps', 'Zero Discretionary'],
      progress: 65,
      milestones: [
        { id: generateId(), title: 'Phase I: Site Survey Reserve ($50k)', completed: true },
        { id: generateId(), title: 'Phase II: Soil & Water Rights ($120k)', completed: true },
        { id: generateId(), title: 'Phase III: Final Escrow Target ($200k)', completed: false },
      ],
      keyResults: [
        { label: 'Escrow Allocation', current: '$130,000', target: '$200,000' },
        { label: 'Savings Rate', current: '52.8%', target: '50%' },
        { label: 'Runway', current: '18.4 mo', target: '18 mo' },
      ],
    },
  ]);

  await envRepo.insertMany([
    { userId, name: 'Essential Foundation', description: 'Housing, organic farm box, primary utilities', limit: 3500, spent: 3200, colorToken: 'primary' },
    { userId, name: 'Creative Studio & Tools', description: 'Software licenses, print stationery, typography', limit: 1500, spent: 1140, colorToken: 'primary-container' },
    { userId, name: 'Serene Reserve & Growth', description: 'Index allocation, treasury bills, long-term savings', limit: 2000, spent: 1800, colorToken: 'surface-tint' },
    { userId, name: 'Restorative Leisure', description: 'Sauna passes, concert tickets, weekend travel', limit: 600, spent: 700, colorToken: 'tertiary-container' },
  ]);

  await txRepo.insertMany([
    { userId, date: today, entity: 'Studio Strategic Retainer', subtitle: 'Quarterly Advisory Allocation', category: 'Revenue Inflow', vaultSource: 'Treasury Operating', type: 'income', amount: 8500 },
    { userId, date: yesterday, entity: 'Royalty & Editorial Dispatch', subtitle: 'Autumn Volume Distribution', category: 'Revenue Inflow', vaultSource: 'Treasury Operating', type: 'income', amount: 6000 },
    { userId, date: isoDateOffset(-2), entity: 'Artek Furniture Reserve', subtitle: 'Birch Desk Stool Edition', category: 'Creative Studio & Tools', vaultSource: 'Tactile Capital', type: 'expense', amount: 640 },
    { userId, date: isoDateOffset(-4), entity: 'Heirloom Seed & Botanics', subtitle: 'Terrace Greenhouse Provisions', category: 'Essential Foundation', vaultSource: 'Household Living', type: 'expense', amount: 148.5 },
    { userId, date: isoDateOffset(-5), entity: 'Nordic Sauna Membership', subtitle: 'Monthly Recovery Allocation', category: 'Restorative Leisure', vaultSource: 'Discretionary Acct', type: 'expense', amount: 420 },
    { userId, date: isoDateOffset(-7), entity: 'Organic Pantry & Apothecary', subtitle: 'Weekly Biodynamic Basket', category: 'Essential Foundation', vaultSource: 'Household Living', type: 'expense', amount: 216.3 },
  ]);

  await notesRepo.insertMany([
    {
      userId,
      title: 'On the Texture of Morning Light: Spatial Notes',
      content: `There is a precise quarter of an hour before the tea kettle comes to a whistle when the studio window ceases to be glass and transforms into a soft optic prism. The autumn sun doesn't flood; it skims.\n\n> "We find beauty not in the thing itself but in the patterns of shadows, the light and the darkness, that one thing against another creates."\n— Jun'ichirō Tanizaki\n\nTrue craft arrives when you begin cutting away the elements you were most eager to show off. The elegance is in what remains unsaid.`,
      collection: 'Daily Reflections',
      tags: ['#Stillness', '#Aesthetics', '#Architecture'],
      mood: 'Contemplative & Focused',
      location: 'Northern Studio Desk',
      isPinned: true,
    },
    {
      userId,
      title: 'Restraint in Industrial Form & Dieter Rams',
      content: `Ten principles re-read under rain. The tactile resistance of volume dials in 1960s electronics versus frictionless glass surfaces.\n\n- Good design is innovative\n- Good design makes a product useful\n- Good design is aesthetic\n- Good design is as little design as possible`,
      collection: 'Philosophy & Index',
      tags: ['#TypographicRhythm', '#TactileCraft'],
      mood: 'Analytical',
      location: 'Archive Library',
      isPinned: false,
    },
    {
      userId,
      title: 'Solstice Intentions & Cognitive Energy Pools',
      content: `Structuring the calendar not by artificial blocks of urgency, but by the gravitational cadence of daylight and circadian depth. Protect 08:30–12:00 strictly for creative synthesis.`,
      collection: 'Morning Pages',
      tags: ['#Stillness', '#Rituals'],
      mood: 'Grounded',
      location: 'Terrace',
      isPinned: false,
    },
  ]);

  await eventsRepo.insertMany([
    { userId, title: 'Morning Stillness & Matcha', description: 'Sunlight exposure, breathwork, and reading 20 pages.', dateKey: today, startTime: '07:30', endTime: '08:30', blockType: 'restorative', type: 'event', completed: true },
    { userId, title: 'Deep Focus: Architecture Proposal', description: 'Zero notifications. Writing structural schema for Q4 release.', dateKey: today, startTime: '09:00', endTime: '12:00', blockType: 'deep_focus', type: 'deadline', completed: false },
    { userId, title: 'Nourishing Lunch & Forest Walk', description: '30 min offline perimeter walk.', dateKey: today, startTime: '12:00', endTime: '13:00', blockType: 'restorative', type: 'event', completed: false },
    { userId, title: 'Collaborative Critique & Editorial', description: 'Refining print finishes with the art direction guild.', dateKey: today, startTime: '14:00', endTime: '15:15', blockType: 'sync', type: 'important', completed: false },
    { userId, title: 'Autumn Forest Walk & Disconnect', description: 'Leaving phones behind. Unstructured creative reflection.', dateKey: today, startTime: '17:00', endTime: '17:45', blockType: 'hard_stop', type: 'event', completed: false },
    { userId, title: 'Monograph Proof Sign-Off Deadline', description: 'Final pressroom color swatch approval.', dateKey: tomorrow, startTime: '11:00', endTime: '12:00', blockType: 'deep_focus', type: 'deadline', completed: false },
    { userId, title: 'Weekly Synthesis & Planning Ritual', description: 'Review metrics, close week, set next intentions.', dateKey: isoDateOffset(3), startTime: '17:00', endTime: '18:00', blockType: 'restorative', type: 'important', completed: false },
  ]);

  await focusRepo.insertMany([
    { userId, sessionType: 'work', durationMinutes: 50, taskTitle: 'Synthesize Q4 Strategic Roadmap & Thesis', completedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString() },
    { userId, sessionType: 'work', durationMinutes: 45, taskTitle: 'Review Kinfolk Editorial Draft', completedAt: new Date(Date.now() - 1.5 * 3600 * 1000).toISOString() },
    { userId, sessionType: 'work', durationMinutes: 25, taskTitle: 'Deep Focus Block', completedAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString() },
  ]);

  await healthRepo.insertMany([
    {
      userId,
      dateKey: today,
      sleepHours: 8.2,
      sleepQuality: 94,
      deepSleepHours: 2.25,
      remSleepHours: 1.8,
      hydrationLiters: 2.5,
      hydrationTarget: 3.2,
      steps: 8420,
      hrvMs: 78,
      restingHr: 48,
      energyScore: 9,
      anchors: [
        { id: generateId(), title: 'Magnesium Glycinate (400mg)', timeLabel: 'Post-dinner', completed: true },
        { id: generateId(), title: 'Infrared Sauna (25 min @ 65°C)', timeLabel: 'Completed', completed: true },
        { id: generateId(), title: 'Digital Sunset (All screens off)', timeLabel: '21:30', completed: false },
      ],
      workouts: [
        { id: generateId(), title: 'Somatic Breath & Mobility', category: 'Mobility', durationMinutes: 45, rpe: 6.5, notes: 'Thoracic flow, kettlebell halos, psoas release' },
      ],
    },
    { userId, dateKey: isoDateOffset(-1), sleepHours: 8.0, sleepQuality: 91, deepSleepHours: 2.0, remSleepHours: 1.7, hydrationLiters: 3.0, hydrationTarget: 3.2, steps: 9600, hrvMs: 75, restingHr: 49, energyScore: 8, anchors: [], workouts: [] },
    { userId, dateKey: isoDateOffset(-2), sleepHours: 7.8, sleepQuality: 89, deepSleepHours: 1.9, remSleepHours: 1.6, hydrationLiters: 2.8, hydrationTarget: 3.2, steps: 10200, hrvMs: 74, restingHr: 50, energyScore: 8, anchors: [], workouts: [] },
    { userId, dateKey: isoDateOffset(-3), sleepHours: 5.2, sleepQuality: 68, deepSleepHours: 1.1, remSleepHours: 1.0, hydrationLiters: 2.0, hydrationTarget: 3.2, steps: 6100, hrvMs: 62, restingHr: 54, energyScore: 6, anchors: [], workouts: [] },
    { userId, dateKey: isoDateOffset(-4), sleepHours: 8.8, sleepQuality: 96, deepSleepHours: 2.5, remSleepHours: 2.1, hydrationLiters: 3.2, hydrationTarget: 3.2, steps: 11400, hrvMs: 82, restingHr: 47, energyScore: 9, anchors: [], workouts: [] },
    { userId, dateKey: isoDateOffset(-5), sleepHours: 8.1, sleepQuality: 92, deepSleepHours: 2.1, remSleepHours: 1.8, hydrationLiters: 2.9, hydrationTarget: 3.2, steps: 8900, hrvMs: 77, restingHr: 49, energyScore: 9, anchors: [], workouts: [] },
    { userId, dateKey: isoDateOffset(-6), sleepHours: 7.5, sleepQuality: 87, deepSleepHours: 1.8, remSleepHours: 1.5, hydrationLiters: 2.6, hydrationTarget: 3.2, steps: 7800, hrvMs: 72, restingHr: 50, energyScore: 8, anchors: [], workouts: [] },
  ]);
}
