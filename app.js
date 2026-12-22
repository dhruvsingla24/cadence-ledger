const STORAGE_KEY = 'cadence.subscriptions.v1';
const SEEDED_KEY = 'cadence.seeded.v1';
const SCHEMA_NAME = 'cadence-subscriptions';
const SCHEMA_VERSION = 1;

const CATEGORIES = [
  'Software',
  'Cloud & Infra',
  'Entertainment',
  'Productivity',
  'Finance & Banking',
  'Utilities',
  'Health & Fitness',
  'News & Media',
  'Other'
];

const CATEGORY_COLORS = {
  'Software': { bar: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', fg: '#1d4ed8' },
  'Cloud & Infra': { bar: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', fg: '#0e7490' },
  'Entertainment': { bar: '#e11d48', bg: '#fff1f2', border: '#fecdd3', fg: '#be123c' },
  'Productivity': { bar: '#059669', bg: '#ecfdf5', border: '#a7f3d0', fg: '#047857' },
  'Finance & Banking': { bar: '#334155', bg: '#f1f5f9', border: '#cbd5e1', fg: '#1e293b' },
  'Utilities': { bar: '#d97706', bg: '#fffbeb', border: '#fde68a', fg: '#b45309' },
  'Health & Fitness': { bar: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', fg: '#15803d' },
  'News & Media': { bar: '#c026d3', bg: '#fdf4ff', border: '#f5d0fe', fg: '#a21caf' },
  'Other': { bar: '#64748b', bg: '#f1f5f9', border: '#cbd5e1', fg: '#475569' }
};

const PAYMENT_TYPE_COLORS = {
  card: '#059669',
  upi: '#2563eb',
  netbanking: '#0891b2',
  wallet: '#d97706',
  other: '#64748b'
};

const CYCLES = {
  weekly: { label: 'Weekly', short: '/wk', factor: 52 / 12 },
  monthly: { label: 'Monthly', short: '/mo', factor: 1 },
  quarterly: { label: 'Quarterly', short: '/qtr', factor: 1 / 3 },
  annual: { label: 'Annual', short: '/yr', factor: 1 / 12 }
};

const STATUSES = {
  active: { label: 'Active', pillClass: 'pill-active' },
  trial: { label: 'Free Trial', pillClass: 'badge-trial' },
  paused: { label: 'Paused', pillClass: 'pill-muted' },
  cancelled: { label: 'Cancelled', pillClass: 'pill-muted' }
};

const PAYMENT_TYPES = {
  card: 'Card',
  upi: 'UPI AutoPay',
  netbanking: 'NetBanking',
  wallet: 'Wallet',
  other: 'Other'
};

const VIEW_META = {
  overview: { title: 'Overview', subtitle: 'Monthly commitments, upcoming renewals, and billing safeguards.' },
  subscriptions: { title: 'All Subscriptions', subtitle: 'Search, filter, sort, and audit every recurring charge in INR.' },
  upcoming: { title: 'Upcoming Renewals', subtitle: 'Scheduled charges and expiring free trials over the next 14 days.' },
  calendar: { title: 'Renewal Calendar', subtitle: 'Inspect exact projected billing dates and trial cutoffs by day.' },
  archived: { title: 'Cancelled / Paused', subtitle: 'Inactive services and recurring spend currently saved.' }
};

const STAT_ICONS = {
  wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  trend: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
  pauseCircle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="10" y1="9" x2="10" y2="15"/><line x1="14" y1="9" x2="14" y2="15"/></svg>',
  piggy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>'
};

const ICONS = {
  external: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4.5 2.5H9.5V7.5M9.5 2.5L2.5 9.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edit: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M11.3 2.7a1.4 1.4 0 0 1 2 2L5.6 12.4l-2.9.8.8-2.9 7.8-7.6Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>',
  pause: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="4" y="3" width="2.8" height="10" rx="0.6" stroke="currentColor" stroke-width="1.35"/><rect x="9.2" y="3" width="2.8" height="10" rx="0.6" stroke="currentColor" stroke-width="1.35"/></svg>',
  play: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4.5 3.2L12.5 8L4.5 12.8V3.2Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>',
  trash: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3 4.5H13M6 4.5V3C6 2.6 6.3 2.3 6.7 2.3H9.3C9.7 2.3 10 2.6 10 3V4.5M4.5 4.5L5.1 13C5.15 13.45 5.5 13.75 5.95 13.75H10.05C10.5 13.75 10.85 13.45 10.9 13L11.5 4.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevLeft: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevRight: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search: '<svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.35"/><path d="M10.5 10.5L13.5 13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>'
};

const today = getStartOfToday();
const state = {
  subscriptions: [],
  activeView: 'overview',
  filters: { search: '', category: 'all', cycle: 'all', status: 'all', paymentMethod: 'all', sort: 'renewal-asc' },
  archivedFilter: 'all',
  calendar: { year: today.getFullYear(), month: today.getMonth(), selectedDate: toISO(today) },
  importPreview: null,
  lastFocused: null,
  confirmCallback: null,
  undoDelete: null
};

function $(id) {
  return document.getElementById(id);
}

function esc(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str ?? '').replace(/[&<>"']/g, function (c) {
    return map[c];
  });
}

function safeUrl(url) {
  try {
    const parsed = new URL(String(url || '').trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch (err) {
    return '';
  }
}

function getStartOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function toISO(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function parseISO(str) {
  if (typeof str !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const mo = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(y, mo - 1, day);
  if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== day) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(d, count) {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate() + count);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addMonths(d, count) {
  const total = d.getMonth() + count;
  const y = d.getFullYear() + Math.floor(total / 12);
  const mo = ((total % 12) + 12) % 12;
  const lastDay = new Date(y, mo + 1, 0).getDate();
  const copy = new Date(y, mo, Math.min(d.getDate(), lastDay));
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function advanceCycle(dateStr, cycle) {
  const d = parseISO(dateStr) || getStartOfToday();
  if (cycle === 'weekly') return toISO(addDays(d, 7));
  if (cycle === 'quarterly') return toISO(addMonths(d, 3));
  if (cycle === 'annual') return toISO(addMonths(d, 12));
  return toISO(addMonths(d, 1));
}

function daysFromToday(dateStr) {
  const d = parseISO(dateStr);
  if (!d) return null;
  return Math.round((d.getTime() - getStartOfToday().getTime()) / 86400000);
}

function fmtDate(str) {
  const d = parseISO(str);
  if (!d) return '—';
  const sameYear = d.getFullYear() === getStartOfToday().getFullYear();
  return d.toLocaleDateString('en-IN', sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtFullDate(str) {
  const d = parseISO(str);
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtRel(str) {
  const n = daysFromToday(str);
  if (n === null) return { text: 'No date', tone: '' };
  if (n < -1) return { text: Math.abs(n) + 'd overdue', tone: 'overdue' };
  if (n === -1) return { text: 'Yesterday', tone: 'overdue' };
  if (n === 0) return { text: 'Due today', tone: 'soon' };
  if (n === 1) return { text: 'Tomorrow', tone: 'soon' };
  return { text: 'In ' + n + ' days', tone: n <= 3 ? 'soon' : '' };
}

function fmtINR(amount) {
  const val = Number(amount);
  if (!Number.isFinite(val)) return '₹0';
  const hasDecimals = Math.abs(val % 1) > 0.005;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  }).format(val);
}

function monthlyEq(amount, cycle) {
  const val = Number(amount);
  if (!Number.isFinite(val) || val <= 0) return 0;
  return val * (CYCLES[cycle] ? CYCLES[cycle].factor : 1);
}

function makeId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

function payKey(sub) {
  return (sub.paymentMethod || '').trim() || 'Unassigned';
}

function dupKey(sub) {
  return [(sub.name || '').trim().toLowerCase(), (sub.cycle || 'monthly').toLowerCase(), (sub.paymentMethod || '').trim().toLowerCase()].join('|');
}

function isLive(sub) {
  return sub.status === 'active' || sub.status === 'trial';
}

function catColor(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
}

function getTrialInfo(sub) {
  if (!sub.trialEndDate || sub.status === 'cancelled' || sub.status === 'paused') return null;
  const end = parseISO(sub.trialEndDate);
  if (!end) return null;
  const cutoff = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
  const hoursLeft = Math.floor((cutoff.getTime() - Date.now()) / 3600000);
  const daysLeft = daysFromToday(sub.trialEndDate);
  if (hoursLeft < 0) return { isTrial: true, isUrgent: false, isExpired: true, hoursLeft, label: 'Trial ended' };
  const isUrgent = hoursLeft <= 72;
  let label = 'Trial ends ' + fmtDate(sub.trialEndDate);
  if (daysLeft === 0) label = hoursLeft <= 1 ? 'Trial ends <1h' : 'Trial ends in ' + hoursLeft + 'h';
  else if (isUrgent) label = 'Trial ends in ' + hoursLeft + 'h';
  return { isTrial: true, isUrgent, isExpired: false, hoursLeft, label };
}

function getPriceChange(sub) {
  const prev = Number(sub.previousAmount);
  const curr = Number(sub.amount);
  if (!Number.isFinite(prev) || prev <= 0 || !Number.isFinite(curr)) return null;
  const delta = curr - prev;
  if (Math.abs(delta) < 0.01) return null;
  return { previous: prev, delta, pct: (delta / prev) * 100, isHike: delta > 0 };
}

function inferPayType(label) {
  const s = String(label || '').toLowerCase();
  if (/[@]|upi|gpay|phonepe|paytm/.test(s)) return 'upi';
  if (/netbank|mandate|nach|ecs/.test(s)) return 'netbanking';
  if (/wallet|amazon pay balance/.test(s)) return 'wallet';
  if (/card|••|visa|master|rupay|hdfc|icici|amex/.test(s)) return 'card';
  return 'other';
}

function buildSeedData() {
  const base = getStartOfToday();
  const rel = function (n) { return toISO(addDays(base, n)); };
  const now = new Date().toISOString();
  const rows = [
    ['seed-netflix', 'Netflix', 'Premium 4K', 'Entertainment', 649, 499, 'monthly', 'active', 2, '', 'HDFC Regalia ••4821', 'card', 'https://www.netflix.com/cancelplan', 'Account -> Membership & Billing -> Cancel Membership before renewal timestamp.'],
    ['seed-figma', 'Figma', 'Professional Seat', 'Productivity', 1250, null, 'monthly', 'trial', 2, 1, 'HDFC Regalia ••4821', 'card', 'https://www.figma.com/settings', 'Team Settings -> Billing -> Downgrade to Starter before trial cutoff.'],
    ['seed-notion', 'Notion', 'Plus + AI Add-on', 'Productivity', 1680, 1350, 'monthly', 'active', 9, '', 'ICICI Amazon Pay ••9014', 'card', 'https://www.notion.so/my-account', 'Settings -> Billing -> Change plan to Free; export workspace backup first.'],
    ['seed-vercel', 'Vercel', 'Pro Hobby Team', 'Cloud & Infra', 1700, null, 'monthly', 'active', 5, '', 'HDFC Regalia ••4821', 'card', 'https://vercel.com/dashboard/settings/billing', 'Pause commercial team projects before downgrading to Hobby.'],
    ['seed-youtube', 'YouTube Premium', 'Family Plan', 'Entertainment', 299, 189, 'monthly', 'active', 4, '', 'UPI: cadence@okhdfcbank', 'upi', 'https://www.youtube.com/paid_memberships', 'Revoke autopay mandate in Google Pay after cancelling on YouTube.'],
    ['seed-icloud', 'iCloud+', '200 GB Storage', 'Cloud & Infra', 219, null, 'monthly', 'active', 12, '', 'UPI: cadence@okicici', 'upi', 'https://account.apple.com/account/manage', 'System Settings -> Apple Account -> iCloud -> Manage Storage.'],
    ['seed-linear', 'Linear', 'Basic Annual', 'Software', 8400, null, 'annual', 'active', 19, '', 'ICICI Amazon Pay ••9014', 'card', 'https://linear.app/settings/billing', 'Settings -> Workspace -> Billing -> Cancel subscription.'],
    ['seed-newspaper', 'The Morning Context', 'Quarterly Briefing', 'News & Media', 900, null, 'quarterly', 'active', 11, '', 'UPI: cadence@okhdfcbank', 'upi', 'https://themorningcontext.com/account', 'Disable auto-renewal at least 24h before billing cycle.'],
    ['seed-readwise', 'Readwise Reader', 'Full Access Trial', 'Productivity', 820, null, 'monthly', 'trial', 2, 2, 'ICICI Amazon Pay ••9014', 'card', 'https://readwise.io/accounts/billing', 'Account -> Billing -> End trial without charge.'],
    ['seed-cult', 'Cult.fit', 'Elite Weekly Pass', 'Health & Fitness', 349, null, 'weekly', 'active', 3, '', 'UPI: cadence@okicici', 'upi', 'https://www.cult.fit/profile/subscriptions', 'Pause or turn off AutoPay directly inside Cult app -> Profile -> Orders.'],
    ['seed-spotify', 'Spotify', 'Individual', 'Entertainment', 119, null, 'monthly', 'paused', 25, '', 'UPI: cadence@okhdfcbank', 'upi', 'https://www.spotify.com/in-en/account/overview/', 'Paused while evaluating family plan alternatives.'],
    ['seed-adobe', 'Adobe Creative Cloud', 'Photography 20GB', 'Software', 1995, 1675, 'monthly', 'cancelled', '', '', 'HDFC Regalia ••4821', 'card', 'https://account.adobe.com/plans', 'Cancelled due to price increase; confirmation receipt saved.']
  ];
  return rows.map(function (r) {
    return {
      id: r[0], name: r[1], plan: r[2], category: r[3], amount: r[4], previousAmount: r[5],
      cycle: r[6], status: r[7], nextRenewalDate: r[8] === '' ? '' : rel(r[8]),
      trialEndDate: r[9] === '' ? '' : rel(r[9]), paymentMethod: r[10], paymentType: r[11],
      cancelUrl: r[12], cancelNotes: r[13], createdAt: now, updatedAt: now
    };
  });
}

function saveSubscriptions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.subscriptions));
    localStorage.setItem(SEEDED_KEY, '1');
  } catch (err) {
    showToast('Could not save to localStorage (storage may be full).', true);
  }
}

function loadSubscriptions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.subscriptions = parsed.map(function (item) {
          return sanitizeRecord(item).record;
        }).filter(Boolean);
        return;
      }
    }
    if (!localStorage.getItem(SEEDED_KEY)) {
      state.subscriptions = buildSeedData();
      localStorage.setItem(SEEDED_KEY, '1');
      saveSubscriptions();
    } else {
      state.subscriptions = [];
    }
  } catch (err) {
    state.subscriptions = [];
  }
}

function sanitizeRecord(raw, prefix) {
  const label = prefix || '';
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { record: null, error: label + 'Record is not an object.' };
  }
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 80) : '';
  if (!name) return { record: null, error: label + 'Missing service name.' };
  const amount = Number(raw.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { record: null, error: label + '"' + name + '" has an invalid amount.' };
  const cycle = String(raw.cycle || 'monthly').toLowerCase();
  if (!CYCLES[cycle]) return { record: null, error: label + '"' + name + '" has unsupported cycle.' };
  const status = String(raw.status || 'active').toLowerCase();
  if (!STATUSES[status]) return { record: null, error: label + '"' + name + '" has unsupported status.' };

  let previousAmount = null;
  if (raw.previousAmount !== null && raw.previousAmount !== undefined && raw.previousAmount !== '') {
    const prev = Number(raw.previousAmount);
    if (!Number.isFinite(prev) || prev < 0) return { record: null, error: label + '"' + name + '" has invalid previousAmount.' };
    if (prev > 0) previousAmount = Math.round(prev * 100) / 100;
  }

  const nextRenewalDate = raw.nextRenewalDate ? String(raw.nextRenewalDate).trim() : '';
  if (nextRenewalDate && !parseISO(nextRenewalDate)) return { record: null, error: label + '"' + name + '" has invalid nextRenewalDate.' };
  const trialEndDate = raw.trialEndDate ? String(raw.trialEndDate).trim() : '';
  if (trialEndDate && !parseISO(trialEndDate)) return { record: null, error: label + '"' + name + '" has invalid trialEndDate.' };

  const warnings = [];
  let cancelUrl = '';
  if (typeof raw.cancelUrl === 'string' && raw.cancelUrl.trim()) {
    const checked = safeUrl(raw.cancelUrl);
    if (checked) cancelUrl = checked;
    else warnings.push(label + '"' + name + '": ignored invalid cancelUrl.');
  }

  const rawCat = String(raw.category || '').trim();
  const category = CATEGORIES.indexOf(rawCat) !== -1 ? rawCat : 'Other';
  const rawPay = String(raw.paymentType || '').toLowerCase();
  const paymentType = PAYMENT_TYPES[rawPay] ? rawPay : inferPayType(raw.paymentMethod);
  const now = new Date().toISOString();

  return {
    record: {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 80) : makeId(),
      name,
      plan: typeof raw.plan === 'string' ? raw.plan.trim().slice(0, 60) : '',
      category,
      amount: Math.round(amount * 100) / 100,
      previousAmount,
      cycle,
      status,
      nextRenewalDate,
      trialEndDate,
      paymentMethod: typeof raw.paymentMethod === 'string' ? raw.paymentMethod.trim().slice(0, 80) : '',
      paymentType,
      cancelUrl,
      cancelNotes: typeof raw.cancelNotes === 'string' ? raw.cancelNotes.trim().slice(0, 500) : '',
      createdAt: raw.createdAt || now,
      updatedAt: raw.updatedAt || now
    },
    warnings,
    error: null
  };
}

function computeMetrics() {
  const live = [];
  const activeOnly = [];
  const trials = [];
  const urgentTrials = [];
  const priceHikes = [];
  const upcoming14 = [];
  const archived = [];
  const catMap = {};
  const payMap = {};

  let monthlyCommitted = 0;
  let monthlyWithTrials = 0;
  let upcoming14Total = 0;
  let upcoming3Total = 0;
  let savedMonthly = 0;

  for (let i = 0; i < state.subscriptions.length; i++) {
    const s = state.subscriptions[i];
    const mEq = monthlyEq(s.amount, s.cycle);
    if (s.status === 'paused' || s.status === 'cancelled') {
      archived.push(s);
      savedMonthly += mEq;
      continue;
    }
    if (!isLive(s)) continue;
    live.push(s);
    monthlyWithTrials += mEq;
    if (s.status === 'active') {
      activeOnly.push(s);
      monthlyCommitted += mEq;
    }
    const trial = getTrialInfo(s);
    if (trial && trial.isTrial && !trial.isExpired) {
      trials.push(s);
      if (trial.isUrgent) urgentTrials.push(s);
    }
    const change = getPriceChange(s);
    if (change && change.isHike) priceHikes.push(s);

    const days = daysFromToday(s.nextRenewalDate);
    if (days !== null && days >= 0 && days <= 14) {
      upcoming14.push(s);
      upcoming14Total += s.amount;
      if (days <= 3) upcoming3Total += s.amount;
    }

    if (!catMap[s.category]) catMap[s.category] = { key: s.category, category: s.category, monthly: 0, count: 0 };
    catMap[s.category].monthly += mEq;
    catMap[s.category].count += 1;

    const pk = payKey(s);
    if (!payMap[pk]) payMap[pk] = { key: pk, paymentType: s.paymentType || 'other', monthly: 0, count: 0 };
    payMap[pk].monthly += mEq;
    payMap[pk].count += 1;
  }

  urgentTrials.sort((a, b) => (getTrialInfo(a).hoursLeft || 999) - (getTrialInfo(b).hoursLeft || 999));
  priceHikes.sort((a, b) => (getPriceChange(b).delta || 0) - (getPriceChange(a).delta || 0));
  upcoming14.sort((a, b) => (daysFromToday(a.nextRenewalDate) ?? 999) - (daysFromToday(b.nextRenewalDate) ?? 999));

  return {
    liveCount: live.length,
    activeCount: activeOnly.length,
    trialCount: trials.length,
    archivedCount: archived.length,
    urgentTrials,
    priceHikes,
    monthlyCommitted,
    annualizedCommitted: monthlyCommitted * 12,
    potentialTrialMonthly: monthlyWithTrials - monthlyCommitted,
    upcoming14,
    upcoming14Total,
    upcoming3Total,
    categoryBreakdown: Object.values(catMap).sort((a, b) => b.monthly - a.monthly),
    paymentBreakdown: Object.values(payMap).sort((a, b) => b.monthly - a.monthly),
    savedMonthly,
    alertCount: urgentTrials.length + priceHikes.length
  };
}

function renderBadge(sub) {
  const t = getTrialInfo(sub);
  if (t && t.isTrial && !t.isExpired) {
    return '<span class="badge ' + (t.isUrgent ? 'badge-trial-urgent' : 'badge-trial') + '">' + esc(t.label) + '</span>';
  }
  const st = STATUSES[sub.status] || STATUSES.active;
  return '<span class="badge ' + st.pillClass + '">' + esc(st.label) + '</span>';
}

function renderCatChip(cat) {
  const col = catColor(cat);
  return '<span class="category-tag" style="background:' + col.bg + ';color:' + col.fg + ';border-color:' + col.border + ';"><span class="dot" style="background:' + col.bar + ';"></span>' + esc(cat) + '</span>';
}

function renderPayBadge(type) {
  const key = PAYMENT_TYPES[type] ? type : 'other';
  return '<span class="payment-badge ' + key + '">' + esc(PAYMENT_TYPES[key]) + '</span>';
}

function renderServiceCell(sub, extra) {
  const col = catColor(sub.category);
  const words = String(sub.name || '?').trim().split(/\s+/).filter(Boolean);
  const initials = (words.length >= 2 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
  return '<div class="service-cell-row">' +
    '<span class="service-badge" style="background:' + col.bar + ';">' + esc(initials) + '</span>' +
    '<div class="service-info">' +
    '<div class="service-title-row"><button type="button" class="service-name-btn" data-action="edit" data-id="' + esc(sub.id) + '">' + esc(sub.name) + '</button>' + renderBadge(sub) + '</div>' +
    '<div class="service-details">' + (extra || '') + '</div>' +
    '</div></div>';
}

function renderRowActions(sub, showMarkPaid) {
  const parts = ['<div class="row-actions">'];
  if (showMarkPaid && isLive(sub) && sub.nextRenewalDate) {
    parts.push('<button class="icon-btn check-btn" type="button" data-action="mark-paid" data-id="' + esc(sub.id) + '" title="Mark paid & advance renewal date">' + ICONS.check + '</button>');
  }
  parts.push('<button class="icon-btn" type="button" data-action="edit" data-id="' + esc(sub.id) + '" title="Edit">' + ICONS.edit + '</button>');
  if (isLive(sub)) {
    parts.push('<button class="icon-btn" type="button" data-action="pause" data-id="' + esc(sub.id) + '" title="Pause">' + ICONS.pause + '</button>');
  } else {
    parts.push('<button class="icon-btn" type="button" data-action="resume" data-id="' + esc(sub.id) + '" title="Resume">' + ICONS.play + '</button>');
  }
  parts.push('<button class="icon-btn danger" type="button" data-action="delete" data-id="' + esc(sub.id) + '" title="Delete">' + ICONS.trash + '</button></div>');
  return parts.join('');
}

function renderStatCard(opts) {
  const tag = opts.dataNav ? 'button' : 'div';
  const attrs = opts.dataNav ? ' type="button" data-nav="' + esc(opts.dataNav) + '"' : '';
  const tone = opts.tone || 'grey';
  return '<' + tag + attrs + ' class="stat-card ' + tone + '">' +
    '<div class="stat-card-top"><span class="stat-label">' + esc(opts.label) + '</span><span class="card-icon ' + tone + '">' + (STAT_ICONS[opts.icon] || STAT_ICONS.wallet) + '</span></div>' +
    '<span class="card-number aligned-numbers ' + (opts.valueTone || '') + '">' + esc(opts.value) + '</span>' +
    '<span class="stat-note">' + esc(opts.note) + '</span></' + tag + '>';
}

function renderBreakdownCard(title, subtitle, items, total, opts) {
  let content = '<div class="empty-state compact"><p class="empty-copy">' + esc(opts.empty) + '</p></div>';
  if (items.length > 0) {
    const maxVal = items[0].monthly || 1;
    let donutHtml = '';
    if (opts.donut && total > 0) {
      let angle = 0;
      const stops = items.map(function (item) {
        const start = (angle / total) * 360;
        angle += item.monthly;
        const end = (angle / total) * 360;
        return catColor(item.category).bar + ' ' + start.toFixed(2) + 'deg ' + end.toFixed(2) + 'deg';
      });
      donutHtml = '<div class="donut-box"><div class="donut-ring" style="background:conic-gradient(' + stops.join(', ') + ');"><div class="donut-center"><span class="donut-total aligned-numbers">' + fmtINR(total) + '</span><span class="donut-label">per month</span></div></div></div>';
    }
    const listHtml = items.map(function (item) {
      const pct = total > 0 ? Math.round((item.monthly / total) * 100) : 0;
      const color = item.category ? catColor(item.category).bar : (PAYMENT_TYPE_COLORS[item.paymentType] || '#64748b');
      const lead = opts.badgeFn ? opts.badgeFn(item) : '<span class="dot" style="background:' + color + ';"></span>';
      const meta = opts.metaFn ? opts.metaFn(item, pct) : pct + '% of monthly spend';
      return '<button type="button" class="breakdown-row" ' + opts.attr + '="' + esc(item.key) + '">' +
        '<div class="breakdown-top"><span class="breakdown-name-group">' + lead + '<span class="breakdown-name">' + esc(item.key) + '</span></span><span class="breakdown-amount aligned-numbers">' + fmtINR(item.monthly) + '/mo</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + Math.max(4, (item.monthly / maxVal) * 100).toFixed(1) + '%;background:' + color + ';"></div></div>' +
        '<div class="breakdown-footer"><span class="aligned-numbers">' + meta + '</span><span>Filter &rarr;</span></div></button>';
    }).join('');
    content = donutHtml + '<div class="breakdown-list">' + listHtml + '</div>';
  }
  return '<div class="card"><div class="card-header"><div><h2 class="card-title">' + title + '</h2><p class="card-subtitle">' + subtitle + '</p></div></div><div class="card-body">' + content + '</div></div>';
}

function renderOverview() {
  const m = computeMetrics();
  const catTotal = m.categoryBreakdown.reduce((s, c) => s + c.monthly, 0);
  const payTotal = m.paymentBreakdown.reduce((s, p) => s + p.monthly, 0);

  let mixHtml = '';
  if (m.categoryBreakdown.length && catTotal > 0) {
    const bars = m.categoryBreakdown.map((i) => '<button type="button" class="mix-slice" style="width:' + ((i.monthly / catTotal) * 100).toFixed(2) + '%;background:' + catColor(i.category).bar + ';" data-jump-category="' + esc(i.category) + '"></button>').join('');
    const legend = m.categoryBreakdown.slice(0, 6).map((i) => '<button type="button" class="mix-legend-btn" data-jump-category="' + esc(i.category) + '"><span class="dot" style="background:' + catColor(i.category).bar + ';"></span><span>' + esc(i.category) + '</span><strong class="aligned-numbers">' + Math.round((i.monthly / catTotal) * 100) + '%</strong></button>').join('');
    mixHtml = '<section class="mix-card"><div class="mix-header"><span class="mix-title">Monthly spend allocation</span><span class="mix-total aligned-numbers">Total live mix: <strong>' + fmtINR(catTotal) + '</strong>/mo</span></div><div class="mix-bar">' + bars + '</div><div class="mix-legend">' + legend + '</div></section>';
  }

  let alertsHtml = '';
  if (m.urgentTrials.length || m.priceHikes.length) {
    const trialBox = m.urgentTrials.length ? '<div class="alert-box alert-box-warning"><div class="alert-top"><h2 class="alert-title">Trials expiring within 72 hours</h2><span class="badge badge-trial-urgent">' + m.urgentTrials.length + '</span></div><div class="alert-items">' + m.urgentTrials.map((s) => {
      const u = safeUrl(s.cancelUrl);
      return '<div class="alert-item"><div class="alert-item-info"><span class="alert-item-name">' + esc(s.name) + ' <span class="muted">(' + fmtINR(s.amount) + CYCLES[s.cycle].short + ')</span></span><span class="alert-item-note">' + esc(getTrialInfo(s).label) + '</span></div><div class="alert-item-actions">' + (u ? '<a class="btn btn-secondary btn-tiny" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Cancel ' + ICONS.external + '</a>' : '') + '<button class="btn btn-secondary btn-tiny" type="button" data-action="edit" data-id="' + esc(s.id) + '">Review</button></div></div>';
    }).join('') + '</div></div>' : '';

    const hikeBox = m.priceHikes.length ? '<div class="alert-box alert-box-danger"><div class="alert-top"><h2 class="alert-title">Price hikes detected</h2><span class="badge pill-danger">' + m.priceHikes.length + '</span></div><div class="alert-items">' + m.priceHikes.map((s) => {
      const ch = getPriceChange(s);
      return '<div class="alert-item"><div class="alert-item-info"><span class="alert-item-name">' + esc(s.name) + ' <span class="price-change up" style="display:inline;">+' + fmtINR(ch.delta) + ' (+' + ch.pct.toFixed(0) + '%)</span></span><span class="alert-item-note">Was ' + fmtINR(ch.previous) + ' &rarr; now ' + fmtINR(s.amount) + CYCLES[s.cycle].short + '</span></div><div class="alert-item-actions"><button class="btn btn-secondary btn-tiny" type="button" data-action="edit" data-id="' + esc(s.id) + '">Edit</button></div></div>';
    }).join('') + '</div></div>' : '';
    alertsHtml = '<section class="alerts-row">' + trialBox + hikeBox + '</section>';
  }

  const upcomingHtml = m.upcoming14.length
    ? '<div class="table-scroll"><table class="data-table compact"><thead><tr><th>Service</th><th>Renewal</th><th>Payment</th><th class="align-right">Amount</th><th class="align-right">Actions</th></tr></thead><tbody>' + m.upcoming14.slice(0, 7).map((s) => {
      const rel = fmtRel(s.nextRenewalDate);
      const t = getTrialInfo(s);
      const urgent = (t && t.isUrgent) || rel.tone === 'soon' || rel.tone === 'overdue';
      return '<tr class="' + (urgent ? 'urgent-row' : '') + '"><td>' + renderServiceCell(s, renderCatChip(s.category)) + '</td><td class="no-wrap"><span class="renewal-date aligned-numbers">' + fmtDate(s.nextRenewalDate) + '</span><span class="renewal-note ' + rel.tone + '">' + esc(rel.text) + '</span></td><td><div class="payment-info">' + renderPayBadge(s.paymentType) + '<span class="payment-name">' + esc(s.paymentMethod || 'Unassigned') + '</span></div></td><td class="align-right no-wrap"><span class="price-main aligned-numbers">' + fmtINR(s.amount) + '</span></td><td class="align-right no-wrap">' + renderRowActions(s, true) + '</td></tr>';
    }).join('') + '</tbody></table></div>'
    : '<div class="empty-state compact"><p class="empty-title">No renewals in the next 14 days</p></div>';

  $('view-overview').innerHTML =
    '<section class="stats-grid">' +
    renderStatCard({ label: 'Monthly committed', value: fmtINR(m.monthlyCommitted), note: m.activeCount + ' active · ' + m.trialCount + ' trial', tone: 'green', valueTone: 'green', icon: 'wallet', dataNav: 'subscriptions' }) +
    renderStatCard({ label: 'Annualized run rate', value: fmtINR(m.annualizedCommitted), note: m.potentialTrialMonthly > 0 ? '+' + fmtINR(m.potentialTrialMonthly) + '/mo if trials convert' : 'Normalized x 12 months', tone: 'blue', valueTone: 'blue', icon: 'trend', dataNav: 'subscriptions' }) +
    renderStatCard({ label: 'Due next 14 days', value: fmtINR(m.upcoming14Total), note: m.upcoming14.length + ' renewals · ' + fmtINR(m.upcoming3Total) + ' in 72h', tone: m.upcoming3Total > 0 ? 'yellow' : 'teal', valueTone: m.upcoming3Total > 0 ? 'yellow' : 'teal', icon: 'calendar', dataNav: 'upcoming' }) +
    renderStatCard({ label: 'Billing alerts', value: String(m.alertCount), note: m.urgentTrials.length + ' urgent trials · ' + m.priceHikes.length + ' hikes', tone: m.priceHikes.length ? 'red' : (m.urgentTrials.length ? 'yellow' : 'grey'), valueTone: m.priceHikes.length ? 'red' : (m.urgentTrials.length ? 'yellow' : ''), icon: 'shield', dataNav: 'subscriptions' }) +
    '</section>' + mixHtml + alertsHtml +
    '<div class="dashboard-grid"><div class="card"><div class="card-header"><div><h2 class="card-title">Upcoming renewals (14 days)</h2><p class="card-subtitle">Mark a charge paid to advance its next billing date</p></div><button type="button" class="btn btn-secondary btn-small" data-nav="upcoming">View all (' + m.upcoming14.length + ')</button></div><div class="card-body card-body-flush">' + upcomingHtml + '</div></div><div class="dashboard-side">' +
    renderBreakdownCard('Spend by category', 'Normalized monthly equivalent', m.categoryBreakdown, catTotal, { donut: true, attr: 'data-jump-category', empty: 'Add an active subscription to see breakdown.' }) +
    renderBreakdownCard('Payment methods &amp; UPI', 'Exposure across cards and mandates', m.paymentBreakdown, payTotal, { attr: 'data-jump-payment', badgeFn: (i) => renderPayBadge(i.paymentType), metaFn: (i, pct) => i.count + ' subs · ' + pct + '%', empty: 'No payment methods yet.' }) +
    '</div></div>';
}

function getFilteredSubscriptions() {
  const q = state.filters.search.trim().toLowerCase();
  const rows = state.subscriptions.filter(function (s) {
    if (state.filters.status === 'all' && !isLive(s)) return false;
    if (state.filters.status !== 'all' && s.status !== state.filters.status) return false;
    if (state.filters.category !== 'all' && s.category !== state.filters.category) return false;
    if (state.filters.cycle !== 'all' && s.cycle !== state.filters.cycle) return false;
    if (state.filters.paymentMethod !== 'all' && payKey(s) !== state.filters.paymentMethod) return false;
    if (!q) return true;
    const blob = [s.name, s.plan, s.category, s.paymentMethod, s.cancelNotes, s.cycle, s.status].join(' ').toLowerCase();
    return blob.indexOf(q) !== -1;
  });

  rows.sort(function (a, b) {
    const sort = state.filters.sort;
    if (sort === 'monthly-desc') return monthlyEq(b.amount, b.cycle) - monthlyEq(a.amount, a.cycle);
    if (sort === 'monthly-asc') return monthlyEq(a.amount, a.cycle) - monthlyEq(b.amount, b.cycle);
    if (sort === 'name-asc') return a.name.localeCompare(b.name);
    if (sort === 'hike-desc') return ((getPriceChange(b) && getPriceChange(b).delta) || -1) - ((getPriceChange(a) && getPriceChange(a).delta) || -1);
    const ta = parseISO(a.nextRenewalDate) ? parseISO(a.nextRenewalDate).getTime() : Infinity;
    const tb = parseISO(b.nextRenewalDate) ? parseISO(b.nextRenewalDate).getTime() : Infinity;
    return ta - tb || a.name.localeCompare(b.name);
  });
  return rows;
}

function renderTable(rows, showMarkPaid, emptyTitle, emptyCopy) {
  if (!rows.length) {
    return '<div class="table-card"><div class="empty-state"><p class="empty-title">' + esc(emptyTitle) + '</p><p class="empty-copy">' + esc(emptyCopy) + '</p><button type="button" class="btn btn-primary btn-small" id="empty-add-sub-btn">Add subscription</button></div></div>';
  }
  const body = rows.map(function (s) {
    const cyc = CYCLES[s.cycle] || CYCLES.monthly;
    const ch = getPriceChange(s);
    const rel = fmtRel(s.nextRenewalDate);
    const t = getTrialInfo(s);
    const u = safeUrl(s.cancelUrl);
    const urgent = (t && t.isUrgent) || (isLive(s) && (rel.tone === 'soon' || rel.tone === 'overdue'));
    const extra = (s.plan ? '<span>' + esc(s.plan) + '</span>' : '') + (u ? '<a class="cancel-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Cancel ' + ICONS.external + '</a>' : '');
    const hike = ch ? '<span class="price-change ' + (ch.isHike ? 'up' : 'down') + ' aligned-numbers">' + (ch.isHike ? '↑ ' : '↓ ') + fmtINR(Math.abs(ch.delta)) + ' (' + ch.pct.toFixed(0) + '%)</span>' : '';
    return '<tr class="' + (urgent ? 'urgent-row' : '') + '"><td>' + renderServiceCell(s, extra) + '</td><td>' + renderCatChip(s.category) + '</td><td class="no-wrap">' + esc(cyc.label) + '</td><td class="no-wrap">' + (s.nextRenewalDate ? '<span class="renewal-date aligned-numbers">' + fmtDate(s.nextRenewalDate) + '</span><span class="renewal-note ' + rel.tone + '">' + esc(rel.text) + '</span>' : '<span class="muted">—</span>') + '</td><td><div class="payment-info">' + renderPayBadge(s.paymentType) + '<span class="payment-name">' + esc(s.paymentMethod || 'Unassigned') + '</span></div></td><td class="align-right no-wrap"><span class="price-main aligned-numbers">' + fmtINR(s.amount) + '<span class="muted" style="font-weight:500;font-size:12px;">' + cyc.short + '</span></span>' + hike + '</td><td class="align-right no-wrap">' + renderRowActions(s, showMarkPaid) + '</td></tr>';
  }).join('');
  return '<div class="table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>Service &amp; Plan</th><th>Category</th><th>Billing Cycle</th><th>Next Renewal</th><th>Payment Method</th><th class="align-right">Amount</th><th class="align-right">Actions</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
}

function renderSubscriptionsView() {
  const rows = getFilteredSubscriptions();
  const payments = Array.from(new Set(state.subscriptions.map(payKey))).sort();
  const total = rows.filter(isLive).reduce((sum, r) => sum + monthlyEq(r.amount, r.cycle), 0);
  const hasFilter = state.filters.search.trim() || state.filters.category !== 'all' || state.filters.cycle !== 'all' || state.filters.status !== 'all' || state.filters.paymentMethod !== 'all';
  const catOpts = CATEGORIES.map((c) => '<option value="' + esc(c) + '"' + (state.filters.category === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('');
  const payOpts = payments.map((p) => '<option value="' + esc(p) + '"' + (state.filters.paymentMethod === p ? ' selected' : '') + '>' + esc(p) + '</option>').join('');
  const cycOpts = Object.keys(CYCLES).map((k) => '<option value="' + k + '"' + (state.filters.cycle === k ? ' selected' : '') + '>' + CYCLES[k].label + '</option>').join('');

  $('view-subscriptions').innerHTML =
    '<div class="filter-bar">' +
    '<div class="filter-search">' + ICONS.search + '<input id="filter-search-input" type="search" class="input" placeholder="Filter by service, plan, UPI, notes..." value="' + esc(state.filters.search) + '"></div>' +
    '<select id="filter-status" class="input select filter-select"><option value="all">Active &amp; Trials</option><option value="active">Active only</option><option value="trial">Free trials</option><option value="paused">Paused</option><option value="cancelled">Cancelled</option></select>' +
    '<select id="filter-category" class="input select filter-select"><option value="all">All categories</option>' + catOpts + '</select>' +
    '<select id="filter-cycle" class="input select filter-select"><option value="all">All cycles</option>' + cycOpts + '</select>' +
    '<select id="filter-payment" class="input select filter-select"><option value="all">All payments</option>' + payOpts + '</select>' +
    '<select id="filter-sort" class="input select filter-select"><option value="renewal-asc">Renewal: soonest</option><option value="monthly-desc">Monthly: high to low</option><option value="monthly-asc">Monthly: low to high</option><option value="hike-desc">Biggest price hike</option><option value="name-asc">Name: A to Z</option></select>' +
    (hasFilter ? '<button type="button" class="btn btn-ghost btn-small" id="reset-filters-btn">Reset</button>' : '') +
    '</div><div class="filter-summary"><span>Showing <strong>' + rows.length + '</strong> subscriptions</span><span>Normalized monthly total: <strong>' + fmtINR(total) + '</strong>/mo</span></div>' +
    renderTable(rows, true, 'No subscriptions match', 'Try clearing a filter or add a new subscription.');
  $('filter-status').value = state.filters.status;
  $('filter-sort').value = state.filters.sort;
}

function renderUpcomingView() {
  const m = computeMetrics();
  const next3 = m.upcoming14.filter((s) => (daysFromToday(s.nextRenewalDate) ?? 999) <= 3);
  $('view-upcoming').innerHTML =
    '<section class="stats-grid stats-grid-3">' +
    renderStatCard({ label: 'Due in 14 days', value: fmtINR(m.upcoming14Total), note: m.upcoming14.length + ' scheduled renewals', tone: 'blue', valueTone: 'blue', icon: 'calendar' }) +
    renderStatCard({ label: 'Urgent (<= 72 hours)', value: fmtINR(m.upcoming3Total), note: next3.length + ' immediate charges', tone: 'yellow', valueTone: 'yellow', icon: 'clock' }) +
    renderStatCard({ label: 'Expiring trials', value: String(m.urgentTrials.length), note: 'Review cancel links before cutoff', tone: m.urgentTrials.length ? 'red' : 'green', valueTone: m.urgentTrials.length ? 'red' : 'green', icon: 'shield' }) +
    '</section>' + renderTable(m.upcoming14, true, 'Nothing due in the next 14 days', 'All upcoming renewals are further out.');
}

function projectMonth(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startIso = toISO(first);
  const endIso = toISO(last);
  const map = {};
  function pushEvent(iso, ev) {
    if (iso < startIso || iso > endIso) return;
    if (!map[iso]) map[iso] = [];
    map[iso].push(ev);
  }
  for (let i = 0; i < state.subscriptions.length; i++) {
    const s = state.subscriptions[i];
    if (!isLive(s)) continue;
    if (s.nextRenewalDate) {
      let cur = parseISO(s.nextRenewalDate);
      let steps = 0;
      while (cur && cur <= last && steps < 120) {
        const iso = toISO(cur);
        pushEvent(iso, { type: 'renewal', sub: s, amount: s.amount });
        const next = parseISO(advanceCycle(iso, s.cycle));
        if (!next || next <= cur) break;
        cur = next;
        steps++;
      }
    }
    if (s.trialEndDate) {
      const t = getTrialInfo(s);
      pushEvent(s.trialEndDate, { type: 'trial', sub: s, amount: 0, urgent: Boolean(t && t.isUrgent) });
    }
  }
  return map;
}

function renderCalendarView() {
  const { year, month, selectedDate } = state.calendar;
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayIso = toISO(getStartOfToday());
  const map = projectMonth(year, month);
  let total = 0;
  let eventCount = 0;
  Object.values(map).forEach((list) => list.forEach((ev) => {
    eventCount++;
    if (ev.type === 'renewal') total += ev.amount;
  }));

  const cells = [];
  for (let pad = 0; pad < first.getDay(); pad++) cells.push('<div class="cal-cell outside"></div>');
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toISO(new Date(year, month, day));
    const evs = map[iso] || [];
    const daySum = evs.filter((e) => e.type === 'renewal').reduce((sum, e) => sum + e.amount, 0);
    const pills = evs.slice(0, 3).map((e) => '<span class="cal-pill ' + (e.type === 'trial' ? (e.urgent ? 'trial-urgent' : 'trial') : 'renewal') + '">' + esc(e.sub.name) + '</span>').join('');
    cells.push('<button type="button" class="cal-cell ' + (iso === todayIso ? 'today ' : '') + (iso === selectedDate ? 'selected' : '') + '" data-cal-date="' + iso + '"><div class="cal-cell-top"><span class="cal-day-num aligned-numbers">' + day + '</span>' + (daySum > 0 ? '<span class="cal-day-total">' + fmtINR(daySum) + '</span>' : '') + '</div><div class="cal-events">' + pills + (evs.length > 3 ? '<span class="cal-more">+' + (evs.length - 3) + ' more</span>' : '') + '</div></button>');
  }

  const sel = map[selectedDate] || [];
  const selSum = sel.filter((e) => e.type === 'renewal').reduce((sum, e) => sum + e.amount, 0);
  const agenda = sel.length
    ? '<div class="agenda-list">' + sel.map((e) => '<div class="agenda-row"><div><strong>' + esc(e.sub.name) + '</strong> <span class="badge ' + (e.type === 'trial' ? (e.urgent ? 'badge-trial-urgent' : 'badge-trial') : 'pill-active') + '">' + (e.type === 'trial' ? 'Trial cutoff' : 'Renewal') + '</span><div class="muted" style="font-size:12.5px;">' + esc(e.sub.category) + ' · ' + esc(e.sub.paymentMethod || 'Unassigned') + '</div></div><div class="agenda-actions">' + (e.type === 'renewal' ? '<span class="price-main">' + fmtINR(e.amount) + '</span>' : '') + '<button type="button" class="btn btn-secondary btn-tiny" data-action="edit" data-id="' + esc(e.sub.id) + '">Edit</button></div></div>').join('') + '</div>'
    : '<div class="empty-state compact"><p class="empty-copy">No projected renewals or trial cutoffs on this date.</p></div>';

  $('view-calendar').innerHTML =
    '<div class="card"><div class="card-header"><div class="cal-nav"><button type="button" class="icon-btn" id="cal-prev-btn">' + ICONS.chevLeft + '</button><div><h2 class="card-title">' + esc(first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })) + '</h2><p class="card-subtitle">' + eventCount + ' events · ' + fmtINR(total) + ' projected</p></div><button type="button" class="icon-btn" id="cal-next-btn">' + ICONS.chevRight + '</button></div><div class="card-actions"><div class="cal-legend"><span><i class="legend-swatch renewal"></i>Renewal</span><span><i class="legend-swatch trial"></i>Trial end</span></div><button type="button" class="btn btn-secondary btn-small" id="cal-today-btn">Today</button></div></div><div class="card-body"><div class="cal-weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div class="cal-grid">' + cells.join('') + '</div></div></div>' +
    '<div class="card"><div class="card-header"><div><h2 class="card-title">' + esc(fmtFullDate(selectedDate)) + '</h2><p class="card-subtitle">' + sel.length + ' items · ' + fmtINR(selSum) + ' total</p></div></div><div class="card-body card-body-flush">' + agenda + '</div></div>';
}

function renderArchivedView() {
  const m = computeMetrics();
  const paused = state.subscriptions.filter((s) => s.status === 'paused');
  const cancelled = state.subscriptions.filter((s) => s.status === 'cancelled');
  const rows = state.archivedFilter === 'paused' ? paused : (state.archivedFilter === 'cancelled' ? cancelled : paused.concat(cancelled));
  $('view-archived').innerHTML =
    '<section class="stats-grid stats-grid-3">' +
    renderStatCard({ label: 'Paused', value: String(paused.length), note: 'Temporarily stopped billing', tone: 'yellow', valueTone: 'yellow', icon: 'pauseCircle' }) +
    renderStatCard({ label: 'Cancelled', value: String(cancelled.length), note: 'Ended subscriptions', tone: 'grey', icon: 'trash' }) +
    renderStatCard({ label: 'Inactive monthly value', value: fmtINR(m.savedMonthly), note: 'Not in committed spend', tone: 'green', valueTone: 'green', icon: 'piggy' }) +
    '</section><div class="filter-bar"><div class="segmented">' +
    '<button type="button" class="seg-btn ' + (state.archivedFilter === 'all' ? 'active' : '') + '" data-archive-filter="all">All (' + (paused.length + cancelled.length) + ')</button>' +
    '<button type="button" class="seg-btn ' + (state.archivedFilter === 'paused' ? 'active' : '') + '" data-archive-filter="paused">Paused (' + paused.length + ')</button>' +
    '<button type="button" class="seg-btn ' + (state.archivedFilter === 'cancelled' ? 'active' : '') + '" data-archive-filter="cancelled">Cancelled (' + cancelled.length + ')</button>' +
    '</div></div>' + renderTable(rows, false, 'No paused or cancelled subscriptions', 'Paused or cancelled items appear here.');
}

function render() {
  const m = computeMetrics();
  const meta = VIEW_META[state.activeView] || VIEW_META.overview;
  $('page-title').textContent = meta.title;
  $('page-subtitle').textContent = meta.subtitle;
  $('nav-count-all').textContent = String(m.liveCount);
  $('nav-count-upcoming').textContent = String(m.upcoming14.length);
  $('nav-count-archived').textContent = String(m.archivedCount);
  $('nav-count-archived').classList.toggle('alert', m.archivedCount > 0);
  $('sidebar-monthly-total').textContent = fmtINR(m.monthlyCommitted);
  $('sidebar-alert-summary').textContent = m.alertCount ? m.urgentTrials.length + ' trial alert · ' + m.priceHikes.length + ' hikes' : 'No active alerts';
  $('sidebar-alert-summary').style.color = m.alertCount ? '#fbbf24' : '#6ee7b7';

  document.querySelectorAll('.menu-link[data-view]').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.view === state.activeView);
  });
  document.querySelectorAll('.tab-panel[id^="view-"]').forEach(function (panel) {
    panel.hidden = panel.id !== 'view-' + state.activeView;
  });

  if (state.activeView === 'subscriptions') renderSubscriptionsView();
  else if (state.activeView === 'upcoming') renderUpcomingView();
  else if (state.activeView === 'calendar') renderCalendarView();
  else if (state.activeView === 'archived') renderArchivedView();
  else renderOverview();
}

function closeSidebar() {
  $('sidebar').classList.remove('open');
  $('sidebar-backdrop').hidden = true;
}

function switchView(view) {
  if (!VIEW_META[view]) return;
  state.activeView = view;
  closeSidebar();
  render();
}

function toggleDataMenu(force) {
  const menu = $('data-menu');
  const open = typeof force === 'boolean' ? force : menu.hidden;
  menu.hidden = !open;
  $('data-menu-btn').setAttribute('aria-expanded', String(open));
}

function openModal(id, focusId) {
  const el = $(id);
  if (!el) return;
  el.hidden = false;
  const target = focusId ? $(focusId) : el.querySelector('button,input,select,textarea');
  if (target) target.focus({ preventScroll: true });
}

function closeModal(id) {
  const el = $(id);
  if (!el || el.hidden) return;
  el.hidden = true;
  if (state.lastFocused && state.lastFocused.focus) state.lastFocused.focus({ preventScroll: true });
  state.lastFocused = null;
}

function openConfirm(title, message, confirmLabel, onConfirm) {
  state.lastFocused = document.activeElement;
  $('confirm-title').textContent = title;
  $('confirm-message').textContent = message;
  $('confirm-ok-btn').textContent = confirmLabel;
  state.confirmCallback = onConfirm;
  openModal('confirm-modal', 'confirm-ok-btn');
}

function clearFormErrors() {
  [['name', 'sub-name'], ['amount', 'sub-amount'], ['previousAmount', 'sub-prev-amount'], ['nextRenewalDate', 'sub-next-renewal'], ['trialEndDate', 'sub-trial-end'], ['cancelUrl', 'sub-cancel-url']].forEach(function (pair) {
    $('err-' + pair[0]).textContent = '';
    $(pair[1]).classList.remove('error');
  });
}

function updateFormPreviews() {
  const amt = Number($('sub-amount').value);
  const prev = Number($('sub-prev-amount').value);
  $('monthly-eq-preview').textContent = 'Monthly equivalent: ' + fmtINR(monthlyEq(amt, $('sub-cycle').value));
  const el = $('price-hike-preview');
  if ($('sub-prev-amount').value !== '' && prev > 0 && amt > 0) {
    const diff = amt - prev;
    const pct = (diff / prev) * 100;
    if (diff > 0.01) { el.textContent = 'Price increase: +' + fmtINR(diff) + ' (+' + pct.toFixed(0) + '%)'; el.style.color = 'var(--danger-fg)'; }
    else if (diff < -0.01) { el.textContent = 'Price decrease: ' + fmtINR(diff) + ' (' + pct.toFixed(0) + '%)'; el.style.color = 'var(--ok-fg)'; }
    else { el.textContent = 'No change from previous amount.'; el.style.color = ''; }
  } else {
    el.textContent = 'Log prior rate to flag increases.';
    el.style.color = '';
  }
}

function openSubModal(subId) {
  state.lastFocused = document.activeElement;
  clearFormErrors();
  const methods = Array.from(new Set(state.subscriptions.map((s) => (s.paymentMethod || '').trim()).filter(Boolean))).sort();
  $('payment-method-list').innerHTML = methods.map((m) => '<option value="' + esc(m) + '"></option>').join('');
  const ex = subId ? state.subscriptions.find((s) => s.id === subId) : null;
  $('sub-modal-title').textContent = ex ? 'Edit subscription' : 'Add subscription';
  $('modal-delete-btn').hidden = !ex;
  $('sub-category').innerHTML = CATEGORIES.map((c) => '<option value="' + esc(c) + '"' + ((ex ? ex.category : 'Software') === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('');
  $('sub-id').value = ex ? ex.id : '';
  $('sub-name').value = ex ? ex.name : '';
  $('sub-plan').value = ex ? ex.plan : '';
  $('sub-amount').value = ex ? String(ex.amount) : '';
  $('sub-cycle').value = ex ? ex.cycle : 'monthly';
  $('sub-prev-amount').value = ex && ex.previousAmount != null ? String(ex.previousAmount) : '';
  $('sub-status').value = ex ? ex.status : 'active';
  $('sub-next-renewal').value = ex ? ex.nextRenewalDate : toISO(addDays(getStartOfToday(), 7));
  $('sub-trial-end').value = ex ? ex.trialEndDate : '';
  $('sub-payment-method').value = ex ? ex.paymentMethod : '';
  $('sub-payment-type').value = ex ? ex.paymentType : 'card';
  $('sub-cancel-url').value = ex ? ex.cancelUrl : '';
  $('sub-cancel-notes').value = ex ? ex.cancelNotes : '';
  updateFormPreviews();
  openModal('sub-modal', 'sub-name');
}

function handleFormSubmit(e) {
  e.preventDefault();
  clearFormErrors();
  const id = $('sub-id').value.trim();
  const ex = id ? state.subscriptions.find((s) => s.id === id) : null;
  const name = $('sub-name').value.trim();
  const amt = Number($('sub-amount').value);
  const prevRaw = $('sub-prev-amount').value;
  const nextRenewalDate = $('sub-next-renewal').value;
  const trialEndDate = $('sub-trial-end').value;
  const cancelRaw = $('sub-cancel-url').value.trim();
  let ok = true;

  function setErr(field, inputId, msg) {
    $('err-' + field).textContent = msg;
    $(inputId).classList.add('error');
    ok = false;
  }
  if (!name) setErr('name', 'sub-name', 'Service name is required.');
  if (!$('sub-amount').value || !Number.isFinite(amt) || amt <= 0) setErr('amount', 'sub-amount', 'Enter an amount greater than ₹0.');
  let previousAmount = null;
  if (prevRaw !== '') {
    const p = Number(prevRaw);
    if (!Number.isFinite(p) || p < 0) setErr('previousAmount', 'sub-prev-amount', 'Must be 0 or greater.');
    else if (p > 0) previousAmount = Math.round(p * 100) / 100;
  }
  if (nextRenewalDate && !parseISO(nextRenewalDate)) setErr('nextRenewalDate', 'sub-next-renewal', 'Invalid renewal date.');
  if (trialEndDate && !parseISO(trialEndDate)) setErr('trialEndDate', 'sub-trial-end', 'Invalid trial end date.');
  let cancelUrl = '';
  if (cancelRaw) {
    cancelUrl = safeUrl(cancelRaw);
    if (!cancelUrl) setErr('cancelUrl', 'sub-cancel-url', 'Enter a valid http/https URL.');
  }
  if (!ok) return;

  const now = new Date().toISOString();
  const rec = {
    id: ex ? ex.id : makeId(),
    name,
    plan: $('sub-plan').value.trim(),
    category: $('sub-category').value,
    amount: Math.round(amt * 100) / 100,
    previousAmount,
    cycle: $('sub-cycle').value,
    status: $('sub-status').value,
    nextRenewalDate,
    trialEndDate,
    paymentMethod: $('sub-payment-method').value.trim(),
    paymentType: $('sub-payment-type').value,
    cancelUrl,
    cancelNotes: $('sub-cancel-notes').value.trim(),
    createdAt: ex ? ex.createdAt : now,
    updatedAt: now
  };
  if (ex) state.subscriptions = state.subscriptions.map((s) => (s.id === ex.id ? rec : s));
  else state.subscriptions.unshift(rec);
  saveSubscriptions();
  closeModal('sub-modal');
  render();
  showToast((ex ? 'Updated ' : 'Added ') + rec.name + '.');
}

function deleteSubWithUndo(id) {
  const idx = state.subscriptions.findIndex((s) => s.id === id);
  if (idx === -1) return;
  const removed = state.subscriptions.splice(idx, 1)[0];
  saveSubscriptions();
  closeModal('sub-modal');
  render();
  state.undoDelete = { record: removed, index: idx };
  showToast('Deleted ' + removed.name + '.', false, {
    label: 'Undo',
    onClick: function () {
      if (!state.undoDelete) return;
      state.subscriptions.splice(Math.min(state.undoDelete.index, state.subscriptions.length), 0, state.undoDelete.record);
      state.undoDelete = null;
      saveSubscriptions();
      render();
      showToast('Restored ' + removed.name + '.');
    }
  });
}

function csvCell(val) {
  return '"' + String(val ?? '').replace(/^[=+\-@\t\r]/, (c) => "'" + c).replace(/"/g, '""') + '"';
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCSV() {
  const header = ['ID', 'Service Name', 'Plan', 'Category', 'Amount (INR)', 'Monthly Equivalent (INR)', 'Previous Amount (INR)', 'Cycle', 'Status', 'Next Renewal Date', 'Trial End Date', 'Payment Method', 'Payment Type', 'Cancel URL', 'Cancel Notes'];
  const rows = state.subscriptions.map((s) => [s.id, s.name, s.plan, s.category, s.amount, monthlyEq(s.amount, s.cycle).toFixed(2), s.previousAmount ?? '', s.cycle, s.status, s.nextRenewalDate, s.trialEndDate, s.paymentMethod, s.paymentType, s.cancelUrl, s.cancelNotes]);
  const csv = [header].concat(rows).map((r) => r.map(csvCell).join(',')).join('\n');
  downloadFile('cadence-subscriptions-' + toISO(getStartOfToday()) + '.csv', csv, 'text/csv;charset=utf-8;');
  showToast('Exported CSV ledger.');
}

function exportJSON() {
  const payload = { schema: SCHEMA_NAME, version: SCHEMA_VERSION, currency: 'INR', exportedAt: new Date().toISOString(), subscriptions: state.subscriptions };
  downloadFile('cadence-backup-' + toISO(getStartOfToday()) + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8;');
  showToast('Exported JSON backup.');
}

function validateImport() {
  const raw = $('import-raw-json').value.trim();
  const box = $('import-validation-box');
  const applyBtn = $('import-apply-btn');
  function fail(msg) {
    box.hidden = false;
    box.className = 'validation-box invalid';
    box.innerHTML = msg;
    applyBtn.disabled = true;
    state.importPreview = null;
  }
  if (!raw) return fail('<strong>Nothing to validate:</strong> Choose a .json file or paste JSON above.');
  let parsed;
  try { parsed = JSON.parse(raw); } catch (err) { return fail('<strong>Invalid JSON:</strong> ' + esc(err.message)); }
  const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.subscriptions) ? parsed.subscriptions : null);
  if (!list) return fail('<strong>Schema mismatch:</strong> Expected a backup object with subscriptions or a JSON array.');
  const records = [];
  const errors = [];
  list.forEach(function (item, idx) {
    const res = sanitizeRecord(item, 'Row ' + (idx + 1) + ': ');
    if (res.record) records.push(res.record);
    else if (res.error) errors.push(res.error);
  });
  state.importPreview = { records };
  updateImportConfirm();
  box.hidden = false;
  box.className = records.length ? 'validation-box valid' : 'validation-box invalid';
  box.innerHTML = '<strong>Validated:</strong> ' + records.length + ' valid records, ' + errors.length + ' errors.' + (errors.length ? '<ul class="validation-list">' + errors.slice(0, 5).map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>' : '');
}

function updateImportConfirm() {
  const mode = document.querySelector('input[name="import-mode"]:checked').value;
  const wrap = $('import-replace-confirm-wrap');
  const cb = $('import-replace-confirm');
  const has = Boolean(state.importPreview && state.importPreview.records.length);
  if (mode === 'replace' && has) {
    wrap.hidden = false;
    $('import-replace-confirm-label').textContent = 'Replace all ' + state.subscriptions.length + ' existing records with ' + state.importPreview.records.length + ' imported records.';
    $('import-apply-btn').disabled = !cb.checked;
  } else {
    wrap.hidden = true;
    cb.checked = false;
    $('import-apply-btn').disabled = !has;
  }
}

function applyImport() {
  const incoming = state.importPreview && state.importPreview.records;
  if (!incoming || !incoming.length) return;
  const mode = document.querySelector('input[name="import-mode"]:checked').value;
  if (mode === 'replace') {
    state.subscriptions = incoming;
    showToast('Replaced ledger with ' + incoming.length + ' records.');
  } else {
    let added = 0;
    let updated = 0;
    let skipped = 0;
    for (let i = 0; i < incoming.length; i++) {
      const rec = incoming[i];
      const match = state.subscriptions.find((s) => s.id === rec.id || dupKey(s) === dupKey(rec));
      if (!match) { state.subscriptions.unshift(rec); added++; }
      else if (mode === 'update') { Object.assign(match, rec, { id: match.id, createdAt: match.createdAt, updatedAt: new Date().toISOString() }); updated++; }
      else skipped++;
    }
    showToast('Import complete: ' + added + ' added, ' + updated + ' updated, ' + skipped + ' skipped.');
  }
  saveSubscriptions();
  closeModal('import-modal');
  render();
}

function showToast(msg, isError, action) {
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' error' : '');
  el.innerHTML = '<span>' + esc(msg) + '</span>';
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = action.label;
    btn.onclick = function () { action.onClick(); el.remove(); };
    el.appendChild(btn);
  }
  $('toast-region').appendChild(el);
  setTimeout(() => el.remove(), action ? 6000 : 3400);
}

function bindEvents() {
  document.querySelectorAll('.menu-link[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
  $('menu-toggle-btn').addEventListener('click', () => { $('sidebar').classList.add('open'); $('sidebar-backdrop').hidden = false; });
  $('sidebar-close-btn').addEventListener('click', closeSidebar);
  $('sidebar-backdrop').addEventListener('click', closeSidebar);

  const gs = $('global-search');
  gs.addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    if (state.activeView !== 'subscriptions') state.activeView = 'subscriptions';
    render();
  });

  $('data-menu-btn').addEventListener('click', (e) => { e.stopPropagation(); toggleDataMenu(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.menu-wrapper')) toggleDataMenu(false); });
  $('export-csv-btn').addEventListener('click', () => { toggleDataMenu(false); exportCSV(); });
  $('export-json-btn').addEventListener('click', () => { toggleDataMenu(false); exportJSON(); });
  $('import-json-btn').addEventListener('click', () => {
    toggleDataMenu(false);
    state.lastFocused = document.activeElement;
    state.importPreview = null;
    $('import-raw-json').value = '';
    $('import-validation-box').hidden = true;
    $('import-apply-btn').disabled = true;
    document.querySelector('input[name="import-mode"][value="skip"]').checked = true;
    updateImportConfirm();
    openModal('import-modal', 'import-raw-json');
  });
  $('load-demo-btn').addEventListener('click', () => {
    toggleDataMenu(false);
    openConfirm('Load sample ledger?', 'This replaces your current subscriptions with sample INR data.', 'Load sample', () => {
      state.subscriptions = buildSeedData();
      saveSubscriptions();
      render();
      showToast('Loaded sample ledger.');
    });
  });
  $('clear-all-btn').addEventListener('click', () => {
    toggleDataMenu(false);
    openConfirm('Clear all subscriptions?', 'This removes every subscription saved in your browser.', 'Clear all', () => {
      state.subscriptions = [];
      saveSubscriptions();
      render();
      showToast('Cleared all subscriptions.');
    });
  });

  $('add-sub-btn').addEventListener('click', () => openSubModal());
  $('sub-form').addEventListener('submit', handleFormSubmit);
  ['sub-amount', 'sub-cycle', 'sub-prev-amount'].forEach((id) => $(id).addEventListener('input', updateFormPreviews));
  $('modal-delete-btn').addEventListener('click', () => deleteSubWithUndo($('sub-id').value));
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
  document.querySelectorAll('.modal-backdrop').forEach((bg) => bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(bg.id); }));
  $('confirm-ok-btn').addEventListener('click', () => { const cb = state.confirmCallback; state.confirmCallback = null; closeModal('confirm-modal'); if (cb) cb(); });

  const fileInput = $('import-file-input');
  function readFile(file) {
    if (!file) return;
    $('import-file-name').textContent = 'Selected: ' + file.name;
    const reader = new FileReader();
    reader.onload = () => { $('import-raw-json').value = String(reader.result || ''); validateImport(); };
    reader.readAsText(file);
  }
  $('import-browse-btn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => readFile(e.target.files[0]));
  $('import-validate-btn').addEventListener('click', validateImport);
  $('import-apply-btn').addEventListener('click', applyImport);
  document.querySelectorAll('input[name="import-mode"]').forEach((r) => r.addEventListener('change', updateImportConfirm));
  $('import-replace-confirm').addEventListener('change', updateImportConfirm);

  $('main-content').addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) return switchView(nav.dataset.nav);
    const cat = e.target.closest('[data-jump-category]');
    if (cat) { state.filters.category = cat.dataset.jumpCategory; state.filters.status = 'all'; return switchView('subscriptions'); }
    const pay = e.target.closest('[data-jump-payment]');
    if (pay) { state.filters.paymentMethod = pay.dataset.jumpPayment; state.filters.status = 'all'; return switchView('subscriptions'); }
    const cal = e.target.closest('[data-cal-date]');
    if (cal) { state.calendar.selectedDate = cal.dataset.calDate; return renderCalendarView(); }
    const arc = e.target.closest('[data-archive-filter]');
    if (arc) { state.archivedFilter = arc.dataset.archiveFilter; return renderArchivedView(); }
    if (e.target.closest('#cal-prev-btn')) { const d = new Date(state.calendar.year, state.calendar.month - 1, 1); state.calendar = { year: d.getFullYear(), month: d.getMonth(), selectedDate: toISO(d) }; return renderCalendarView(); }
    if (e.target.closest('#cal-next-btn')) { const d = new Date(state.calendar.year, state.calendar.month + 1, 1); state.calendar = { year: d.getFullYear(), month: d.getMonth(), selectedDate: toISO(d) }; return renderCalendarView(); }
    if (e.target.closest('#cal-today-btn')) { const t = getStartOfToday(); state.calendar = { year: t.getFullYear(), month: t.getMonth(), selectedDate: toISO(t) }; return renderCalendarView(); }
    if (e.target.closest('#reset-filters-btn')) { state.filters = { search: '', category: 'all', cycle: 'all', status: 'all', paymentMethod: 'all', sort: 'renewal-asc' }; gs.value = ''; return renderSubscriptionsView(); }
    if (e.target.closest('#empty-add-sub-btn')) return openSubModal();
    const act = e.target.closest('[data-action][data-id]');
    if (!act) return;
    const sub = state.subscriptions.find((s) => s.id === act.dataset.id);
    if (act.dataset.action === 'edit') openSubModal(act.dataset.id);
    else if (act.dataset.action === 'delete') deleteSubWithUndo(act.dataset.id);
    else if (sub && act.dataset.action === 'mark-paid') {
      sub.nextRenewalDate = advanceCycle(sub.nextRenewalDate || toISO(getStartOfToday()), sub.cycle);
      if (sub.status === 'trial') sub.status = 'active';
      sub.updatedAt = new Date().toISOString();
      saveSubscriptions();
      render();
      showToast(sub.name + ' marked paid.');
    } else if (sub && (act.dataset.action === 'pause' || act.dataset.action === 'resume')) {
      sub.status = act.dataset.action === 'pause' ? 'paused' : 'active';
      sub.updatedAt = new Date().toISOString();
      saveSubscriptions();
      render();
      showToast(sub.name + ' marked as ' + sub.status + '.');
    }
  });

  $('main-content').addEventListener('input', (e) => {
    if (e.target.id === 'filter-search-input') { state.filters.search = gs.value = e.target.value; renderSubscriptionsView(); }
  });
  $('main-content').addEventListener('change', (e) => {
    const map = { 'filter-status': 'status', 'filter-category': 'category', 'filter-cycle': 'cycle', 'filter-payment': 'paymentMethod', 'filter-sort': 'sort' };
    if (map[e.target.id]) { state.filters[map[e.target.id]] = e.target.value; renderSubscriptionsView(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { toggleDataMenu(false); closeSidebar(); ['confirm-modal', 'import-modal', 'sub-modal'].forEach(closeModal); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === '/') { e.preventDefault(); gs.focus(); }
    else if (e.key.toLowerCase() === 'n') { e.preventDefault(); openSubModal(); }
  });
}

function init() {
  loadSubscriptions();
  bindEvents();
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();