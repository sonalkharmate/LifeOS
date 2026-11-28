import express from 'express';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);
router.param('id', validateObjectId);

router.get('/overview', async (req, res, next) => {
  try {
    const [transactions, envelopes] = await Promise.all([
      getRepo('transactions').find({ userId: req.user.id }, { date: -1 }),
      getRepo('envelopes').find({ userId: req.user.id }, { createdAt: 1 }),
    ]);

    const totalIncome = transactions.filter((t) => t.type === 'income').reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const totalBudgetCap = envelopes.reduce((acc, e) => acc + Number(e.limit || 0), 0);
    const baseNetWorth = 140000;
    const netWorth = baseNetWorth + (totalIncome - totalExpense);
    const monthlyBurn = totalExpense || 1;
    const runwayMonths = Number((netWorth / Math.max(monthlyBurn, 2500)).toFixed(1));

    return res.json({
      success: true,
      data: {
        summary: {
          netWorth,
          monthlyInflow: totalIncome,
          monthlyOutflow: totalExpense,
          budgetCap: totalBudgetCap || 8000,
          runwayMonths,
          savingsRate: totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 1000) / 10) : 0,
        },
        envelopes,
        transactions,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/transactions', async (req, res, next) => {
  try {
    const { date, entity, subtitle, category, vaultSource, type, amount } = req.body;
    if (!entity || amount === undefined) {
      return res.status(400).json({ success: false, message: 'Entity and amount are required.' });
    }
    const parsedAmount = Math.abs(Number(amount) || 0);
    const txType = type === 'income' ? 'income' : 'expense';
    const catName = String(category || (txType === 'income' ? 'Revenue Inflow' : 'Essential Foundation'));

    const created = await getRepo('transactions').create({
      userId: req.user.id,
      date: date || new Date().toISOString().slice(0, 10),
      entity: String(entity).trim(),
      subtitle: String(subtitle || ''),
      category: catName,
      vaultSource: String(vaultSource || 'Treasury Operating'),
      type: txType,
      amount: parsedAmount,
    });

    // Update matching envelope spent if expense
    if (txType === 'expense') {
      const envRepo = getRepo('envelopes');
      const env = await envRepo.findOne({ userId: req.user.id, name: catName });
      if (env) {
        await envRepo.updateOne({ _id: env._id, userId: req.user.id }, { spent: Number(env.spent || 0) + parsedAmount });
      }
    }

    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.delete('/transactions/:id', async (req, res, next) => {
  try {
    const txRepo = getRepo('transactions');
    const existing = await txRepo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Transaction not found.' });

    if (existing.type === 'expense') {
      const envRepo = getRepo('envelopes');
      const env = await envRepo.findOne({ userId: req.user.id, name: existing.category });
      if (env) {
        await envRepo.updateOne({ _id: env._id, userId: req.user.id }, { spent: Math.max(0, Number(env.spent || 0) - Number(existing.amount || 0)) });
      }
    }
    await txRepo.deleteOne({ _id: req.params.id, userId: req.user.id });
    return res.json({ success: true, message: 'Transaction deleted.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/envelopes', async (req, res, next) => {
  try {
    const { name, description, limit, spent } = req.body;
    if (!name || limit === undefined) {
      return res.status(400).json({ success: false, message: 'Envelope name and limit are required.' });
    }
    const created = await getRepo('envelopes').create({
      userId: req.user.id,
      name: String(name).trim(),
      description: String(description || ''),
      limit: Number(limit) || 500,
      spent: Number(spent) || 0,
      colorToken: 'primary',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.patch('/envelopes/:id', async (req, res, next) => {
  try {
    const envRepo = getRepo('envelopes');
    const existing = await envRepo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Envelope not found.' });
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description);
    if (req.body.limit !== undefined) updates.limit = Number(req.body.limit) || 0;
    if (req.body.spent !== undefined) updates.spent = Number(req.body.spent) || 0;
    const updated = await envRepo.updateOne({ _id: req.params.id, userId: req.user.id }, updates);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/envelopes/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('envelopes').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Envelope not found.' });
    return res.json({ success: true, message: 'Envelope deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
