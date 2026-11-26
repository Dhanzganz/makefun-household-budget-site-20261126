// Dapur & Dompet — state. One job: hold the household data, persist it, and answer
// the questions every view asks (totals, per-category spend, weekly spend).

import { CATEGORIES, DAYS_IN_MONTH, TODAY, seedState } from './data.js';

const STORAGE_KEY = 'dapur-dompet-v1';

export const state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.transactions)) return seedState();
    return saved;
  } catch {
    return seedState();
  }
}

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the site still works for this visit.
  }
}

export function resetToSeed() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  save();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Lainnya', color: '#8a8f96', budget: 0 };
}

export function incomeTotal() {
  return state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
}

export function expenseTotal() {
  return state.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetTotal() {
  return CATEGORIES.reduce((s, c) => s + c.budget, 0);
}

export function daysLeft() {
  return Math.max(DAYS_IN_MONTH - TODAY, 0);
}

// Money still inside the month's planned budget, spread over the days left.
export function dailyAllowanceLeft() {
  const left = budgetTotal() - expenseTotal();
  const days = daysLeft();
  return days > 0 ? Math.max(Math.floor(left / days), 0) : Math.max(left, 0);
}

// Spending per week of the month (weeks: 1–7, 8–14, 15–21, 22–30), expenses only.
export function weeklySpend() {
  const weeks = [0, 0, 0, 0];
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    const day = Number(String(t.date).slice(8, 10)) || 1;
    const idx = Math.min(Math.floor((day - 1) / 7), 3);
    weeks[idx] += t.amount;
  }
  return weeks;
}

export function biggestExpense() {
  const expenses = state.transactions.filter((t) => t.type === 'expense');
  if (!expenses.length) return null;
  return expenses.reduce((a, b) => (b.amount > a.amount ? b : a));
}

export function addTransaction(tx) {
  const id = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save();
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  Object.assign(tx, patch);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.paid = !bill.paid;
  save();
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal || !(amount > 0)) return;
  goal.saved = Math.min(goal.saved + amount, goal.target);
  save();
}

export function formatRupiah(n) {
  return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
}

export function formatShort(n) {
  const v = Math.abs(n);
  if (v >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (v >= 1000) return 'Rp ' + Math.round(n / 1000).toLocaleString('id-ID') + ' rb';
  return formatRupiah(n);
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + (names[m - 1] || '') + ' ' + y;
}
