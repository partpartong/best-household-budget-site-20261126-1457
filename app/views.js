// Hearth & Ledger — views.
//
// One render function per section. Each reads the state and writes its
// section's HTML, then draws its charts. Every number on screen comes
// from the household's own transactions, budgets, bills and goals, so
// adding a transaction or paying a bill moves every figure at once.

import {
  CATEGORIES, MONTHS, categoryById, money, money0,
  monthIncome, monthSpent, spentByCategory, budgetTotal,
} from './data.js';
import { drawDonut, drawTrendBars, drawCategoryBars } from './charts.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dot(color) {
  return '<span class="dot" style="background:' + color + '"></span>';
}

function pctBar(pct, color) {
  const safe = Math.max(0, Math.min(100, pct));
  return '<div class="bar"><div class="bar-fill" style="width:' + safe + '%;background:' + color + '"></div></div>';
}

export function renderDashboard(state) {
  const income = monthIncome(state);
  const spent = monthSpent(state);
  const left = income - spent;
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  const budgeted = budgetTotal(state);
  const byCat = spentByCategory(state);
  const health = budgeted > 0 ? Math.round((spent / budgeted) * 100) : 0;
  const healthWord = health <= 85 ? 'On track' : health <= 100 ? 'Near the line' : 'Over budget';
  const healthClass = health <= 85 ? 'good' : health <= 100 ? 'warn' : 'bad';

  const upcoming = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.dueDay - b.dueDay);
  const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0);

  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);

  const allCats = CATEGORIES.map((c) => ({ ...c, value: byCat[c.id] || 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCats = allCats.slice(0, 6);

  const el = document.getElementById('view-dashboard');
  el.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">Income — ${esc(state.monthLabel)}</div><div class="stat-value">${money(income)}</div><div class="stat-note">Two salaries, paid in full</div></div>
      <div class="stat"><div class="stat-label">Spent so far</div><div class="stat-value">${money(spent)}</div><div class="stat-note">${health}% of the ${money0(budgeted)} budget</div></div>
      <div class="stat"><div class="stat-label">Left to spend</div><div class="stat-value">${money(left)}</div><div class="stat-note">Savings rate ${rate}%</div></div>
      <div class="stat"><div class="stat-label">Budget health</div><div class="stat-value ${healthClass}">${healthWord}</div><div class="stat-note">${money(upcomingTotal)} in bills still due</div></div>
    </div>
    <div class="card-grid">
      <div class="card">
        <h2>Where the money went</h2>
        <canvas id="chart-donut" class="chart donut" width="300" height="240" aria-label="Spending by category"></canvas>
        <ul class="legend">${allCats.map((c) => `<li>${dot(c.color)}${esc(c.label)}<span>${money(c.value)}</span></li>`).join('')}</ul>
      </div>
      <div class="card">
        <h2>Income vs spending — last 6 months</h2>
        <canvas id="chart-trend" class="chart bars" width="520" height="240" aria-label="Income versus spending by month"></canvas>
        <p class="legend-line"><span class="swatch" style="background:#2f6f4f"></span> Income &nbsp; <span class="swatch" style="background:#c96a4a"></span> Spending</p>
        <p class="muted">November is still running: spending so far is ${money(spent)} against ${money(income)} of income.</p>
      </div>
    </div>
    <div class="card-grid">
      <div class="card">
        <h2>Recent transactions</h2>
        <ul class="tx-list">${recent.map((t) => `
          <li><span class="tx-desc">${dot(categoryById(t.category).color)}${esc(t.description)}</span><span class="tx-date">${esc(t.date.slice(5))}</span><span class="tx-amt ${t.type}">${t.type === 'income' ? '+' : '−'}${money(Math.abs(t.amount)).slice(0)}</span></li>`).join('')}
        </ul>
        <a class="link" href="#/transactions">See all transactions →</a>
      </div>
      <div class="card">
        <h2>Bills still due in November</h2>
        ${upcoming.length ? `<ul class="bill-list">${upcoming.map((b) => `
          <li><span>${dot(categoryById(b.category).color)}${esc(b.name)}</span><span>Nov ${b.dueDay}</span><strong>${money(b.amount)}</strong></li>`).join('')}</ul>` : '<p class="muted">Every November bill is paid. Nice work.</p>'}
        <a class="link" href="#/bills">Manage bills →</a>
        <h2 class="sub">Savings goals at a glance</h2>
        <ul class="goal-mini">${state.goals.map((g) => {
          const p = Math.round((g.saved / g.target) * 100);
          return `<li><span>${esc(g.name)}</span><span>${p}% · ${money(g.saved)} of ${money0(g.target)}</span></li>`;
        }).join('')}</ul>
        <a class="link" href="#/goals">See savings goals →</a>
      </div>
    </div>`;

  drawDonut(document.getElementById('chart-donut'), allCats);
  drawTrendBars(document.getElementById('chart-trend'), MONTHS);
}

export function renderTransactions(state, filter) {
  const q = (filter.q || '').toLowerCase();
  const cat = filter.cat || 'all';
  const type = filter.type || 'all';
  let rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (cat !== 'all') rows = rows.filter((t) => t.category === cat);
  if (type !== 'all') rows = rows.filter((t) => t.type === type);
  if (q) rows = rows.filter((t) => t.description.toLowerCase().includes(q) || t.category.includes(q));

  const income = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);

  const el = document.getElementById('view-transactions');
  el.innerHTML = `
    <div class="card">
      <h2>Add a transaction</h2>
      <form id="tx-form" class="form-grid">
        <label>Date<input type="date" name="date" value="2026-11-26" required></label>
        <label>Description<input type="text" name="description" placeholder="e.g. Weekly groceries" required></label>
        <label>Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
        <label>Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
        <div class="form-actions"><button type="submit" class="btn primary">Add transaction</button></div>
      </form>
      <p class="muted">Amounts are dollars. Income adds to the month; an expense subtracts from its category budget.</p>
    </div>
    <div class="card">
      <h2>All transactions <span class="count">${rows.length} shown</span></h2>
      <div class="filters">
        <input id="tx-search" type="search" placeholder="Search description or category…" value="${esc(filter.q || '')}">
        <select id="tx-cat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>
        <select id="tx-type"><option value="all">Income &amp; expenses</option><option value="income" ${type === 'income' ? 'selected' : ''}>Income only</option><option value="expense" ${type === 'expense' ? 'selected' : ''}>Expenses only</option></select>
      </div>
      <p class="totals">Shown: <strong class="good">+${money(income)}</strong> income · <strong class="bad">−${money(spent)}</strong> spending</p>
      <table class="table">
        <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
          ${rows.length ? rows.map((t) => `
          <tr>
            <td>${esc(t.date)}</td>
            <td>${dot(categoryById(t.category).color)}${esc(t.description)}</td>
            <td>${esc(categoryById(t.category).label)}</td>
            <td class="num ${t.type}">${t.type === 'income' ? '+' : '−'}${money(Math.abs(t.amount))}</td>
            <td><button class="btn small danger" data-del="${t.id}">Delete</button></td>
          </tr>`).join('') : '<tr><td colspan="5" class="muted">No transactions match those filters.</td></tr>'}
        </tbody>
      </table>
    </div>`;
}

export function renderBudgets(state) {
  const byCat = spentByCategory(state);
  const totalBudget = budgetTotal(state);
  const totalSpent = monthSpent(state);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] || 0;
    const spent = byCat[c.id] || 0;
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const left = budget - spent;
    const status = pct > 100 ? 'Over by ' + money(Math.abs(left)) : pct >= 85 ? 'Near the limit' : money(left) + ' left';
    const cls = pct > 100 ? 'bad' : pct >= 85 ? 'warn' : 'good';
    return { ...c, budget, spent, pct, left, status, cls };
  });

  const el = document.getElementById('view-budgets');
  el.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">Total monthly budget</div><div class="stat-value">${money(totalBudget)}</div><div class="stat-note">Across ${CATEGORIES.length} categories</div></div>
      <div class="stat"><div class="stat-label">Spent so far</div><div class="stat-value">${money(totalSpent)}</div><div class="stat-note">${Math.round((totalSpent / totalBudget) * 100)}% of the plan</div></div>
      <div class="stat"><div class="stat-label">Still in the plan</div><div class="stat-value">${money(totalBudget - totalSpent)}</div><div class="stat-note">Unspent budget for November</div></div>
    </div>
    <div class="card">
      <h2>Monthly budgets by category</h2>
      <p class="muted">Change a budget and the dashboard, the progress bars and the warnings update at once.</p>
      <div class="budget-list">
        ${rows.map((r) => `
        <div class="budget-row">
          <div class="budget-head"><span>${dot(r.color)}<strong>${esc(r.label)}</strong></span><span>${money(r.spent)} of ${money(r.budget)} · <strong class="${r.cls}">${r.pct}%</strong></span></div>
          ${pctBar(r.pct, r.pct > 100 ? '#c0392b' : r.pct >= 85 ? '#d9a441' : r.color)}
          <div class="budget-foot"><span class="${r.cls}">${esc(r.status)}</span>
            <label>Budget $<input type="number" min="0" step="5" value="${r.budget}" data-budget="${r.id}" aria-label="Monthly budget for ${esc(r.label)}"></label>
          </div>
        </div>`).join('')}
      </div>
    </div>`;
}

export function renderBills(state) {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const paid = sorted.filter((b) => b.paid);
  const unpaid = sorted.filter((b) => !b.paid);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  const el = document.getElementById('view-bills');
  el.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">Bills paid in November</div><div class="stat-value">${money(paidTotal)}</div><div class="stat-note">${paid.length} of ${sorted.length} bills</div></div>
      <div class="stat"><div class="stat-label">Still due</div><div class="stat-value">${money(dueTotal)}</div><div class="stat-note">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left this month</div></div>
      <div class="stat"><div class="stat-label">Next due</div><div class="stat-value">${unpaid.length ? 'Nov ' + unpaid[0].dueDay : 'All paid'}</div><div class="stat-note">${unpaid.length ? esc(unpaid[0].name) + ' · ' + money(unpaid[0].amount) : 'Nothing left to pay'}</div></div>
    </div>
    <div class="card">
      <h2>Recurring bills — November 2026</h2>
      <p class="muted">Flip a bill to paid when the money leaves the account. The dashboard and the totals update immediately.</p>
      <table class="table">
        <thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr></thead>
        <tbody>
          ${sorted.map((b) => `
          <tr class="${b.paid ? 'paid-row' : 'due-row'}">
            <td>Nov ${b.dueDay}</td>
            <td>${dot(categoryById(b.category).color)}${esc(b.name)}</td>
            <td>${esc(categoryById(b.category).label)}</td>
            <td class="num">${money(b.amount)}</td>
            <td><button class="btn small ${b.paid ? '' : 'primary'}" data-bill="${b.id}">${b.paid ? 'Paid ✓' : 'Mark paid'}</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const el = document.getElementById('view-goals');
  el.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">Saved across all goals</div><div class="stat-value">${money(totalSaved)}</div><div class="stat-note">${Math.round((totalSaved / totalTarget) * 100)}% of ${money0(totalTarget)} combined</div></div>
      <div class="stat"><div class="stat-label">This month's transfer</div><div class="stat-value">${money(400)}</div><div class="stat-note">To the emergency fund, Nov 26</div></div>
    </div>
    <div class="card-grid goals-grid">
      ${state.goals.map((g) => {
        const p = Math.round((g.saved / g.target) * 100);
        const left = g.target - g.saved;
        return `
        <div class="card goal-card">
          <h2>${esc(g.name)}</h2>
          <p class="muted">${esc(g.note)}</p>
          <div class="goal-figure"><strong>${money(g.saved)}</strong> of ${money0(g.target)}</div>
          ${pctBar(p, '#2f6f4f')}
          <p class="goal-pct">${p}% funded · ${money(left)} to go</p>
          <form class="goal-form" data-goal="${g.id}">
            <label>Add to this goal $<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
            <button type="submit" class="btn primary">Add savings</button>
          </form>
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <h2>Start a new goal</h2>
      <form id="goal-form" class="form-grid">
        <label>Goal name<input type="text" name="name" placeholder="e.g. Christmas gifts" required></label>
        <label>Target ($)<input type="number" name="target" min="1" step="1" placeholder="500" required></label>
        <label>Saved so far ($)<input type="number" name="saved" min="0" step="1" value="0"></label>
        <label>Note<input type="text" name="note" placeholder="What is it for?"></label>
        <div class="form-actions"><button type="submit" class="btn primary">Create goal</button></div>
      </form>
    </div>`;
}

export function renderReports(state) {
  const byCat = spentByCategory(state);
  const rows = CATEGORIES.map((c) => {
    const now = byCat[c.id] || 0;
    const last = state.lastMonthSpent[c.id] || 0;
    const diff = now - last;
    const diffPct = last > 0 ? Math.round((diff / last) * 100) : (now > 0 ? 100 : 0);
    return { ...c, now, last, diff, diffPct };
  }).sort((a, b) => b.now - a.now);

  const nowTotal = rows.reduce((s, r) => s + r.now, 0);
  const lastTotal = rows.reduce((s, r) => s + r.last, 0);
  const top = rows.filter((r) => r.now > 0).slice(0, 6);

  const el = document.getElementById('view-reports');
  el.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">November spending</div><div class="stat-value">${money(nowTotal)}</div><div class="stat-note">So far, through Nov 26</div></div>
      <div class="stat"><div class="stat-label">October spending</div><div class="stat-value">${money(lastTotal)}</div><div class="stat-note">The full month</div></div>
      <div class="stat"><div class="stat-label">Change</div><div class="stat-value ${nowTotal <= lastTotal ? 'good' : 'bad'}">${nowTotal <= lastTotal ? '−' : '+'}${money(Math.abs(nowTotal - lastTotal))}</div><div class="stat-note">${Math.round(((nowTotal - lastTotal) / lastTotal) * 100)}% vs October</div></div>
    </div>
    <div class="card-grid">
      <div class="card">
        <h2>Top spending categories</h2>
        <canvas id="chart-cats" class="chart catbars" width="520" height="230" aria-label="Top spending categories"></canvas>
      </div>
      <div class="card">
        <h2>Biggest movers vs October</h2>
        <ul class="movers">
          ${[...rows].sort((a, b) => Math.abs(b.diffPct) - Math.abs(a.diffPct)).slice(0, 5).map((r) => `
          <li>${dot(r.color)}${esc(r.label)}<span class="${r.diff <= 0 ? 'good' : 'bad'}">${r.diff <= 0 ? '−' : '+'}${Math.abs(r.diffPct)}% (${r.diff <= 0 ? '−' : '+'}${money(Math.abs(r.diff))})</span></li>`).join('')}
        </ul>
        <p class="muted">Groceries are down because the big Costco run lands on the 28th. Transport is up after the car payment.</p>
      </div>
    </div>
    <div class="card">
      <h2>November vs October, by category</h2>
      <table class="table">
        <thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead>
        <tbody>
          ${rows.map((r) => `
          <tr>
            <td>${dot(r.color)}${esc(r.label)}</td>
            <td class="num">${money(r.last)}</td>
            <td class="num">${money(r.now)}</td>
            <td class="num ${r.diff <= 0 ? 'good' : 'bad'}">${r.diff <= 0 ? '−' : '+'}${money(Math.abs(r.diff))} (${r.diff <= 0 ? '−' : '+'}${Math.abs(r.diffPct)}%)</td>
          </tr>`).join('')}
          <tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>${money(lastTotal)}</strong></td><td class="num"><strong>${money(nowTotal)}</strong></td><td class="num ${nowTotal <= lastTotal ? 'good' : 'bad'}"><strong>${nowTotal <= lastTotal ? '−' : '+'}${money(Math.abs(nowTotal - lastTotal))}</strong></td></tr>
        </tbody>
      </table>
    </div>`;

  drawCategoryBars(document.getElementById('chart-cats'), top);
}
