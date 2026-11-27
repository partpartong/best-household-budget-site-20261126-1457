// Hearth & Ledger — data layer.
//
// Holds the sample household dataset, the category catalogue, and the
// tiny localStorage store that keeps every change the household makes.
// The first load seeds a realistic November for the Miller family
// (two incomes, one rent, weekly groceries, the usual bills); after
// that the household's own figures are the ones that load.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f4f' },
  { id: 'groceries', label: 'Groceries', color: '#4c9a6c' },
  { id: 'utilities', label: 'Utilities', color: '#d9a441' },
  { id: 'transport', label: 'Transport', color: '#4a7fb5' },
  { id: 'dining', label: 'Dining Out', color: '#c96a4a' },
  { id: 'entertainment', label: 'Entertainment', color: '#8a6fb8' },
  { id: 'health', label: 'Health', color: '#c94f6d' },
  { id: 'kids', label: 'Kids & School', color: '#3fa7a0' },
  { id: 'clothing', label: 'Clothing', color: '#7a8a99' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#b08954' },
  { id: 'personal', label: 'Personal', color: '#5b7a5e' },
  { id: 'savings', label: 'Savings', color: '#2e7d32' },
];

export const MONTHS = [
  { key: '2026-06', label: 'Jun', income: 5200, spent: 3980 },
  { key: '2026-07', label: 'Jul', income: 5200, spent: 4210 },
  { key: '2026-08', label: 'Aug', income: 5350, spent: 4450 },
  { key: '2026-09', label: 'Sep', income: 5200, spent: 3890 },
  { key: '2026-10', label: 'Oct', income: 5200, spent: 4120 },
  { key: '2026-11', label: 'Nov', income: 5200, spent: 3511.12 },
];

const STORE_KEY = 'hearth-ledger-v1';

function seedTransactions() {
  // id, date, description, category, amount (negative = money out), type
  const rows = [
    ['t01', '2026-11-01', 'Salary — Alex Miller', 'income', 3800.00, 'income'],
    ['t02', '2026-11-01', 'Rent — Maple Court Apartments', 'housing', -1650.00, 'expense'],
    ['t03', '2026-11-02', 'Whole Foods Market', 'groceries', -86.40, 'expense'],
    ['t04', '2026-11-03', 'Shell Fuel — unleaded', 'transport', -42.15, 'expense'],
    ['t05', '2026-11-04', 'Netflix', 'subscriptions', -15.49, 'expense'],
    ['t06', '2026-11-05', 'Salary — Jordan Miller (part-time)', 'income', 1400.00, 'income'],
    ['t07', '2026-11-06', "Trader Joe's", 'groceries', -74.20, 'expense'],
    ['t08', '2026-11-07', 'Electric — City Power', 'utilities', -118.60, 'expense'],
    ['t09', '2026-11-08', 'Olive Garden — family dinner', 'dining', -64.80, 'expense'],
    ['t10', '2026-11-09', 'CVS Pharmacy', 'health', -38.25, 'expense'],
    ['t11', '2026-11-10', "Amazon — school supplies", 'kids', -52.40, 'expense'],
    ['t12', '2026-11-11', 'Internet — FiberNet', 'utilities', -59.99, 'expense'],
    ['t13', '2026-11-12', 'Costco — weekly groceries', 'groceries', -132.75, 'expense'],
    ['t14', '2026-11-13', 'AMC — movie night', 'entertainment', -34.00, 'expense'],
    ['t15', '2026-11-14', 'Gas — City Gas', 'utilities', -58.30, 'expense'],
    ['t16', '2026-11-15', 'Car payment — Honda Finance', 'transport', -212.00, 'expense'],
    ['t17', '2026-11-16', 'Target — winter clothes', 'clothing', -68.90, 'expense'],
    ['t18', '2026-11-17', 'Spotify', 'subscriptions', -11.99, 'expense'],
    ['t19', '2026-11-18', 'Whole Foods Market', 'groceries', -91.55, 'expense'],
    ['t20', '2026-11-19', 'Pediatrician copay', 'health', -35.00, 'expense'],
    ['t21', '2026-11-20', "Domino's — pizza night", 'dining', -28.50, 'expense'],
    ['t22', '2026-11-21', 'Shell Fuel — unleaded', 'transport', -38.75, 'expense'],
    ['t23', '2026-11-22', 'Water — City Water', 'utilities', -44.80, 'expense'],
    ['t24', '2026-11-23', 'FitLife Gym — monthly', 'health', -29.00, 'expense'],
    ['t25', '2026-11-24', 'School lunch fees', 'kids', -45.00, 'expense'],
    ['t26', '2026-11-25', 'Safeway — groceries', 'groceries', -78.30, 'expense'],
    ['t27', '2026-11-26', 'Transfer to emergency fund', 'savings', -400.00, 'expense'],
  ];
  return rows.map(([id, date, description, category, amount, type]) => ({
    id, date, description, category, amount, type,
  }));
}

function seedState() {
  return {
    household: 'The Miller Family',
    month: '2026-11',
    monthLabel: 'November 2026',
    budgets: {
      housing: 1650,
      groceries: 720,
      utilities: 285,
      transport: 420,
      dining: 180,
      entertainment: 120,
      health: 150,
      kids: 260,
      clothing: 90,
      subscriptions: 45,
      personal: 150,
      savings: 400,
    },
    transactions: seedTransactions(),
    bills: [
      { id: 'b01', name: 'Rent — Maple Court Apartments', amount: 1650.00, dueDay: 1, category: 'housing', paid: true },
      { id: 'b02', name: 'Netflix', amount: 15.49, dueDay: 4, category: 'subscriptions', paid: true },
      { id: 'b03', name: 'Electric — City Power', amount: 118.60, dueDay: 7, category: 'utilities', paid: true },
      { id: 'b04', name: 'Internet — FiberNet', amount: 59.99, dueDay: 11, category: 'utilities', paid: true },
      { id: 'b05', name: 'Gas — City Gas', amount: 58.30, dueDay: 14, category: 'utilities', paid: true },
      { id: 'b06', name: 'Car payment — Honda Finance', amount: 212.00, dueDay: 15, category: 'transport', paid: true },
      { id: 'b07', name: 'Spotify', amount: 11.99, dueDay: 17, category: 'subscriptions', paid: true },
      { id: 'b08', name: 'Water — City Water', amount: 44.80, dueDay: 22, category: 'utilities', paid: true },
      { id: 'b09', name: 'FitLife Gym', amount: 29.00, dueDay: 23, category: 'health', paid: true },
      { id: 'b10', name: 'Phone — T-Mobile', amount: 85.00, dueDay: 28, category: 'utilities', paid: false },
      { id: 'b11', name: 'Home insurance', amount: 132.00, dueDay: 30, category: 'housing', paid: false },
    ],
    goals: [
      { id: 'g01', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials' },
      { id: 'g02', name: 'Family vacation — Hawaii', target: 3500, saved: 1850, note: 'Flights + a week in Maui' },
      { id: 'g03', name: 'New car fund', target: 8000, saved: 2200, note: 'Replace the 2014 Civic' },
      { id: 'g04', name: "Kids' college fund", target: 25000, saved: 4750, note: 'Started when Emma was born' },
    ],
    lastMonthSpent: {
      housing: 1650.00,
      groceries: 688.45,
      utilities: 272.10,
      transport: 388.60,
      dining: 142.75,
      entertainment: 96.00,
      health: 128.40,
      kids: 214.30,
      clothing: 112.50,
      subscriptions: 27.48,
      personal: 96.00,
      savings: 400.00,
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (err) {
    // A damaged store falls back to the seed, never to a blank page.
  }
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    // Private mode or a full store: the page still works for the session.
  }
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#7a8a99' };
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function monthIncome(state) {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(state) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense') out[t.category] = (out[t.category] || 0) + Math.abs(t.amount);
  }
  return out;
}

export function budgetTotal(state) {
  return Object.values(state.budgets).reduce((sum, v) => sum + v, 0);
}
