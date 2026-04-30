/* ═══════════════════════════════════════
   WealthMS - Wealth Management System
   app.js
   ═══════════════════════════════════════ */

/* ──────────────────────────────────────
   DATA STORE (localStorage)
────────────────────────────────────── */
const loadData = () => {
  const d = localStorage.getItem('wms_data');
  return d ? JSON.parse(d) : null;
};

const saveData = () => {
  localStorage.setItem('wms_data', JSON.stringify(state));
};

// Default seed data
let state = loadData() || {
  user: null,
  holdings: [
    { name: 'Reliance Industries',    type: 'Stock',          qty: 50,  buy: 2450,   cur: 2820,   date: '2025-10-01' },
    { name: 'HDFC Mid-Cap Opp. Fund', type: 'Mutual Fund',    qty: 200, buy: 85,     cur: 98,     date: '2025-08-15' },
    { name: 'Tata Steel Ltd.',        type: 'Stock',          qty: 100, buy: 120,    cur: 142,    date: '2025-09-20' },
    { name: 'SBI Fixed Deposit',      type: 'Fixed Deposit',  qty: 1,   buy: 200000, cur: 216000, date: '2025-07-01' },
    { name: 'Nippon India Gold ETF',  type: 'ETF',            qty: 30,  buy: 560,    cur: 615,    date: '2025-11-10' },
  ],
  expenses: [
    { date: '2026-04-01', cat: 'Rent',           desc: 'Monthly apartment rent',    amt: 18000, mode: 'Bank Transfer' },
    { date: '2026-04-03', cat: 'Food & Dining',  desc: 'Grocery and dining out',    amt: 9500,  mode: 'UPI' },
    { date: '2026-04-05', cat: 'Transport',      desc: 'Petrol + Ola/Uber',         amt: 5500,  mode: 'UPI' },
    { date: '2026-04-08', cat: 'Shopping',       desc: 'Clothes and accessories',   amt: 7000,  mode: 'Credit Card' },
    { date: '2026-04-09', cat: 'Utilities',      desc: 'Electricity + Internet',    amt: 4000,  mode: 'UPI' },
    { date: '2026-04-10', cat: 'Entertainment',  desc: 'OTT subscriptions',         amt: 1500,  mode: 'Credit Card' },
    { date: '2026-04-10', cat: 'Healthcare',     desc: 'Pharmacy',                  amt: 2100,  mode: 'Cash' },
  ],
  incomes: [
    { date: '2026-04-01', src: 'Salary', desc: 'April monthly salary', amt: 80000, tax: 'Yes - TDS Applied' },
  ],
  goals: [
    { name: 'Emergency Fund',   cat: 'Emergency Fund', priority: 'High',   target: 300000,  saved: 180000, deadline: '2026-12-31', notes: '6 months expenses' },
    { name: 'Europe Trip',      cat: 'Travel',         priority: 'Medium', target: 200000,  saved: 65000,  deadline: '2027-06-01', notes: 'Paris + Amsterdam' },
    { name: 'New Laptop',       cat: 'Other',          priority: 'Low',    target: 80000,   saved: 48000,  deadline: '2026-08-01', notes: 'MacBook Pro' },
    { name: 'Home Down Payment',cat: 'Home',           priority: 'High',   target: 1500000, saved: 250000, deadline: '2029-01-01', notes: 'Target 20% down' },
  ]
};

/* ──────────────────────────────────────
   CONSTANTS
────────────────────────────────────── */
const CAT_COLORS = {
  'Rent':          '#378ADD',
  'Food & Dining': '#5DCAA5',
  'Transport':     '#EF9F27',
  'Shopping':      '#D4537E',
  'Utilities':     '#7F77DD',
  'Healthcare':    '#1D9E75',
  'Education':     '#E24B4A',
  'Entertainment': '#BA7517',
  'Travel':        '#0F6E56',
  'EMI / Loan':    '#3C3489',
  'Insurance':     '#888780',
  'Other':         '#B4B2A9',
};

const GOAL_COLORS = ['#1D9E75', '#378ADD', '#EF9F27', '#D4537E', '#7F77DD', '#D85A30'];

const PAGE_META = {
  dashboard: { title: 'Dashboard',         sub: "Welcome back! Here's your financial overview." },
  portfolio:  { title: 'Portfolio',          sub: 'Track your investments & holdings' },
  budget:     { title: 'Budget & Expenses',  sub: 'Monitor income and spending' },
  goals:      { title: 'Financial Goals',    sub: 'Stay on track with your targets' },
  reports:    { title: 'Reports',            sub: 'Insights and financial analytics' },
  advisor:    { title: 'AI Investment Advisor', sub: 'Personalized investment guidance powered by AI' },
  account:    { title: 'Account Settings',   sub: 'Manage your profile and preferences' },
};

/* ──────────────────────────────────────
   UTILITY FUNCTIONS
────────────────────────────────────── */

/**
 * Format a number as Indian Rupee string (absolute value)
 * @param {number} n
 * @returns {string}
 */
function fmt(n) {
  return '₹' + Math.abs(Number(n)).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/**
 * Return today's date as YYYY-MM-DD string
 * @returns {string}
 */
function today() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get the value of a DOM input/select by id
 * @param {string} id
 * @returns {string}
 */
function val(id) {
  return document.getElementById(id).value;
}

/**
 * Clear values of multiple input elements by their ids
 * @param {...string} ids
 */
function clearFields(...ids) {
  ids.forEach(id => { document.getElementById(id).value = ''; });
}

/* ──────────────────────────────────────
   AUTH
────────────────────────────────────── */

/**
 * Switch between Sign In and Register tabs
 * @param {string} t - 'login' or 'register'
 */
function authTab(t) {
  document.querySelectorAll('.auth-tab').forEach(el => el.classList.remove('active'));
  event.currentTarget.classList.add('active');
  document.getElementById('login-form').style.display    = t === 'login'    ? 'block' : 'none';
  document.getElementById('register-form').style.display = t === 'register' ? 'block' : 'none';
}

/**
 * Handle login form submission
 */
function doLogin() {
  const email = val('login-email').trim();
  const pass  = val('login-pass');

  if (!email || !pass) {
    showAlert('login-alert', 'Please enter email and password.', 'danger');
    return;
  }

  // Create default user if none exists (demo mode)
  if (!state.user) {
    state.user = {
      fname:    'Rahul',
      lname:    'Sharma',
      email:    email,
      phone:    '+91 98765 43210',
      risk:     'Moderate',
      currency: 'INR (₹)',
      password: pass,
    };
  }

  saveData();
  showApp();
}

/**
 * Handle registration form submission
 */
function doRegister() {
  const fname = val('reg-fname').trim();
  const lname = val('reg-lname').trim();
  const email = val('reg-email').trim();
  const pass  = val('reg-pass');
  const phone = val('reg-phone').trim();
  const risk  = val('reg-risk');

  if (!fname || !email || !pass) {
    showAlert('reg-alert', 'Please fill all required fields.', 'danger');
    return;
  }

  if (pass.length < 6) {
    showAlert('reg-alert', 'Password must be at least 6 characters.', 'danger');
    return;
  }

  state.user = { fname, lname, email, phone, risk, currency: 'INR (₹)', password: pass };
  saveData();
  showApp();
}

/**
 * Show the main app and hide auth screen
 */
function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('main-app').style.display    = 'flex';

  const u = state.user;
  const initials = ((u.fname || '?')[0] + (u.lname || '?')[0]).toUpperCase();
  document.getElementById('sidebar-avatar').textContent = initials;
  document.getElementById('sidebar-name').textContent   = u.fname + ' ' + u.lname;

  populateAccount();
  renderDashboard();
}

/**
 * Logout — show auth screen
 */
function doLogout() {
  document.getElementById('main-app').style.display    = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
}

/* ──────────────────────────────────────
   NAVIGATION
────────────────────────────────────── */

/**
 * Navigate to a section
 * @param {string} id  - section id key
 * @param {Element} el - nav item element
 */
function nav(id, el) {
  // Update active nav item
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');

  // Show correct section
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById('sec-' + id).classList.add('active');

  // Update topbar
  const m = PAGE_META[id] || {};
  document.getElementById('page-title').textContent = m.title || id;
  document.getElementById('page-sub').textContent   = m.sub   || '';

  // Render section content
  const renders = {
    dashboard: renderDashboard,
    portfolio:  renderPortfolio,
    budget:     renderBudget,
    goals:      renderGoals,
    reports:    renderReports,
    advisor:    renderAdvisor,
    account:    populateAccount,
  };
  if (renders[id]) renders[id]();
}

/* ──────────────────────────────────────
   MODALS
────────────────────────────────────── */

function openModal(id)  { document.getElementById('modal-' + id).classList.add('open'); }
function closeModal(id) { document.getElementById('modal-' + id).classList.remove('open'); }

// Close modal when clicking outside
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => {
    if (e.target === m) m.classList.remove('open');
  });
});

/* ──────────────────────────────────────
   ALERTS
────────────────────────────────────── */

/**
 * Show an inline alert message
 * @param {string} containerId  - id of container element
 * @param {string} message      - message text
 * @param {string} type         - 'success' | 'danger'
 * @param {number} autoClear    - ms after which to clear (0 = don't clear)
 */
function showAlert(containerId, message, type = 'success', autoClear = 0) {
  const el = document.getElementById(containerId);
  el.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  if (autoClear > 0) {
    setTimeout(() => { el.innerHTML = ''; }, autoClear);
  }
}

/* ──────────────────────────────────────
   DASHBOARD
────────────────────────────────────── */

function renderDashboard() {
  const totalInc = state.incomes.reduce((s, e) => s + e.amt, 0);
  const totalExp = state.expenses.reduce((s, e) => s + e.amt, 0);
  const savings  = totalInc - totalExp;

  // Savings metric
  const savEl   = document.getElementById('dash-savings');
  savEl.textContent = fmt(savings);
  savEl.className   = 'metric-value ' + (savings >= 0 ? 'up' : 'down');

  const savNote = document.getElementById('dash-savings-note');
  savNote.textContent = savings >= 0 ? '▲ Positive balance' : '▼ Deficit — review expenses';
  savNote.className   = 'metric-change ' + (savings >= 0 ? 'up' : 'down');

  // Expenses metric
  document.getElementById('dash-expenses').textContent      = fmt(totalExp);
  document.getElementById('dash-expenses-note').textContent = 'Across ' + state.expenses.length + ' transactions';
  document.getElementById('dash-expenses-note').className   = 'metric-change neutral';

  // Expense bars by category
  const cats   = {};
  state.expenses.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amt; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max    = sorted.length ? sorted[0][1] : 1;

  document.getElementById('dash-expense-bars').innerHTML = sorted.length
    ? sorted.map(([c, v]) =>
        `<div class="bar-row">
          <div class="bar-label">${c.split(' ')[0]}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.round(v / max * 100)}%;background:${CAT_COLORS[c] || '#888780'}">${fmt(v)}</div>
          </div>
        </div>`
      ).join('')
    : '<div style="color:var(--text-muted);font-size:13px">No expenses recorded yet.</div>';

  // Goal progress (top 3)
  document.getElementById('dash-goals').innerHTML = state.goals.length
    ? state.goals.slice(0, 3).map((g, i) => {
        const pct = Math.min(100, Math.round(g.saved / g.target * 100));
        return `<div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
            <span style="font-weight:500">${g.name}</span>
            <span style="color:var(--text-secondary)">${pct}% · ${fmt(g.saved)} of ${fmt(g.target)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;background:${GOAL_COLORS[i % GOAL_COLORS.length]}"></div>
          </div>
        </div>`;
      }).join('')
    : '<div style="color:var(--text-muted);font-size:13px">No goals set yet. Add your first goal!</div>';

  // Recent transactions (combined, latest 8)
  const all = [
    ...state.expenses.map(e => ({ ...e, kind: 'expense' })),
    ...state.incomes.map(i  => ({ ...i,  kind: 'income'  })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  document.getElementById('dash-recent').innerHTML = all.length
    ? all.map(r =>
        r.kind === 'expense'
          ? `<tr>
              <td>${r.date}</td>
              <td>${r.desc}</td>
              <td><span class="badge badge-amber">${r.cat}</span></td>
              <td style="color:var(--red-dark);font-weight:500">- ${fmt(r.amt)}</td>
              <td><span class="badge badge-red">Expense</span></td>
            </tr>`
          : `<tr>
              <td>${r.date}</td>
              <td>${r.desc}</td>
              <td><span class="badge badge-blue">${r.src}</span></td>
              <td style="color:var(--green-dark);font-weight:500">+ ${fmt(r.amt)}</td>
              <td><span class="badge badge-green">Income</span></td>
            </tr>`
      ).join('')
    : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.5rem">No transactions yet.</td></tr>';
}

/* ──────────────────────────────────────
   PORTFOLIO
────────────────────────────────────── */

function renderPortfolio() {
  const tbody = document.getElementById('portfolio-tbody');

  if (!state.holdings.length) {
    tbody.innerHTML = '';
    document.getElementById('portfolio-empty').style.display = 'block';
    ['p-invested', 'p-current', 'p-pnl'].forEach(id => {
      document.getElementById(id).textContent = '₹0';
    });
    return;
  }

  document.getElementById('portfolio-empty').style.display = 'none';

  tbody.innerHTML = state.holdings.map((h, i) => {
    const inv = h.qty * h.buy;
    const cur = h.qty * h.cur;
    const pnl = cur - inv;
    const pct = ((pnl / inv) * 100).toFixed(2);
    const cls = pnl >= 0 ? 'badge-green' : 'badge-red';

    return `<tr>
      <td>
        <strong>${h.name}</strong><br>
        <span style="font-size:11px;color:var(--text-muted)">${h.date}</span>
      </td>
      <td><span class="badge badge-blue">${h.type}</span></td>
      <td>${h.qty.toLocaleString('en-IN')}</td>
      <td>${fmt(h.buy)}</td>
      <td>${fmt(h.cur)}</td>
      <td>${fmt(inv)}</td>
      <td style="font-weight:500">${fmt(cur)}</td>
      <td>
        <span class="badge ${cls}">${pnl >= 0 ? '+' : ''}${fmt(pnl)} (${pnl >= 0 ? '+' : ''}${pct}%)</span>
      </td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteHolding(${i})">Remove</button>
      </td>
    </tr>`;
  }).join('');

  // Totals
  const totalInv = state.holdings.reduce((s, h) => s + h.qty * h.buy, 0);
  const totalCur = state.holdings.reduce((s, h) => s + h.qty * h.cur, 0);
  const totalPnl = totalCur - totalInv;

  document.getElementById('p-invested').textContent = fmt(totalInv);
  document.getElementById('p-current').textContent  = fmt(totalCur);

  const pnlEl       = document.getElementById('p-pnl');
  pnlEl.textContent = (totalPnl >= 0 ? '+' : '-') + fmt(totalPnl);
  pnlEl.className   = 'metric-value ' + (totalPnl >= 0 ? 'up' : 'down');
}

function addHolding() {
  const name = val('h-name').trim();
  const qty  = parseFloat(val('h-qty'));
  const buy  = parseFloat(val('h-buy'));
  const cur  = parseFloat(val('h-cur'));

  if (!name || !qty || !buy || !cur) {
    alert('Please fill all fields.');
    return;
  }

  state.holdings.push({
    name,
    type: val('h-type'),
    qty,
    buy,
    cur,
    date: val('h-date') || today(),
  });

  saveData();
  closeModal('holding');
  renderPortfolio();
  clearFields('h-name', 'h-qty', 'h-buy', 'h-cur', 'h-date');
}

function deleteHolding(i) {
  if (!confirm('Remove this holding from your portfolio?')) return;
  state.holdings.splice(i, 1);
  saveData();
  renderPortfolio();
}

/* ──────────────────────────────────────
   BUDGET & EXPENSES
────────────────────────────────────── */

function renderBudget() {
  const totalInc = state.incomes.reduce((s, e) => s + e.amt, 0);
  const totalExp = state.expenses.reduce((s, e) => s + e.amt, 0);
  const balance  = totalInc - totalExp;

  document.getElementById('b-income').textContent  = fmt(totalInc);
  document.getElementById('b-expense').textContent = fmt(totalExp);

  const balEl       = document.getElementById('b-balance');
  balEl.textContent = (balance >= 0 ? '+' : '-') + fmt(balance);
  balEl.className   = 'metric-value ' + (balance >= 0 ? 'up' : 'down');

  // Expenses table
  const expSorted = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('expense-empty').style.display = state.expenses.length ? 'none' : 'block';
  document.getElementById('expense-tbody').innerHTML = expSorted.map(e =>
    `<tr>
      <td>${e.date}</td>
      <td><span class="badge badge-amber">${e.cat}</span></td>
      <td>${e.desc}<br><span style="font-size:11px;color:var(--text-muted)">${e.mode}</span></td>
      <td style="font-weight:500;color:var(--red-dark)">- ${fmt(e.amt)}</td>
      <td>${e.mode}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteExpense(${state.expenses.indexOf(e)})">Delete</button></td>
    </tr>`
  ).join('');

  // Income table
  const incSorted = [...state.incomes].sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById('income-empty').style.display = state.incomes.length ? 'none' : 'block';
  document.getElementById('income-tbody').innerHTML = incSorted.map(e =>
    `<tr>
      <td>${e.date}</td>
      <td><span class="badge badge-green">${e.src}</span></td>
      <td>${e.desc}<br><span style="font-size:11px;color:var(--text-muted)">${e.tax}</span></td>
      <td style="font-weight:500;color:var(--green-dark)">+ ${fmt(e.amt)}</td>
      <td>${e.tax}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteIncome(${state.incomes.indexOf(e)})">Delete</button></td>
    </tr>`
  ).join('');
}

function budgetTab(t, el) {
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('budget-expenses-panel').style.display = t === 'expenses' ? 'block' : 'none';
  document.getElementById('budget-income-panel').style.display   = t === 'income'   ? 'block' : 'none';
}

function addExpense() {
  const amt = parseFloat(val('e-amt'));
  if (!amt) { alert('Enter a valid amount.'); return; }

  state.expenses.push({
    date: val('e-date') || today(),
    cat:  val('e-cat'),
    desc: val('e-desc') || 'Expense',
    amt,
    mode: val('e-mode'),
  });

  saveData();
  closeModal('expense');
  renderBudget();
  clearFields('e-amt', 'e-desc', 'e-date');
}

function deleteExpense(i) {
  if (!confirm('Delete this expense?')) return;
  state.expenses.splice(i, 1);
  saveData();
  renderBudget();
}

function addIncome() {
  const amt = parseFloat(val('i-amt'));
  if (!amt) { alert('Enter a valid amount.'); return; }

  state.incomes.push({
    date: val('i-date') || today(),
    src:  val('i-src'),
    desc: val('i-desc') || 'Income',
    amt,
    tax:  val('i-tax'),
  });

  saveData();
  closeModal('income');
  renderBudget();
  clearFields('i-amt', 'i-desc', 'i-date');
}

function deleteIncome(i) {
  if (!confirm('Delete this income entry?')) return;
  state.incomes.splice(i, 1);
  saveData();
  renderBudget();
}

/* ──────────────────────────────────────
   GOALS
────────────────────────────────────── */

function renderGoals() {
  const listEl = document.getElementById('goals-list');
  document.getElementById('goals-empty').style.display = state.goals.length ? 'none' : 'block';

  const priorityBadge = { High: 'badge-red', Medium: 'badge-amber', Low: 'badge-blue' };

  listEl.innerHTML = state.goals.map((g, i) => {
    const pct      = Math.min(100, Math.round(g.saved / g.target * 100));
    const rem      = g.target - g.saved;
    const daysLeft = Math.round((new Date(g.deadline) - new Date()) / 86400000);

    return `<div class="goal-card">
      <div class="goal-header">
        <div>
          <div class="goal-name">${g.name}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">
            ${g.cat}${g.notes ? ' · ' + g.notes : ''}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="badge ${priorityBadge[g.priority] || 'badge-blue'}">${g.priority}</span>
          <button class="btn btn-sm" onclick="openUpdateGoal(${i})">Update</button>
          <button class="btn btn-danger btn-sm" onclick="deleteGoal(${i})">×</button>
        </div>
      </div>
      <div class="progress-track" style="height:10px;margin-bottom:8px">
        <div class="progress-fill" style="width:${pct}%;background:${GOAL_COLORS[i % GOAL_COLORS.length]}"></div>
      </div>
      <div class="goal-meta">
        <span style="font-weight:500;font-size:13px">${pct}% · ${fmt(g.saved)} saved</span>
        <span>Target: ${fmt(g.target)}</span>
      </div>
      <div class="goal-meta" style="margin-top:4px">
        <span style="color:var(--red-dark)">Remaining: ${fmt(rem)}</span>
        <span>${daysLeft > 0 ? daysLeft + ' days left · ' : 'Deadline: '}${g.deadline}</span>
      </div>
    </div>`;
  }).join('');
}

function addGoal() {
  const name   = val('g-name').trim();
  const target = parseFloat(val('g-target'));

  if (!name || !target) {
    alert('Please fill the goal name and target amount.');
    return;
  }

  state.goals.push({
    name,
    cat:      val('g-cat'),
    priority: val('g-priority'),
    target,
    saved:    parseFloat(val('g-saved')) || 0,
    deadline: val('g-date') || '2027-12-31',
    notes:    val('g-notes'),
  });

  saveData();
  closeModal('goal');
  renderGoals();
  clearFields('g-name', 'g-target', 'g-saved', 'g-notes', 'g-date');
}

function deleteGoal(i) {
  if (!confirm('Delete this goal?')) return;
  state.goals.splice(i, 1);
  saveData();
  renderGoals();
}

function openUpdateGoal(i) {
  document.getElementById('ug-idx').value   = i;
  document.getElementById('ug-name').value  = state.goals[i].name;
  document.getElementById('ug-saved').value = state.goals[i].saved;
  openModal('update-goal');
}

function updateGoalSaved() {
  const i     = parseInt(val('ug-idx'));
  const saved = parseFloat(val('ug-saved'));

  if (isNaN(saved) || saved < 0) {
    alert('Enter a valid saved amount.');
    return;
  }

  state.goals[i].saved = saved;
  saveData();
  closeModal('update-goal');
  renderGoals();
}

/* ──────────────────────────────────────
   REPORTS
────────────────────────────────────── */

function renderReports() {
  const totalInc = state.incomes.reduce((s, e) => s + e.amt, 0);
  const totalExp = state.expenses.reduce((s, e) => s + e.amt, 0);
  const savings  = totalInc - totalExp;

  document.getElementById('r-income').textContent  = fmt(totalInc);
  document.getElementById('r-expense').textContent = fmt(totalExp);

  const rsEl       = document.getElementById('r-savings');
  rsEl.textContent = (savings >= 0 ? '+' : '-') + fmt(savings);
  rsEl.className   = 'metric-value ' + (savings >= 0 ? 'up' : 'down');

  // 6-month bar chart (last 5 months simulated + current)
  const months  = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  const incData = [72000, 80000, 75000, 80000, 78000, totalInc || 80000];
  const expData = [45000, 52000, 49000, 51000, 48000, totalExp || 47600];
  const allMax  = Math.max(...incData, ...expData);

  document.getElementById('monthly-chart').innerHTML = months.map((m, i) => `
    <div style="margin-bottom:10px">
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px;font-weight:500">
        ${m}
        <span style="float:right;color:var(--text-muted)">${fmt(incData[i])} / ${fmt(expData[i])}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:3px">
        <div style="height:12px;border-radius:3px;background:#5DCAA5;width:${Math.round(incData[i] / allMax * 100)}%;min-width:4px"></div>
        <div style="height:12px;border-radius:3px;background:#D85A30;width:${Math.round(expData[i] / allMax * 100)}%;min-width:4px"></div>
      </div>
    </div>`
  ).join('');

  // Category breakdown
  const cats   = {};
  state.expenses.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amt; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const catMax = sorted.length ? sorted[0][1] : 1;

  document.getElementById('cat-chart').innerHTML = sorted.length
    ? sorted.map(([c, v]) =>
        `<div class="bar-row">
          <div class="bar-label">${c.split(' ')[0]}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.round(v / catMax * 100)}%;background:${CAT_COLORS[c] || '#888780'}">${fmt(v)}</div>
          </div>
        </div>`
      ).join('')
    : '<div style="color:var(--text-muted);font-size:13px">No expense data yet.</div>';

  // Health report
  const savingsRate  = totalInc > 0 ? Math.round(savings / totalInc * 100) : 0;
  const goalsOnTrack = state.goals.filter(g => g.saved / g.target >= 0.3).length;
  const portInv      = state.holdings.reduce((s, h) => s + h.qty * h.buy, 0);
  const portPnl      = state.holdings.reduce((s, h) => s + h.qty * (h.cur - h.buy), 0);
  const portGain     = portInv > 0 ? Math.round(portPnl / portInv * 100) : 0;

  const srColor  = savingsRate >= 20 ? '#1D9E75' : savingsRate >= 10 ? '#EF9F27' : '#E24B4A';
  const srTag    = savingsRate >= 20 ? 'Excellent' : savingsRate >= 10 ? 'Moderate' : 'Needs Attention';
  const pgColor  = portGain >= 0 ? '#1D9E75' : '#E24B4A';

  document.getElementById('health-grid').innerHTML = `
    <div class="health-item" style="border-top:3px solid ${srColor}">
      <div class="health-score" style="color:${srColor}">${savingsRate}%</div>
      <div class="health-label">Savings Rate</div>
      <div class="health-tag" style="background:${srColor}1a;color:${srColor}">${srTag}</div>
    </div>
    <div class="health-item" style="border-top:3px solid #378ADD">
      <div class="health-score" style="color:#378ADD">${goalsOnTrack}/${state.goals.length}</div>
      <div class="health-label">Goals On Track</div>
      <div class="health-tag" style="background:#E6F1FB;color:#0C447C">Progressing</div>
    </div>
    <div class="health-item" style="border-top:3px solid ${pgColor}">
      <div class="health-score" style="color:${pgColor}">${portGain >= 0 ? '+' : ''}${portGain}%</div>
      <div class="health-label">Portfolio Return</div>
      <div class="health-tag" style="background:${pgColor}1a;color:${pgColor}">${portGain >= 0 ? 'Positive' : 'Loss'}</div>
    </div>`;
}

/* ──────────────────────────────────────
   ACCOUNT
────────────────────────────────────── */

function populateAccount() {
  const u = state.user || {};
  document.getElementById('acc-fname').value    = u.fname    || '';
  document.getElementById('acc-lname').value    = u.lname    || '';
  document.getElementById('acc-email').value    = u.email    || '';
  document.getElementById('acc-phone').value    = u.phone    || '';
  document.getElementById('acc-risk').value     = u.risk     || 'Moderate';
  document.getElementById('acc-currency').value = u.currency || 'INR (₹)';

  document.getElementById('acc-stat-holdings').textContent = state.holdings.length;
  document.getElementById('acc-stat-goals').textContent    = state.goals.length;
  document.getElementById('acc-stat-txns').textContent     = state.expenses.length + state.incomes.length;
}

function saveAccount() {
  state.user.fname    = val('acc-fname').trim();
  state.user.lname    = val('acc-lname').trim();
  state.user.email    = val('acc-email').trim();
  state.user.phone    = val('acc-phone').trim();
  state.user.risk     = val('acc-risk');
  state.user.currency = val('acc-currency');
  saveData();

  const initials = ((state.user.fname || '?')[0] + (state.user.lname || '?')[0]).toUpperCase();
  document.getElementById('sidebar-avatar').textContent = initials;
  document.getElementById('sidebar-name').textContent   = state.user.fname + ' ' + state.user.lname;

  showAlert('acc-alert', '✓ Account updated successfully.', 'success', 3000);
}

function changePassword() {
  const cur  = val('pwd-cur');
  const nw   = val('pwd-new');
  const conf = val('pwd-conf');

  if (!cur || !nw || !conf) {
    showAlert('pwd-alert', 'Please fill all password fields.', 'danger');
    return;
  }

  if (nw.length < 6) {
    showAlert('pwd-alert', 'New password must be at least 6 characters.', 'danger');
    return;
  }

  if (nw !== conf) {
    showAlert('pwd-alert', 'New passwords do not match.', 'danger');
    return;
  }

  state.user.password = nw;
  saveData();
  clearFields('pwd-cur', 'pwd-new', 'pwd-conf');
  showAlert('pwd-alert', '✓ Password updated successfully.', 'success', 3000);
}

/* ──────────────────────────────────────
   AI INVESTMENT ADVISOR
────────────────────────────────────── */

const RISK_ALLOCATIONS = {
  Conservative: [
    { label: 'Fixed Deposits', pct: 40, color: '#378ADD' },
    { label: 'Debt Funds',     pct: 25, color: '#7F77DD' },
    { label: 'Equity MF',      pct: 15, color: '#5DCAA5' },
    { label: 'Gold',           pct: 12, color: '#EF9F27' },
    { label: 'Stocks',         pct: 8,  color: '#D4537E' },
  ],
  Moderate: [
    { label: 'Equity MF',      pct: 40, color: '#5DCAA5' },
    { label: 'Stocks',         pct: 20, color: '#378ADD' },
    { label: 'Fixed Deposits', pct: 20, color: '#EF9F27' },
    { label: 'Gold',           pct: 12, color: '#D4537E' },
    { label: 'Debt Funds',     pct: 8,  color: '#7F77DD' },
  ],
  Aggressive: [
    { label: 'Stocks',         pct: 45, color: '#1D9E75' },
    { label: 'Equity MF',      pct: 30, color: '#378ADD' },
    { label: 'Crypto/ETF',     pct: 10, color: '#D85A30' },
    { label: 'Gold',           pct: 10, color: '#EF9F27' },
    { label: 'Fixed Deposits', pct: 5,  color: '#7F77DD' },
  ],
};

const RISK_INSTRUMENTS = {
  Conservative: [
    { icon: '🏦', name: 'SBI / HDFC Fixed Deposits', desc: 'Safe 7–8% annual returns. Ideal for capital preservation with guaranteed returns.' },
    { icon: '📜', name: 'Government Bonds / PPF', desc: 'Tax-free returns under Sec 80C. Sovereign guarantee with 7.1% PPF rate.' },
    { icon: '🏛️', name: 'Debt Mutual Funds', desc: 'Short-duration or liquid funds for steady income with lower volatility.' },
    { icon: '🥇', name: 'Sovereign Gold Bonds (SGB)', desc: '2.5% annual interest + gold price appreciation. Better than physical gold.' },
  ],
  Moderate: [
    { icon: '📈', name: 'Nifty 50 Index Fund', desc: 'Low-cost, diversified exposure to top 50 Indian companies. Great for SIP investing.' },
    { icon: '🏦', name: 'HDFC / ICICI Mid-Cap Fund', desc: 'Higher growth potential than large-caps. Suitable for 5+ year horizon.' },
    { icon: '🥇', name: 'Sovereign Gold Bonds (SGB)', desc: 'Hedge against inflation + interest. Better than physical gold or Gold ETF.' },
    { icon: '💹', name: 'Blue-Chip Stocks', desc: 'Reliance, TCS, Infosys, HDFC Bank — stable companies with solid fundamentals.' },
    { icon: '🏛️', name: 'Tax-Saving ELSS Funds', desc: '3-year lock-in, tax deduction up to ₹1.5L under Sec 80C, equity returns.' },
  ],
  Aggressive: [
    { icon: '🚀', name: 'Small & Mid-Cap Stocks', desc: 'High growth potential. Focus on emerging sectors: EV, Defence, Semiconductors.' },
    { icon: '💻', name: 'Sectoral / Thematic Funds', desc: 'Technology, Pharma, Infrastructure funds for concentrated high-growth bets.' },
    { icon: '🌐', name: 'International ETFs', desc: 'Motilal Oswal NASDAQ 100 ETF — diversify beyond India into global tech.' },
    { icon: '⚡', name: 'Momentum Stocks', desc: 'Stocks showing strong price + volume momentum. Use technical analysis.' },
    { icon: '🪙', name: 'Crypto ETFs (regulated)', desc: 'Small 5–10% allocation for high risk-reward. Only invest what you can lose.' },
  ],
};

/**
 * Render the AI Advisor section
 */
function renderAdvisor() {
  const u = state.user || {};
  const risk = u.risk || 'Moderate';

  // Metrics
  const totalInc = state.incomes.reduce((s, e) => s + e.amt, 0);
  const totalExp = state.expenses.reduce((s, e) => s + e.amt, 0);
  const investable = Math.max(0, totalInc - totalExp);
  const portInv  = state.holdings.reduce((s, h) => s + h.qty * h.buy, 0);
  const portCur  = state.holdings.reduce((s, h) => s + h.qty * h.cur, 0);
  const portGain = portInv > 0 ? ((portCur - portInv) / portInv * 100).toFixed(1) : 0;

  document.getElementById('adv-risk').textContent       = risk;
  document.getElementById('adv-investable').textContent = fmt(investable) + '/mo';
  document.getElementById('adv-portfolio').textContent  = fmt(portCur);

  const gainEl = document.getElementById('adv-portfolio-gain');
  gainEl.textContent = (portGain >= 0 ? '▲ +' : '▼ ') + portGain + '% overall return';
  gainEl.className   = 'metric-change ' + (portGain >= 0 ? 'up' : 'down');

  // Allocation chart
  document.getElementById('adv-alloc-subtitle').textContent = `For ${risk} risk profile`;
  const allocs = RISK_ALLOCATIONS[risk] || RISK_ALLOCATIONS.Moderate;
  document.getElementById('adv-allocation-chart').innerHTML = allocs.map(a => `
    <div class="adv-alloc-row">
      <div class="adv-alloc-label">${a.label}</div>
      <div class="adv-alloc-bar">
        <div class="adv-alloc-fill" style="width:${a.pct}%;background:${a.color}">${a.pct}%</div>
      </div>
    </div>`).join('');

  // Instruments
  const instruments = RISK_INSTRUMENTS[risk] || RISK_INSTRUMENTS.Moderate;
  document.getElementById('adv-instruments').innerHTML = instruments.map(inst => `
    <div class="adv-instrument">
      <div class="adv-instrument-icon">${inst.icon}</div>
      <div>
        <div class="adv-instrument-name">${inst.name}</div>
        <div class="adv-instrument-desc">${inst.desc}</div>
      </div>
    </div>`).join('');
}

/**
 * Ask the AI advisor a question
 * @param {string} [prefill] - optional pre-filled question
 */
async function askAdvisor(prefill) {
  const inputEl = document.getElementById('adv-question');
  const question = prefill || inputEl.value.trim();
  if (!question) return;

  inputEl.value = '';

  const u = state.user || {};
  const risk = u.risk || 'Moderate';
  const totalInc = state.incomes.reduce((s, e) => s + e.amt, 0);
  const totalExp = state.expenses.reduce((s, e) => s + e.amt, 0);
  const investable = Math.max(0, totalInc - totalExp);
  const portCur  = state.holdings.reduce((s, h) => s + h.qty * h.cur, 0);
  const goals    = state.goals.map(g => g.name + ' (target: ' + fmt(g.target) + ')').join(', ');
  const holdings = state.holdings.map(h => h.name + ' (' + h.type + ')').join(', ') || 'None yet';

  const responseArea = document.getElementById('adv-response-area');
  const sendBtn = document.getElementById('adv-send-btn');

  // Show thinking indicator
  responseArea.innerHTML = `
    <div class="adv-thinking">
      <div class="adv-dots"><span></span><span></span><span></span></div>
      Analyzing your financial profile…
    </div>`;
  sendBtn.disabled = true;
  sendBtn.textContent = '…';

  const systemPrompt = `You are WealthMS AI Advisor, a knowledgeable Indian personal finance and investment advisor. 
You give clear, practical, and actionable investment guidance specifically tailored to the Indian market (NSE/BSE, mutual funds, SEBI regulations, Indian tax laws like Sec 80C, LTCG/STCG, etc.).

Always tailor advice to the user's specific financial profile. Be specific with fund names, stock categories, or instruments. Use Indian Rupee (₹). Keep responses concise (4–8 sentences or bullet points). 
Always add a brief disclaimer at the end that this is educational, not SEBI-registered advice.

User's financial profile:
- Risk Profile: ${risk}
- Monthly Investable Surplus: ${fmt(investable)}
- Current Portfolio Value: ${fmt(portCur)}
- Current Holdings: ${holdings}
- Financial Goals: ${goals || 'Not set'}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: question }],
      }),
    });

    const data = await response.json();
    const text = data.content?.map(c => c.text || '').join('') || 'Sorry, I could not generate a response.';

    responseArea.innerHTML = `
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;display:flex;align-items:center;gap:6px">
        <span style="background:var(--green-light);color:var(--green-dark);border-radius:10px;padding:2px 8px;font-weight:600;font-size:11px">🤖 AI Advisor</span>
        <span>replied to: <em>"${question}"</em></span>
      </div>
      <div class="adv-bubble">${text.replace(/\n/g, '<br>')}</div>`;
  } catch (err) {
    responseArea.innerHTML = `<div class="adv-bubble" style="background:#fff5f5;border-color:rgba(226,75,74,0.2)">⚠️ Could not connect to AI advisor. Please try again.</div>`;
  }

  sendBtn.disabled = false;
  sendBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9"/></svg> Ask`;
}



// If a user already exists in localStorage, pre-fill email
if (state.user) {
  document.getElementById('login-email').value = state.user.email || '';
}
