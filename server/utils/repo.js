import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { isMongoConnected } from '../config/db.js';
import { Models } from '../models/schemas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const COLLECTIONS = [
  'users',
  'tasks',
  'habits',
  'habitLogs',
  'goals',
  'transactions',
  'envelopes',
  'notes',
  'events',
  'focusSessions',
  'healthLogs',
];

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const init = {};
    for (const col of COLLECTIONS) init[col] = [];
    fs.writeFileSync(STORE_PATH, JSON.stringify(init, null, 2), 'utf8');
  }
}

function readStore() {
  ensureStore();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    for (const col of COLLECTIONS) {
      if (!Array.isArray(parsed[col])) parsed[col] = [];
    }
    return parsed;
  } catch {
    const init = {};
    for (const col of COLLECTIONS) init[col] = [];
    return init;
  }
}

function writeStore(data) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function matchesFilter(doc, filter = {}) {
  for (const [key, val] of Object.entries(filter)) {
    if (val === undefined) continue;
    const docVal = doc[key];
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      if ('$gte' in val && !(String(docVal) >= String(val.$gte))) return false;
      if ('$lte' in val && !(String(docVal) <= String(val.$lte))) return false;
      if ('$in' in val && !val.$in.map(String).includes(String(docVal))) return false;
      continue;
    }
    if (String(docVal) !== String(val)) return false;
  }
  return true;
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (plain._id) plain._id = String(plain._id);
  if (plain.userId) plain.userId = String(plain.userId);
  if (plain.habitId) plain.habitId = String(plain.habitId);
  if (plain.taskId) plain.taskId = String(plain.taskId);
  return plain;
}

export function getRepo(collection) {
  const Model = Models[collection];

  function assertDbAvailable() {
    if (process.env.NODE_ENV === 'production' && !isMongoConnected()) {
      throw new Error('MongoDB connection is required in production; JSON store fallback is disabled.');
    }
  }

  return {
    async find(filter = {}, sortObj = { createdAt: -1 }) {
      if (isMongoConnected()) {
        const docs = await Model.find(filter).sort(sortObj).lean();
        return docs.map(normalizeDoc);
      }
      assertDbAvailable();
      const store = readStore();
      let list = store[collection].filter((d) => matchesFilter(d, filter));
      const [sortKey, sortDir] = Object.entries(sortObj)[0] || ['createdAt', -1];
      list.sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        if (av < bv) return sortDir === 1 ? -1 : 1;
        if (av > bv) return sortDir === 1 ? 1 : -1;
        return 0;
      });
      return list.map(normalizeDoc);
    },

    async findOne(filter = {}) {
      if (isMongoConnected()) {
        const doc = await Model.findOne(filter).lean();
        return normalizeDoc(doc);
      }
      assertDbAvailable();
      const store = readStore();
      const found = store[collection].find((d) => matchesFilter(d, filter));
      return normalizeDoc(found);
    },

    async create(payload) {
      if (isMongoConnected()) {
        const created = await Model.create(payload);
        return normalizeDoc(created);
      }
      assertDbAvailable();
      const store = readStore();
      const now = new Date().toISOString();
      const doc = {
        ...payload,
        _id: payload._id ? String(payload._id) : generateId(),
        createdAt: now,
        updatedAt: now,
      };
      store[collection].push(doc);
      writeStore(store);
      return normalizeDoc(doc);
    },

    async insertMany(items) {
      if (!items.length) return [];
      if (isMongoConnected()) {
        const docs = await Model.insertMany(items);
        return docs.map(normalizeDoc);
      }
      assertDbAvailable();
      const store = readStore();
      const now = new Date().toISOString();
      const created = items.map((item) => ({
        ...item,
        _id: item._id ? String(item._id) : generateId(),
        createdAt: now,
        updatedAt: now,
      }));
      store[collection].push(...created);
      writeStore(store);
      return created.map(normalizeDoc);
    },

    async updateOne(filter, updates) {
      if (isMongoConnected()) {
        const updated = await Model.findOneAndUpdate(filter, { $set: updates }, { new: true, runValidators: true }).lean();
        return normalizeDoc(updated);
      }
      assertDbAvailable();
      const store = readStore();
      const idx = store[collection].findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) return null;
      const current = store[collection][idx];
      const next = {
        ...current,
        ...updates,
        _id: current._id,
        updatedAt: new Date().toISOString(),
      };
      store[collection][idx] = next;
      writeStore(store);
      return normalizeDoc(next);
    },

    async deleteOne(filter) {
      if (isMongoConnected()) {
        const res = await Model.deleteOne(filter);
        return res.deletedCount > 0;
      }
      assertDbAvailable();
      const store = readStore();
      const idx = store[collection].findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) return false;
      store[collection].splice(idx, 1);
      writeStore(store);
      return true;
    },

    async deleteMany(filter) {
      if (isMongoConnected()) {
        const res = await Model.deleteMany(filter);
        return res.deletedCount;
      }
      assertDbAvailable();
      const store = readStore();
      const before = store[collection].length;
      store[collection] = store[collection].filter((d) => !matchesFilter(d, filter));
      writeStore(store);
      return before - store[collection].length;
    },
  };
}
