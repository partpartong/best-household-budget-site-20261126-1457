// Hearth & Ledger — data layer.
//
// The sample household dataset, the category catalogue, and the small
// localStorage store that keeps every change the household makes. The
// first load seeds a realistic November for the Miller family (two
// incomes, one rent, weekly groceries, the usual bills); after that
// the household's own figures are the ones that load.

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

// Six months of income vs spending for the trend chart. November is
// the live month; the rest are closed months.
export const MONTHS = [
  { key: '2026-06', label: 'Jun', income: 5200, spent: 3980 },
  { key: '2026-07', label: 'Jul', income: 5200, spent: 4210 },
  { key: '2026-08', label: 'Aug', income: 5350, spent: 4450 },
  { key: '2026-09', label: 'Sep', income: 5200, spent: 3890 },
  { key: '2026-10', label: 'Oct', income: 5200, spent: 4120 },
  { key: '2026-11', label: 'Nov', income: 5200, spent: 3511.12 },
];

const STORE_KEY = 'hearth-ledger-v1';

// The sample month, as one entry per line: amounts are negative for
// money out, positive for money in.
function seedTransactions() {
  return [
    { id: 't01', date: '2026-11-01', description: 'Salary — Alex Miller', category: 'income', amount: 3800.00, type: 'income' },
    { id: 't02', date: '2026-11-01', description: 'Rent — Maple Court Apartments', category: 'housing', amount: -1650.00, type: 'expense' },
    { id: 't03', date: '2026-11-02', description: 'Whole Foods Market', category: 'groceries', amount: -86.40, type: 'expense' },
    { id: 't04', date: '2026-11-03', description: 'Shell Fuel — unleaded', category: 'transport', amount: -42.15, type: 'expense' },
    { id: 't05', date: '2026-11-04', description: 'Netflix', category: 'subscriptions', amount: -15.49, type: 'expense' },
    { id: 't06', date: '2026-11-05', description: 'Salary — Jordan Miller (part-time)', category: 'income', amount: 1400.00, type: 'income' },
    { id: 't07', date: '2026-11-06', description: "Trader Joe's", category: 'groceries', amount: -74.20, type: 'expense' },
    { id: 't08', date: '2026-11-07', description: 'Electric — City Power', category: 'utilities', amount: -118.60, type: 'expense' },
    { id: 't09', date: '2026-11-08', description: 'Olive Garden — family dinner', category: 'dining', amount: -64.80, type: 'expense' },
    { id: 't10', date: '2026-11-09', description: 'CVS Pharmacy', category: 'health', amount: -38.25, type: 'expense' },
    { id: 't11', date: '2026-11-10', description: 'Amazon — school supplies', category: 'kids', amount: -52.40, type: 'expense' },
    { id: 't12', date: '2026-11-11', description: 'Internet — FiberNet', category: 'utilities', amount: -59.99, type: 'expense' },
    { id: 't13', date: '2026-11-12', description: 'Costco — weekly groceries', category: 'groceries', amount: -132.75, type: 'expense' },
    { id: 't14', date: '2026-11-13', description: 'AMC — movie night', category: 'entertainment', amount: -34.00, type: 'expense' },
    { id: 't15', date: '2026-11-14', description: 'Gas — City Gas', category: 'utilities', amount: -58.30, type: 'expense' },
    { id: 't16', date: '2026-11-15', description: 'Car payment — Honda Finance', category: 'transport', amount: -212.00, type: 'expense' },
    { id: 't17', date: '2026-11-16', description: 'Target — winter clothes', category: 'clothing', amount: -68.90, type: 'expense' },
    { id: 't18', date: '2026-11-17', description: 'Spotify', category: 'subscriptions', amount: -11.99, type: 'expense' },
    { id: 't19', date: '2026-11-18', description: 'Whole Foods Market', category: 'groceries', amount: -91.55, type: 'expense' },
    { id: 't20', date: '2026-11-19', description: 'Pediatrician copay', category: 'health', amount: -35.00, type: 'expense' },
    { id: 't21', date: '2026-11-20', description: "Domino's — pizza night", category: 'dining', amount: -28.50, type: 'expense' },
    { id: 't22', date: '2026-11-21', description: 'Shell Fuel — unleaded', category: 'transport', amount: -38.75, type: 'expense' },
    { id: 't23', date: '2026-11-22', description: 'Water — City Water', category: 'utilities', amount: -44.80, type: 'expense' },
    { id: 't24', date: '2026-11-23', description: 'FitLife Gym — monthly', category: 'health', amount: -29.00, type: 'expense' },
    { id: 't25', date: '2026-11-24', description: 'School lunch fees', category: 'kids', amount: -45.00, type: 'expense' },
    { id: 't26', date: '2026-11-25', description: 'Safeway — groceries', category: 'groceries', amount: -78.30, type: 'expense' },
    { id: 't27', date: '2026-11-26', description: 'Transfer to emergency fund', category: 'savings', amount: -400.00, type: 'expense' },
  ];
}

// October's per-category spending, used by the reports page.
const LAST_MONTH = {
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
};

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
    lastMonthSpent: LAST_MONTH,
  };
}

// ---- Store ----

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

// ---- Lookups and sums ----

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
