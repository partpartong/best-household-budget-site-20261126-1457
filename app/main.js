// Hearth & Ledger — main.
//
// Boots the app: loads the household's state, routes between the six
// sections by hash, and wires every control — adding a transaction,
// deleting one, changing a budget, paying a bill, adding to a goal —
// so each one updates the state, saves it, and re-renders the section
// it lives in (and the dashboard figures that depend on it).

import { loadState, saveState, resetState } from './data.js';
import {
  renderDashboard, renderTransactions, renderBudgets,
  renderBills, renderGoals, renderReports,
} from './views.js';

const ROUTES = {
  '/dashboard': { view: 'view-dashboard', render: renderDashboard, title: 'Dashboard' },
  '/transactions': { view: 'view-transactions', render: renderTransactions, title: 'Transactions' },
  '/budgets': { view: 'view-budgets', render: renderBudgets, title: 'Budgets' },
  '/bills': { view: 'view-bills', render: renderBills, title: 'Bills' },
  '/goals': { view: 'view-goals', render: renderGoals, title: 'Savings Goals' },
  '/reports': { view: 'view-reports', render: renderReports, title: 'Reports' },
};

let state = loadState();
let txFilter = { q: '', cat: 'all', type: 'all' };

function currentRoute() {
  const hash = window.location.hash || '#/dashboard';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/dashboard';
}

function render() {
  const path = currentRoute();
  const route = ROUTES[path];
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById(route.view).classList.add('active');
  document.querySelectorAll('.nav-link').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
  });
  document.getElementById('page-title').textContent = route.title;
  if (path === '/transactions') route.render(state, txFilter);
  else route.render(state);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

function addTransaction(form) {
  const data = new FormData(form);
  const amount = Math.abs(parseFloat(data.get('amount')));
  if (!amount || amount <= 0) return;
  const type = data.get('type');
  state.transactions.push({
    id: uid('t'),
    date: data.get('date') || '2026-11-26',
    description: String(data.get('description') || '').trim() || 'Untitled',
    category: data.get('category'),
    amount: type === 'income' ? amount : -amount,
    type,
  });
  form.reset();
  form.querySelector('[name="date"]').value = '2026-11-26';
  rerender();
}

function createGoal(form) {
  const data = new FormData(form);
  state.goals.push({
    id: uid('g'),
    name: String(data.get('name') || '').trim() || 'New goal',
    target: Math.max(1, parseFloat(data.get('target')) || 1),
    saved: Math.max(0, parseFloat(data.get('saved')) || 0),
    note: String(data.get('note') || '').trim(),
  });
  rerender();
}

function contributeToGoal(form) {
  const data = new FormData(form);
  const amount = Math.abs(parseFloat(data.get('amount')));
  if (!amount || amount <= 0) return;
  const goal = state.goals.find((g) => g.id === form.dataset.goal);
  if (!goal) return;
  goal.saved += amount;
  state.transactions.push({
    id: uid('t'),
    date: '2026-11-26',
    description: 'Transfer to ' + goal.name,
    category: 'savings',
    amount: -amount,
    type: 'expense',
  });
  rerender();
}

document.addEventListener('submit', (ev) => {
  const form = ev.target;
  ev.preventDefault();
  if (form.id === 'tx-form') addTransaction(form);
  else if (form.id === 'goal-form') createGoal(form);
  else if (form.classList.contains('goal-form')) contributeToGoal(form);
});

document.addEventListener('click', (ev) => {
  const del = ev.target.closest('[data-del]');
  if (del) {
    state.transactions = state.transactions.filter((t) => t.id !== del.dataset.del);
    rerender();
    return;
  }
  const bill = ev.target.closest('[data-bill]');
  if (bill) {
    const b = state.bills.find((x) => x.id === bill.dataset.bill);
    if (b) b.paid = !b.paid;
    rerender();
  }
});

document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'tx-search') {
    txFilter.q = t.value;
    renderTransactions(state, txFilter);
    const input = document.getElementById('tx-search');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    return;
  }
  if (t.id === 'tx-cat') {
    txFilter.cat = t.value;
    renderTransactions(state, txFilter);
    return;
  }
  if (t.id === 'tx-type') {
    txFilter.type = t.value;
    renderTransactions(state, txFilter);
  }
});

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset && t.dataset.budget) {
    const v = Math.max(0, parseFloat(t.value) || 0);
    state.budgets[t.dataset.budget] = v;
    rerender();
  }
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset the Millers’ budget back to the sample month? Your changes will be lost.')) {
    state = resetState();
    txFilter = { q: '', cat: 'all', type: 'all' };
    rerender();
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => {
  // Charts are drawn to their element size, so a resize redraws them.
  if (currentRoute() === '/dashboard') renderDashboard(state);
  if (currentRoute() === '/reports') renderReports(state);
});

render();
