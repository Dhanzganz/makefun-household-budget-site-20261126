// Dapur & Dompet — app. One job: boot the site, route hashes, and wire every control.

import { viewBudget, viewDashboard, viewGoals, viewBills, viewInsights, viewTransactions } from './views.js';
import {
  addToGoal, addTransaction, deleteTransaction, formatRupiah,
  resetToSeed, state, toggleBill, updateTransaction,
} from './state.js';

const view = document.getElementById('view');
const filter = { q: '', cat: 'semua', type: 'semua' };
let editingId = null;

const ROUTES = {
  '': viewDashboard,
  '/': viewDashboard,
  '/transaksi': () => viewTransactions(filter),
  '/anggaran': viewBudget,
  '/tujuan': viewGoals,
  '/tagihan': viewBills,
  '/wawasan': viewInsights,
};

function route() {
  const hash = (location.hash || '#/').replace(/^#/, '');
  const render = ROUTES[hash] || viewDashboard;
  view.innerHTML = render();
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

// --- transactions form: add, or save an edit started by an "Ubah" button ---
function submitTxForm(event) {
  event.preventDefault();
  const date = document.getElementById('fDate').value;
  const desc = document.getElementById('fDesc').value.trim();
  const cat = document.getElementById('fCat').value;
  const type = document.getElementById('fType').value;
  const amount = Math.round(Number(document.getElementById('fAmount').value));
  if (!date || !desc || !(amount > 0)) return;
  const tx = { date, desc, category: type === 'income' ? 'gaji' : cat, type, amount };
  if (editingId) {
    updateTransaction(editingId, tx);
    editingId = null;
    document.getElementById('formTitle').textContent = 'Tambah transaksi';
    document.getElementById('txSubmit').textContent = 'Tambah';
  } else {
    addTransaction(tx);
  }
  event.target.reset();
  document.getElementById('fDate').value = '2026-11-26';
  rerender();
}

function startEdit(id) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  editingId = id;
  document.getElementById('fDate').value = tx.date;
  document.getElementById('fDesc').value = tx.desc;
  document.getElementById('fCat').value = tx.category;
  document.getElementById('fType').value = tx.type;
  document.getElementById('fAmount').value = tx.amount;
  document.getElementById('formTitle').textContent = 'Ubah transaksi';
  document.getElementById('txSubmit').textContent = 'Simpan perubahan';
  document.getElementById('fDesc').focus();
  window.scrollTo(0, 0);
}

// --- one delegated listener for everything inside #view ---
view.addEventListener('submit', (event) => {
  if (event.target.id === 'txForm') submitTxForm(event);
});

view.addEventListener('input', (event) => {
  if (event.target.id === 'q') {
    filter.q = event.target.value;
    const pos = event.target.selectionStart;
    rerender();
    const q = document.getElementById('q');
    if (q) { q.focus(); q.setSelectionRange(pos, pos); }
  }
});

view.addEventListener('change', (event) => {
  if (event.target.id === 'fCatFilter') { filter.cat = event.target.value; rerender(); }
  if (event.target.id === 'fTypeFilter') { filter.type = event.target.value; rerender(); }
  if (event.target.id === 'fCat') {
    document.getElementById('fType').value = event.target.value === 'gaji' ? 'income' : 'expense';
  }
  if (event.target.id === 'fType') {
    if (event.target.value === 'income') document.getElementById('fCat').value = 'gaji';
  }
});

view.addEventListener('click', (event) => {
  const del = event.target.closest('[data-del]');
  if (del) {
    const tx = state.transactions.find((t) => t.id === del.dataset.del);
    if (tx && confirm('Hapus transaksi "' + tx.desc + '" (' + formatRupiah(tx.amount) + ')?')) {
      deleteTransaction(tx.id);
      rerender();
    }
    return;
  }
  const edit = event.target.closest('[data-edit]');
  if (edit) { startEdit(edit.dataset.edit); return; }
  const bill = event.target.closest('[data-bill]');
  if (bill) { toggleBill(bill.dataset.bill); rerender(); return; }
  const goal = event.target.closest('[data-goal]');
  if (goal) {
    const input = document.getElementById('add-' + goal.dataset.goal);
    const amount = Math.round(Number(input.value));
    if (!(amount > 0)) { input.focus(); return; }
    addToGoal(goal.dataset.goal, amount);
    rerender();
    return;
  }
  if (event.target.id === 'resetData') {
    if (confirm('Kembalikan semua angka contoh November 2026? Perubahan Anda akan hilang.')) {
      resetToSeed();
      filter.q = ''; filter.cat = 'semua'; filter.type = 'semua';
      rerender();
    }
  }
});

window.addEventListener('hashchange', route);
route();
