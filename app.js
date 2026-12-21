/* ==========================================================================
   Cadence — Subscription & Recurring Payment Ledger
   Pure vanilla JavaScript (no frameworks, no build tools, no external packs)
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Constants & Metadata
     ------------------------------------------------------------------------ */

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
    'Other',
  ];

  // Vibrant executive fintech category palette (bold solid avatar + soft chip)
  const CATEGORY_COLORS = {
    'Software': { bar: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', fg: '#1d4ed8' },
    'Cloud & Infra': { bar: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', fg: '#0e7490' },
    'Entertainment': { bar: '#e11d48', bg: '#fff1f2', border: '#fecdd3', fg: '#be123c' },
    'Productivity': { bar: '#059669', bg: '#ecfdf5', border: '#a7f3d0', fg: '#047857' },
    'Finance & Banking': { bar: '#334155', bg: '#f1f5f9', border: '#cbd5e1', fg: '#1e293b' },
    'Utilities': { bar: '#d97706', bg: '#fffbeb', border: '#fde68a', fg: '#b45309' },
    'Health & Fitness': { bar: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', fg: '#15803d' },
    'News & Media': { bar: '#c026d3', bg: '#fdf4ff', border: '#f5d0fe', fg: '#a21caf' },
    'Other': { bar: '#64748b', bg: '#f1f5f9', border: '#cbd5e1', fg: '#475569' },
  };

  const PAYMENT_TYPE_COLORS = {
    card: '#059669',
    upi: '#2563eb',
    netbanking: '#0891b2',
    wallet: '#d97706',
    other: '#64748b',
  };

  const KPI_ICONS = {
    wallet: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
    trend: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
    calendar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`,
    pauseCircle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="10" y1="9" x2="10" y2="15"/><line x1="14" y1="9" x2="14" y2="15"/></svg>`,
    piggy: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`,
  };

  function getCategoryColor(category) {
    return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
  }

  function renderServiceAvatar(sub) {
    const col = getCategoryColor(sub.category);
    const words = String(sub.name || '?').trim().split(/\s+/).filter(Boolean);
    const initials = words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : (words[0] || '?').slice(0, 2).toUpperCase();
    return `<span class="service-avatar" style="background:${col.bar};" aria-hidden="true">${escapeHtml(initials)}</span>`;
  }

  const CYCLES = {
    weekly: { label: 'Weekly', short: '/wk', monthsFactor: 52 / 12 },
    monthly: { label: 'Monthly', short: '/mo', monthsFactor: 1 },
    quarterly: { label: 'Quarterly', short: '/qtr', monthsFactor: 1 / 3 },
    annual: { label: 'Annual', short: '/yr', monthsFactor: 1 / 12 },
  };

  const STATUSES = {
    active: { label: 'Active', pillClass: 'pill-active' },
    trial: { label: 'Free Trial', pillClass: 'pill-trial' },
    paused: { label: 'Paused', pillClass: 'pill-muted' },
    cancelled: { label: 'Cancelled', pillClass: 'pill-muted' },
  };

  const PAYMENT_TYPES = {
    card: 'Card',
    upi: 'UPI AutoPay',
    netbanking: 'NetBanking',
    wallet: 'Wallet',
    other: 'Other',
  };

  const VIEW_META = {
    overview: {
      title: 'Overview',
      subtitle: 'Monthly commitments, upcoming renewals, and billing safeguards.',
    },
    subscriptions: {
      title: 'All Subscriptions',
      subtitle: 'Search, filter, sort, and audit every recurring charge in INR.',
    },
    upcoming: {
      title: 'Upcoming Renewals',
      subtitle: 'Scheduled charges and expiring free trials over the next 14 days.',
    },
    calendar: {
      title: 'Renewal Calendar',
      subtitle: 'Inspect exact projected billing dates and trial cutoffs by day.',
    },
    archived: {
      title: 'Cancelled / Paused',
      subtitle: 'Inactive services and recurring spend currently saved.',
    },
  };

  const INR_COMPACT_FMT = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  const INR_DECIMAL_FMT = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  /* ------------------------------------------------------------------------
     2. Inline Minimal SVG Micro-Icons (Zero external icon packs)
     ------------------------------------------------------------------------ */

  const ICONS = {
    external: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5H9.5V7.5M9.5 2.5L2.5 9.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M11.3 2.7a1.4 1.4 0 0 1 2 2L5.6 12.4l-2.9.8.8-2.9 7.8-7.6Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>`,
    pause: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" rx="0.6" stroke="currentColor" stroke-width="1.35"/><rect x="9.2" y="3" width="2.8" height="10" rx="0.6" stroke="currentColor" stroke-width="1.35"/></svg>`,
    play: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 3.2L12.5 8L4.5 12.8V3.2Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 4.5H13M6 4.5V3C6 2.6 6.3 2.3 6.7 2.3H9.3C9.7 2.3 10 2.6 10 3V4.5M4.5 4.5L5.1 13C5.15 13.45 5.5 13.75 5.95 13.75H10.05C10.5 13.75 10.85 13.45 10.9 13L11.5 4.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    check: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevLeft: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevRight: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    search: `<svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.35"/><path d="M10.5 10.5L13.5 13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>`,
  };

  /* ------------------------------------------------------------------------
     3. Date, Currency, Normalization & Security Helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Validate external URLs to allow only http/https (prevents javascript: XSS). */
  function safeHttpUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  /** Strict local YYYY-MM-DD formatter (avoids UTC offset drift). */
  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /** Strict local YYYY-MM-DD parser. Returns null for invalid dates. */
  function parseISODate(str) {
    if (typeof str !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const d = new Date(year, month - 1, day);
    if (
      d.getFullYear() !== year ||
      d.getMonth() !== month - 1 ||
      d.getDate() !== day
    ) {
      return null;
    }
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function startOfToday() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /** Add months with end-of-month clamping (e.g., Jan 31 + 1 mo -> Feb 28/29). */
  function addMonthsClamped(date, months) {
    const targetMonthIndex = date.getMonth() + months;
    const targetYear = date.getFullYear() + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const maxDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const d = new Date(targetYear, normalizedMonth, Math.min(date.getDate(), maxDay));
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function advanceByCycle(dateStr, cycle) {
    const d = parseISODate(dateStr) || startOfToday();
    let next;
    switch (cycle) {
      case 'weekly':
        next = addDays(d, 7);
        break;
      case 'quarterly':
        next = addMonthsClamped(d, 3);
        break;
      case 'annual':
        next = addMonthsClamped(d, 12);
        break;
      case 'monthly':
      default:
        next = addMonthsClamped(d, 1);
        break;
    }
    return toISODate(next);
  }

  function daysFromToday(dateStr) {
    const d = parseISODate(dateStr);
    if (!d) return null;
    const diffMs = d.getTime() - startOfToday().getTime();
    return Math.round(diffMs / 86400000);
  }

  function formatDisplayDate(dateStr) {
    const d = parseISODate(dateStr);
    if (!d) return '—';
    const currentYear = startOfToday().getFullYear();
    const opts =
      d.getFullYear() === currentYear
        ? { day: 'numeric', month: 'short' }
        : { day: 'numeric', month: 'short', year: 'numeric' };
    return d.toLocaleDateString('en-IN', opts);
  }

  function formatFullDate(dateStr) {
    const d = parseISODate(dateStr);
    if (!d) return '—';
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatRelativeDays(dateStr) {
    const diff = daysFromToday(dateStr);
    if (diff === null) return { text: 'No date', tone: '' };
    if (diff < -1) return { text: `${Math.abs(diff)}d overdue`, tone: 'overdue' };
    if (diff === -1) return { text: 'Yesterday', tone: 'overdue' };
    if (diff === 0) return { text: 'Due today', tone: 'soon' };
    if (diff === 1) return { text: 'Tomorrow', tone: 'soon' };
    if (diff <= 3) return { text: `In ${diff} days`, tone: 'soon' };
    if (diff <= 14) return { text: `In ${diff} days`, tone: '' };
    return { text: `In ${diff} days`, tone: '' };
  }

  function formatINR(amount, forceDecimals = false) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return '₹0';
    if (forceDecimals || Math.abs(num % 1) > 0.005) {
      return INR_DECIMAL_FMT.format(num);
    }
    return INR_COMPACT_FMT.format(num);
  }

  function monthlyEquivalent(amount, cycle) {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const def = CYCLES[cycle] || CYCLES.monthly;
    return num * def.monthsFactor;
  }

  /**
   * Computes trial urgency relative to end of local trialEndDate (23:59:59).
   * Flags any trial expiring within 72 hours.
   */
  function getTrialInfo(sub) {
    if (!sub.trialEndDate) return null;
    if (sub.status === 'cancelled' || sub.status === 'paused') return null;
    const endDate = parseISODate(sub.trialEndDate);
    if (!endDate) return null;

    const endOfTrial = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate(),
      23,
      59,
      59,
      999
    );
    const hoursLeft = Math.floor((endOfTrial.getTime() - Date.now()) / 3600000);
    const daysLeft = daysFromToday(sub.trialEndDate);

    if (hoursLeft < 0) {
      return {
        isTrial: true,
        isUrgent: false,
        isExpired: true,
        hoursLeft,
        daysLeft,
        label: 'Trial ended',
      };
    }

    const isUrgent = hoursLeft <= 72;
    let label;
    if (daysLeft === 0) {
      label = hoursLeft <= 1 ? 'Trial ends <1h' : `Trial ends in ${hoursLeft}h`;
    } else if (isUrgent) {
      label = `Trial ends in ${hoursLeft}h`;
    } else {
      label = `Trial ends ${formatDisplayDate(sub.trialEndDate)}`;
    }

    return {
      isTrial: true,
      isUrgent,
      isExpired: false,
      hoursLeft,
      daysLeft,
      label,
    };
  }

  /** Detects logged price increases or decreases relative to previousAmount. */
  function getPriceChange(sub) {
    const prev = sub.previousAmount;
    if (prev === null || prev === undefined || prev === '' || !Number.isFinite(Number(prev))) {
      return null;
    }
    const prevNum = Number(prev);
    const currNum = Number(sub.amount);
    if (prevNum <= 0 || !Number.isFinite(currNum)) return null;

    const delta = currNum - prevNum;
    if (Math.abs(delta) < 0.01) return null;
    const pct = (delta / prevNum) * 100;
    return {
      previous: prevNum,
      delta,
      pct,
      isHike: delta > 0,
      isDrop: delta < 0,
    };
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function paymentKey(sub) {
    const label = (sub.paymentMethod || '').trim();
    return label ? label : 'Unassigned';
  }

  function duplicateFingerprint(sub) {
    return [
      (sub.name || '').trim().toLowerCase(),
      (sub.cycle || 'monthly').toLowerCase(),
      (sub.paymentMethod || '').trim().toLowerCase(),
    ].join('|');
  }

  /* ------------------------------------------------------------------------
     4. Realistic Sample Seed Data (Relative to Today's Local Date)
     ------------------------------------------------------------------------ */

  function buildSeedData() {
    const today = startOfToday();
    const rel = (offset) => toISODate(addDays(today, offset));
    const nowIso = new Date().toISOString();

    return [
      {
        id: 'seed-netflix',
        name: 'Netflix',
        plan: 'Premium 4K',
        category: 'Entertainment',
        amount: 649,
        previousAmount: 499,
        cycle: 'monthly',
        status: 'active',
        nextRenewalDate: rel(2),
        trialEndDate: '',
        paymentMethod: 'HDFC Regalia ••4821',
        paymentType: 'card',
        cancelUrl: 'https://www.netflix.com/cancelplan',
        cancelNotes: 'Account → Membership & Billing → Cancel Membership before renewal timestamp.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-figma',
        name: 'Figma',
        plan: 'Professional Seat',
        category: 'Productivity',
        amount: 1250,
        previousAmount: null,
        cycle: 'monthly',
        status: 'trial',
        nextRenewalDate: rel(2),
        trialEndDate: rel(1),
        paymentMethod: 'HDFC Regalia ••4821',
        paymentType: 'card',
        cancelUrl: 'https://www.figma.com/settings',
        cancelNotes: 'Team Settings → Billing → Downgrade to Starter before trial cutoff.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-notion',
        name: 'Notion',
        plan: 'Plus + AI Add-on',
        category: 'Productivity',
        amount: 1680,
        previousAmount: 1350,
        cycle: 'monthly',
        status: 'active',
        nextRenewalDate: rel(9),
        trialEndDate: '',
        paymentMethod: 'ICICI Amazon Pay ••9014',
        paymentType: 'card',
        cancelUrl: 'https://www.notion.so/my-account',
        cancelNotes: 'Settings → Billing → Change plan to Free; export workspace backup first.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-vercel',
        name: 'Vercel',
        plan: 'Pro Hobby Team',
        category: 'Cloud & Infra',
        amount: 1700,
        previousAmount: null,
        cycle: 'monthly',
        status: 'active',
        nextRenewalDate: rel(5),
        trialEndDate: '',
        paymentMethod: 'HDFC Regalia ••4821',
        paymentType: 'card',
        cancelUrl: 'https://vercel.com/dashboard/settings/billing',
        cancelNotes: 'Pause commercial team projects before downgrading to Hobby.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-youtube',
        name: 'YouTube Premium',
        plan: 'Family Plan',
        category: 'Entertainment',
        amount: 299,
        previousAmount: 189,
        cycle: 'monthly',
        status: 'active',
        nextRenewalDate: rel(4),
        trialEndDate: '',
        paymentMethod: 'UPI: cadence@okhdfcbank',
        paymentType: 'upi',
        cancelUrl: 'https://www.youtube.com/paid_memberships',
        cancelNotes: 'Revoke autopay mandate in Google Pay after cancelling on YouTube.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-icloud',
        name: 'iCloud+',
        plan: '200 GB Storage',
        category: 'Cloud & Infra',
        amount: 219,
        previousAmount: null,
        cycle: 'monthly',
        status: 'active',
        nextRenewalDate: rel(12),
        trialEndDate: '',
        paymentMethod: 'UPI: cadence@okicici',
        paymentType: 'upi',
        cancelUrl: 'https://account.apple.com/account/manage',
        cancelNotes: 'System Settings → Apple Account → iCloud → Manage Storage.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-linear',
        name: 'Linear',
        plan: 'Basic Annual',
        category: 'Software',
        amount: 8400,
        previousAmount: null,
        cycle: 'annual',
        status: 'active',
        nextRenewalDate: rel(19),
        trialEndDate: '',
        paymentMethod: 'ICICI Amazon Pay ••9014',
        paymentType: 'card',
        cancelUrl: 'https://linear.app/settings/billing',
        cancelNotes: 'Settings → Workspace → Billing → Cancel subscription.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-newspaper',
        name: 'The Morning Context',
        plan: 'Quarterly Briefing',
        category: 'News & Media',
        amount: 900,
        previousAmount: null,
        cycle: 'quarterly',
        status: 'active',
        nextRenewalDate: rel(11),
        trialEndDate: '',
        paymentMethod: 'UPI: cadence@okhdfcbank',
        paymentType: 'upi',
        cancelUrl: 'https://themorningcontext.com/account',
        cancelNotes: 'Disable auto-renewal at least 24h before billing cycle.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-readwise',
        name: 'Readwise Reader',
        plan: 'Full Access Trial',
        category: 'Productivity',
        amount: 820,
        previousAmount: null,
        cycle: 'monthly',
        status: 'trial',
        nextRenewalDate: rel(2),
        trialEndDate: rel(2),
        paymentMethod: 'ICICI Amazon Pay ••9014',
        paymentType: 'card',
        cancelUrl: 'https://readwise.io/accounts/billing',
        cancelNotes: 'Account → Billing → End trial without charge.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-cult',
        name: 'Cult.fit',
        plan: 'Elite Weekly Pass',
        category: 'Health & Fitness',
        amount: 349,
        previousAmount: null,
        cycle: 'weekly',
        status: 'active',
        nextRenewalDate: rel(3),
        trialEndDate: '',
        paymentMethod: 'UPI: cadence@okicici',
        paymentType: 'upi',
        cancelUrl: 'https://www.cult.fit/profile/subscriptions',
        cancelNotes: 'Pause or turn off AutoPay directly inside Cult app → Profile → Orders.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-spotify',
        name: 'Spotify',
        plan: 'Individual',
        category: 'Entertainment',
        amount: 119,
        previousAmount: null,
        cycle: 'monthly',
        status: 'paused',
        nextRenewalDate: rel(25),
        trialEndDate: '',
        paymentMethod: 'UPI: cadence@okhdfcbank',
        paymentType: 'upi',
        cancelUrl: 'https://www.spotify.com/in-en/account/overview/',
        cancelNotes: 'Paused while evaluating family plan alternatives.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'seed-adobe',
        name: 'Adobe Creative Cloud',
        plan: 'Photography 20GB',
        category: 'Software',
        amount: 1995,
        previousAmount: 1675,
        cycle: 'monthly',
        status: 'cancelled',
        nextRenewalDate: '',
        trialEndDate: '',
        paymentMethod: 'HDFC Regalia ••4821',
        paymentType: 'card',
        cancelUrl: 'https://account.adobe.com/plans',
        cancelNotes: 'Cancelled due to price increase; confirmation receipt saved.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ];
  }

  /* ------------------------------------------------------------------------
     5. Application State & Persistence
     ------------------------------------------------------------------------ */

  const today = startOfToday();

  const state = {
    subscriptions: [],
    activeView: 'overview',
    filters: {
      search: '',
      category: 'all',
      cycle: 'all',
      status: 'all',
      paymentMethod: 'all',
      sort: 'renewal-asc',
    },
    archivedFilter: 'all', // all | paused | cancelled
    calendar: {
      year: today.getFullYear(),
      month: today.getMonth(),
      selectedDate: toISODate(today),
    },
    importPreview: null,
    lastFocusedElement: null,
    confirmCallback: null,
    undoDelete: null,
  };

  function loadSubscriptions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.subscriptions = parsed
            .map((item) => sanitizeRecord(item).record)
            .filter(Boolean);
          return;
        }
      }
      // First-time visit: seed realistic sample data once.
      if (!localStorage.getItem(SEEDED_KEY)) {
        state.subscriptions = buildSeedData();
        localStorage.setItem(SEEDED_KEY, '1');
        saveSubscriptions();
      } else {
        state.subscriptions = [];
      }
    } catch {
      state.subscriptions = [];
    }
  }

  function saveSubscriptions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.subscriptions));
      localStorage.setItem(SEEDED_KEY, '1');
    } catch {
      showToast('Could not save to localStorage (storage may be full).', true);
    }
  }

  /** Validate & normalize a single subscription record (used for storage & JSON import). */
  function sanitizeRecord(raw, idxLabel = '') {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { record: null, error: `${idxLabel}Record is not an object.` };
    }

    const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 80) : '';
    if (!name) {
      return { record: null, error: `${idxLabel}Missing service name.` };
    }

    const amount = Number(raw.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { record: null, error: `${idxLabel}"${name}" has an invalid amount.` };
    }

    const cycle = String(raw.cycle || 'monthly').toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(CYCLES, cycle)) {
      return { record: null, error: `${idxLabel}"${name}" has unsupported cycle "${raw.cycle}".` };
    }

    const status = String(raw.status || 'active').toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(STATUSES, status)) {
      return { record: null, error: `${idxLabel}"${name}" has unsupported status "${raw.status}".` };
    }

    let previousAmount = null;
    if (raw.previousAmount !== null && raw.previousAmount !== undefined && raw.previousAmount !== '') {
      const prevNum = Number(raw.previousAmount);
      if (!Number.isFinite(prevNum) || prevNum < 0) {
        return { record: null, error: `${idxLabel}"${name}" has invalid previousAmount.` };
      }
      previousAmount = prevNum === 0 ? null : Math.round(prevNum * 100) / 100;
    }

    const nextRenewalDate = raw.nextRenewalDate ? String(raw.nextRenewalDate).trim() : '';
    if (nextRenewalDate && !parseISODate(nextRenewalDate)) {
      return { record: null, error: `${idxLabel}"${name}" has invalid nextRenewalDate (${nextRenewalDate}).` };
    }

    const trialEndDate = raw.trialEndDate ? String(raw.trialEndDate).trim() : '';
    if (trialEndDate && !parseISODate(trialEndDate)) {
      return { record: null, error: `${idxLabel}"${name}" has invalid trialEndDate (${trialEndDate}).` };
    }

    const rawCancelUrl = typeof raw.cancelUrl === 'string' ? raw.cancelUrl.trim() : '';
    let cancelUrl = '';
    const warnings = [];
    if (rawCancelUrl) {
      const safe = safeHttpUrl(rawCancelUrl);
      if (safe) {
        cancelUrl = safe;
      } else {
        warnings.push(`${idxLabel}"${name}": ignored unsafe or malformed cancelUrl.`);
      }
    }

    const categoryRaw = typeof raw.category === 'string' ? raw.category.trim() : '';
    const category = CATEGORIES.includes(categoryRaw) ? categoryRaw : 'Other';

    const paymentTypeRaw = String(raw.paymentType || '').toLowerCase();
    const paymentType = Object.prototype.hasOwnProperty.call(PAYMENT_TYPES, paymentTypeRaw)
      ? paymentTypeRaw
      : inferPaymentType(raw.paymentMethod);

    const nowIso = new Date().toISOString();

    return {
      record: {
        id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 80) : generateId(),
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
        createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : nowIso,
        updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : nowIso,
      },
      warnings,
      error: null,
    };
  }

  function inferPaymentType(label) {
    const s = String(label || '').toLowerCase();
    if (s.includes('@') || s.includes('upi') || s.includes('gpay') || s.includes('phonepe') || s.includes('paytm')) {
      return 'upi';
    }
    if (s.includes('netbank') || s.includes('mandate') || s.includes('nach') || s.includes('ecs')) {
      return 'netbanking';
    }
    if (s.includes('wallet') || s.includes('amazon pay balance')) {
      return 'wallet';
    }
    if (s.includes('card') || s.includes('••') || s.includes('visa') || s.includes('master') || s.includes('rupay') || s.includes('hdfc') || s.includes('icici') || s.includes('amex')) {
      return 'card';
    }
    return 'other';
  }

  /* ------------------------------------------------------------------------
     6. Analytics, Safeguards & Calendar Projection Engine
     ------------------------------------------------------------------------ */

  function isLiveSubscription(sub) {
    return sub.status === 'active' || sub.status === 'trial';
  }

  function computeMetrics() {
    const live = state.subscriptions.filter(isLiveSubscription);
    const activeOnly = state.subscriptions.filter((s) => s.status === 'active');
    const trials = state.subscriptions.filter((s) => {
      const info = getTrialInfo(s);
      return info && info.isTrial && !info.isExpired;
    });
    const urgentTrials = trials
      .filter((s) => {
        const info = getTrialInfo(s);
        return info && info.isUrgent;
      })
      .sort((a, b) => (getTrialInfo(a)?.hoursLeft ?? 999) - (getTrialInfo(b)?.hoursLeft ?? 999));

    const priceHikes = live
      .filter((s) => {
        const ch = getPriceChange(s);
        return ch && ch.isHike;
      })
      .sort((a, b) => (getPriceChange(b)?.delta ?? 0) - (getPriceChange(a)?.delta ?? 0));

    const monthlyCommitted = activeOnly.reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.cycle), 0);
    const monthlyWithTrials = live.reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.cycle), 0);
    const potentialTrialMonthly = monthlyWithTrials - monthlyCommitted;

    const upcoming14 = live
      .filter((s) => {
        const diff = daysFromToday(s.nextRenewalDate);
        return diff !== null && diff >= 0 && diff <= 14;
      })
      .sort((a, b) => (daysFromToday(a.nextRenewalDate) ?? 999) - (daysFromToday(b.nextRenewalDate) ?? 999));

    const upcoming14Total = upcoming14.reduce((sum, s) => sum + s.amount, 0);
    const upcoming3Total = upcoming14
      .filter((s) => (daysFromToday(s.nextRenewalDate) ?? 999) <= 3)
      .reduce((sum, s) => sum + s.amount, 0);

    // Category spend breakdown (active + trial normalized monthly commitment)
    const catMap = new Map();
    for (const sub of live) {
      const eq = monthlyEquivalent(sub.amount, sub.cycle);
      const curr = catMap.get(sub.category) || { name: sub.category, monthly: 0, count: 0 };
      curr.monthly += eq;
      curr.count += 1;
      catMap.set(sub.category, curr);
    }
    const categoryBreakdown = Array.from(catMap.values()).sort((a, b) => b.monthly - a.monthly);

    // Payment method breakdown (monthly spend + upcoming 14d funds needed)
    const payMap = new Map();
    for (const sub of live) {
      const key = paymentKey(sub);
      const eq = monthlyEquivalent(sub.amount, sub.cycle);
      const diff = daysFromToday(sub.nextRenewalDate);
      const due14 = diff !== null && diff >= 0 && diff <= 14 ? sub.amount : 0;
      const curr = payMap.get(key) || {
        key,
        label: key,
        type: sub.paymentMethod ? sub.paymentType || 'other' : 'other',
        monthly: 0,
        due14: 0,
        count: 0,
      };
      curr.monthly += eq;
      curr.due14 += due14;
      curr.count += 1;
      payMap.set(key, curr);
    }
    const paymentBreakdown = Array.from(payMap.values()).sort((a, b) => b.monthly - a.monthly);

    const paused = state.subscriptions.filter((s) => s.status === 'paused');
    const cancelled = state.subscriptions.filter((s) => s.status === 'cancelled');

    return {
      live,
      activeOnly,
      trials,
      urgentTrials,
      priceHikes,
      monthlyCommitted,
      monthlyWithTrials,
      potentialTrialMonthly,
      annualRunRate: monthlyCommitted * 12,
      upcoming14,
      upcoming14Total,
      upcoming3Total,
      categoryBreakdown,
      paymentBreakdown,
      paused,
      cancelled,
      pausedMonthly: paused.reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.cycle), 0),
      cancelledAnnual: cancelled.reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.cycle) * 12, 0),
    };
  }

  /**
   * Projects recurring billing occurrences and free trial end dates into a given month.
   * Returns Map<"YYYY-MM-DD", Array<CalendarEvent>>.
   */
  function buildMonthEvents(year, month) {
    const eventsByDate = new Map();
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);
    monthStart.setHours(0, 0, 0, 0);
    monthEnd.setHours(0, 0, 0, 0);

    const push = (iso, evt) => {
      if (!eventsByDate.has(iso)) eventsByDate.set(iso, []);
      eventsByDate.get(iso).push(evt);
    };

    for (const sub of state.subscriptions) {
      if (!isLiveSubscription(sub)) continue;

      const trialInfo = getTrialInfo(sub);
      const priceChange = getPriceChange(sub);

      // Mark Free Trial End Date distinctly
      if (sub.trialEndDate) {
        const te = parseISODate(sub.trialEndDate);
        if (te && te >= monthStart && te <= monthEnd) {
          push(sub.trialEndDate, {
            kind: 'trial-end',
            sub,
            amount: 0,
            isUrgent: Boolean(trialInfo?.isUrgent),
            isHike: Boolean(priceChange?.isHike),
          });
        }
      }

      // Project recurring renewal charges forward from anchor nextRenewalDate
      const anchor = parseISODate(sub.nextRenewalDate);
      if (!anchor) continue;

      const isProjectedFrom = (occ) => occ.getTime() !== anchor.getTime();

      if (sub.cycle === 'weekly') {
        let cursor = new Date(anchor.getTime());
        if (cursor < monthStart) {
          const diffDays = Math.ceil((monthStart.getTime() - cursor.getTime()) / 86400000);
          const steps = Math.ceil(diffDays / 7);
          cursor = addDays(cursor, steps * 7);
        }
        while (cursor <= monthEnd) {
          if (cursor >= anchor) {
            push(toISODate(cursor), {
              kind: 'renewal',
              sub,
              amount: sub.amount,
              projected: isProjectedFrom(cursor),
              isHike: Boolean(priceChange?.isHike),
            });
          }
          cursor = addDays(cursor, 7);
        }
      } else {
        const stepMonths = sub.cycle === 'quarterly' ? 3 : sub.cycle === 'annual' ? 12 : 1;
        let step = 0;
        let guard = 0;
        while (guard < 240) {
          const occ = addMonthsClamped(anchor, step * stepMonths);
          if (occ > monthEnd) break;
          if (occ >= monthStart) {
            push(toISODate(occ), {
              kind: 'renewal',
              sub,
              amount: sub.amount,
              projected: isProjectedFrom(occ),
              isHike: Boolean(priceChange?.isHike),
            });
          }
          step += 1;
          guard += 1;
        }
      }
    }

    // Sort events within each day: urgent trial ends first, then highest charge amount
    for (const [, list] of eventsByDate.entries()) {
      list.sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'trial-end' ? -1 : 1;
        return b.amount - a.amount;
      });
    }

    return eventsByDate;
  }

  /* ------------------------------------------------------------------------
     7. Data Portability: CSV Export & JSON Backup / Restore
     ------------------------------------------------------------------------ */

  /** Neutralize spreadsheet formula injection and apply RFC 4180 quoting. */
  function csvCell(value) {
    let str = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (/[",\n\r]/.test(str)) {
      str = `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadBlob(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV() {
    if (state.subscriptions.length === 0) {
      showToast('No subscriptions to export.', true);
      return;
    }

    const headers = [
      'Service Name',
      'Plan',
      'Category',
      'Status',
      'Amount (INR)',
      'Previous Amount (INR)',
      'Price Change (INR)',
      'Cycle',
      'Monthly Equivalent (INR)',
      'Next Renewal Date',
      'Free Trial End Date',
      'Payment Method',
      'Payment Type',
      'Cancellation Link',
      'Cancellation Instructions',
    ];

    const rows = state.subscriptions.map((s) => {
      const ch = getPriceChange(s);
      return [
        s.name,
        s.plan,
        s.category,
        STATUSES[s.status]?.label || s.status,
        s.amount.toFixed(2),
        s.previousAmount !== null ? s.previousAmount.toFixed(2) : '',
        ch ? ch.delta.toFixed(2) : '',
        CYCLES[s.cycle]?.label || s.cycle,
        monthlyEquivalent(s.amount, s.cycle).toFixed(2),
        s.nextRenewalDate,
        s.trialEndDate,
        s.paymentMethod,
        PAYMENT_TYPES[s.paymentType] || s.paymentType,
        s.cancelUrl,
        s.cancelNotes,
      ]
        .map(csvCell)
        .join(',');
    });

    const csv = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
    const stamp = toISODate(startOfToday());
    downloadBlob(csv, `cadence-subscriptions-${stamp}.csv`, 'text/csv;charset=utf-8;');
    showToast(`Exported ${state.subscriptions.length} records to CSV.`);
  }

  function exportJSON() {
    if (state.subscriptions.length === 0) {
      showToast('No subscriptions to back up.', true);
      return;
    }

    const payload = {
      schema: SCHEMA_NAME,
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      currency: 'INR',
      count: state.subscriptions.length,
      subscriptions: state.subscriptions,
    };

    const stamp = toISODate(startOfToday());
    downloadBlob(
      JSON.stringify(payload, null, 2),
      `cadence-backup-${stamp}.json`,
      'application/json;charset=utf-8;'
    );
    showToast(`Downloaded JSON backup (${state.subscriptions.length} records).`);
  }

  /** Validate raw JSON import text and compute duplicate/new counts. */
  function validateImportJson(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      return { ok: false, errors: ['Please choose a .json file or paste backup JSON first.'], validRecords: [], warnings: [], newCount: 0, dupCount: 0 };
    }

    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      return { ok: false, errors: [`Invalid JSON syntax: ${err.message}`], validRecords: [], warnings: [], newCount: 0, dupCount: 0 };
    }

    let items = null;
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.subscriptions)) {
      items = parsed.subscriptions;
    } else {
      return {
        ok: false,
        errors: ['Expected a Cadence backup object with a "subscriptions" array, or a JSON array of records.'],
        validRecords: [],
        warnings: [],
        newCount: 0,
        dupCount: 0,
      };
    }

    if (items.length === 0) {
      return { ok: false, errors: ['The backup contains 0 subscription records.'], validRecords: [], warnings: [], newCount: 0, dupCount: 0 };
    }

    const existingIds = new Set(state.subscriptions.map((s) => s.id));
    const existingFingerprints = new Set(state.subscriptions.map(duplicateFingerprint));
    const seenBatchIds = new Set();
    const seenBatchFingerprints = new Set();

    const validRecords = [];
    const errors = [];
    const warnings = [];
    let dupCount = 0;
    let newCount = 0;

    items.forEach((rawItem, idx) => {
      const label = `Row ${idx + 1}: `;
      const res = sanitizeRecord(rawItem, label);
      if (res.error) {
        errors.push(res.error);
        return;
      }
      if (res.warnings?.length) warnings.push(...res.warnings);

      const rec = res.record;
      const fp = duplicateFingerprint(rec);

      // Avoid duplicates inside the imported file itself
      if (seenBatchIds.has(rec.id) || seenBatchFingerprints.has(fp)) {
        warnings.push(`${label}Skipped duplicate inside backup file ("${rec.name}").`);
        return;
      }
      seenBatchIds.add(rec.id);
      seenBatchFingerprints.add(fp);

      const isDupExisting = existingIds.has(rec.id) || existingFingerprints.has(fp);
      if (isDupExisting) dupCount += 1;
      else newCount += 1;

      validRecords.push({ record: rec, isDuplicate: isDupExisting });
    });

    if (validRecords.length === 0) {
      return {
        ok: false,
        errors: errors.length ? errors : ['No valid subscription records were found.'],
        warnings,
        validRecords: [],
        newCount: 0,
        dupCount: 0,
      };
    }

    return {
      ok: true,
      validRecords,
      errors,
      warnings,
      newCount,
      dupCount,
      totalSource: items.length,
    };
  }

  function applyImport(preview, mode) {
    if (!preview || !preview.ok) return;

    if (mode === 'replace') {
      state.subscriptions = preview.validRecords.map((x) => x.record);
      saveSubscriptions();
      renderAll();
      showToast(`Replaced ledger with ${state.subscriptions.length} imported records.`);
      return;
    }

    let added = 0;
    let updated = 0;
    let skipped = 0;

    const idIndex = new Map(state.subscriptions.map((s, i) => [s.id, i]));
    const fpIndex = new Map(state.subscriptions.map((s, i) => [duplicateFingerprint(s), i]));

    for (const entry of preview.validRecords) {
      const rec = entry.record;
      const fp = duplicateFingerprint(rec);
      const matchIdx = idIndex.has(rec.id) ? idIndex.get(rec.id) : fpIndex.has(fp) ? fpIndex.get(fp) : -1;

      if (matchIdx >= 0) {
        if (mode === 'update') {
          const existing = state.subscriptions[matchIdx];
          state.subscriptions[matchIdx] = { ...rec, id: existing.id, updatedAt: new Date().toISOString() };
          updated += 1;
        } else {
          skipped += 1;
        }
      } else {
        state.subscriptions.push(rec);
        const newIdx = state.subscriptions.length - 1;
        idIndex.set(rec.id, newIdx);
        fpIndex.set(fp, newIdx);
        added += 1;
      }
    }

    saveSubscriptions();
    renderAll();

    const parts = [];
    if (added) parts.push(`${added} added`);
    if (updated) parts.push(`${updated} updated`);
    if (skipped) parts.push(`${skipped} skipped`);
    showToast(`Import complete: ${parts.join(', ') || 'no changes'}.`);
  }

  /* ------------------------------------------------------------------------
     8. Filtering & Sorting
     ------------------------------------------------------------------------ */

  function getFilteredSubscriptions() {
    const { search, category, cycle, status, paymentMethod, sort } = state.filters;
    const q = search.trim().toLowerCase();

    const filtered = state.subscriptions.filter((sub) => {
      if (q) {
        const hay = `${sub.name} ${sub.plan} ${sub.category} ${sub.paymentMethod} ${sub.cancelNotes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== 'all' && sub.category !== category) return false;
      if (cycle !== 'all' && sub.cycle !== cycle) return false;
      if (paymentMethod !== 'all' && paymentKey(sub) !== paymentMethod) return false;

      if (status !== 'all') {
        if (status === 'hike') {
          const ch = getPriceChange(sub);
          if (!ch || !ch.isHike) return false;
        } else if (status === 'trial-urgent') {
          const t = getTrialInfo(sub);
          if (!t || !t.isUrgent) return false;
        } else if (sub.status !== status) {
          return false;
        }
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sort) {
        case 'monthly-desc':
          return monthlyEquivalent(b.amount, b.cycle) - monthlyEquivalent(a.amount, a.cycle);
        case 'monthly-asc':
          return monthlyEquivalent(a.amount, a.cycle) - monthlyEquivalent(b.amount, b.cycle);
        case 'amount-desc':
          return b.amount - a.amount;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'hike-desc': {
          const pctA = getPriceChange(a)?.isHike ? getPriceChange(a).pct : -1;
          const pctB = getPriceChange(b)?.isHike ? getPriceChange(b).pct : -1;
          return pctB - pctA;
        }
        case 'renewal-asc':
        default: {
          const da = a.nextRenewalDate && isLiveSubscription(a) ? daysFromToday(a.nextRenewalDate) ?? 99999 : 99999;
          const db = b.nextRenewalDate && isLiveSubscription(b) ? daysFromToday(b.nextRenewalDate) ?? 99999 : 99999;
          if (da !== db) return da - db;
          return a.name.localeCompare(b.name);
        }
      }
    });

    return filtered;
  }

  function hasActiveFilters() {
    const f = state.filters;
    return (
      f.search.trim() !== '' ||
      f.category !== 'all' ||
      f.cycle !== 'all' ||
      f.status !== 'all' ||
      f.paymentMethod !== 'all'
    );
  }

  function resetFilters() {
    state.filters.search = '';
    state.filters.category = 'all';
    state.filters.cycle = 'all';
    state.filters.status = 'all';
    state.filters.paymentMethod = 'all';
    const globalSearch = document.getElementById('global-search');
    if (globalSearch) globalSearch.value = '';
  }

  /* ------------------------------------------------------------------------
     9. Shared Rendering Helpers
     ------------------------------------------------------------------------ */

  function renderStatusPill(sub) {
    const trialInfo = getTrialInfo(sub);
    if (trialInfo?.isUrgent) {
      return `<span class="pill pill-warn" title="Trial expires within 72 hours">${escapeHtml(trialInfo.label)}</span>`;
    }
    const meta = STATUSES[sub.status] || STATUSES.active;
    return `<span class="pill ${meta.pillClass}">${escapeHtml(meta.label)}</span>`;
  }

  function renderSubscriptionRow(sub, options = {}) {
    const compact = Boolean(options.compact);
    const trialInfo = getTrialInfo(sub);
    const priceChange = getPriceChange(sub);
    const rel = sub.nextRenewalDate && isLiveSubscription(sub)
      ? formatRelativeDays(sub.nextRenewalDate)
      : { text: sub.status === 'cancelled' ? 'Stopped' : 'On hold', tone: '' };
    const safeCancel = safeHttpUrl(sub.cancelUrl);
    const monthlyEq = monthlyEquivalent(sub.amount, sub.cycle);
    const urgentRow = Boolean(trialInfo?.isUrgent);

    const flags = [];
    if (priceChange?.isHike) {
      const pct = Math.round(priceChange.pct);
      flags.push(`<span class="flag-tag tabular" title="Increased from ${escapeHtml(formatINR(priceChange.previous))}">+${escapeHtml(pct)}% hike</span>`);
    }
    if (trialInfo && !trialInfo.isUrgent && !trialInfo.isExpired && sub.status !== 'trial') {
      flags.push(`<span class="flag-tag flag-tag-warn">${escapeHtml(trialInfo.label)}</span>`);
    }

    const cancelLinkHtml = safeCancel
      ? `<a class="cancel-inline-link" href="${escapeHtml(safeCancel)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(sub.cancelNotes || 'Open cancellation page')}">Cancel link ${ICONS.external}</a>`
      : '';

    const cycleLabel = CYCLES[sub.cycle]?.label || sub.cycle;
    const payLabel = paymentKey(sub);
    const payType = sub.paymentMethod ? PAYMENT_TYPES[sub.paymentType] || 'Other' : 'Not set';

    const priceDeltaHtml = priceChange
      ? priceChange.isHike
        ? `<span class="amount-delta hike tabular">Was ${escapeHtml(formatINR(priceChange.previous))} (+${escapeHtml(formatINR(priceChange.delta))})</span>`
        : `<span class="amount-delta drop tabular">Was ${escapeHtml(formatINR(priceChange.previous))} (${escapeHtml(formatINR(priceChange.delta))})</span>`
      : '';

    if (compact) {
      return `
        <tr class="${urgentRow ? 'row-urgent' : ''}">
          <td>
            <div class="service-row-flex">
              ${renderServiceAvatar(sub)}
              <div class="service-cell">
                <div class="service-title-line">
                  <button class="service-name-btn" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}">${escapeHtml(sub.name)}</button>
                  ${flags.join('')}
                </div>
                <div class="service-meta">
                  <span>${escapeHtml(payLabel)}</span>
                  ${cancelLinkHtml}
                </div>
              </div>
            </div>
          </td>
          <td class="td-nowrap">
            <span class="renewal-date tabular">${escapeHtml(formatDisplayDate(sub.nextRenewalDate))}</span>
            <span class="renewal-rel ${rel.tone}">${escapeHtml(rel.text)}</span>
          </td>
          <td class="td-right td-nowrap">
            <span class="amount-primary tabular">${escapeHtml(formatINR(sub.amount))}</span>
            ${priceDeltaHtml}
          </td>
          <td class="td-right td-nowrap">
            <div class="row-actions">
              ${trialInfo?.isUrgent ? `<span class="pill pill-warn">${escapeHtml(trialInfo.label)}</span>` : ''}
              <button class="icon-btn check-btn" type="button" data-action="advance" data-id="${escapeHtml(sub.id)}" title="Mark paid &amp; advance cycle" aria-label="Mark ${escapeHtml(sub.name)} paid and advance renewal date">
                ${ICONS.check}
              </button>
              <button class="icon-btn" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}" title="Edit subscription" aria-label="Edit ${escapeHtml(sub.name)}">
                ${ICONS.edit}
              </button>
            </div>
          </td>
        </tr>`;
    }

    const catColor = getCategoryColor(sub.category);

    const toggleAction =
      sub.status === 'paused' || sub.status === 'cancelled'
        ? `<button class="icon-btn" type="button" data-action="resume" data-id="${escapeHtml(sub.id)}" title="Resume subscription" aria-label="Resume ${escapeHtml(sub.name)}">${ICONS.play}</button>`
        : `<button class="icon-btn" type="button" data-action="pause" data-id="${escapeHtml(sub.id)}" title="Pause subscription" aria-label="Pause ${escapeHtml(sub.name)}">${ICONS.pause}</button>`;

    return `
      <tr class="${urgentRow ? 'row-urgent' : ''}">
        <td>
          <div class="service-row-flex">
            ${renderServiceAvatar(sub)}
            <div class="service-cell">
              <div class="service-title-line">
                <button class="service-name-btn" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}">${escapeHtml(sub.name)}</button>
                ${flags.join('')}
              </div>
              <div class="service-meta">
                ${sub.plan ? `<span>${escapeHtml(sub.plan)}</span>` : ''}
                ${cancelLinkHtml}
              </div>
            </div>
          </div>
        </td>
        <td class="td-nowrap"><span class="category-chip" style="background:${catColor.bg}; color:${catColor.fg}; border-color:${catColor.border};"><span class="color-dot" style="background:${catColor.bar};" aria-hidden="true"></span>${escapeHtml(sub.category)}</span></td>
        <td class="td-nowrap">${escapeHtml(cycleLabel)}</td>
        <td>
          <div class="payment-cell">
            <span class="payment-name">${escapeHtml(payLabel)}</span>
            <span class="payment-sub">${escapeHtml(payType)}</span>
          </div>
        </td>
        <td class="td-nowrap">
          <span class="renewal-date tabular">${escapeHtml(sub.nextRenewalDate ? formatDisplayDate(sub.nextRenewalDate) : '—')}</span>
          <span class="renewal-rel ${rel.tone}">${escapeHtml(rel.text)}</span>
        </td>
        <td class="td-right td-nowrap">
          <span class="amount-primary tabular">${escapeHtml(formatINR(sub.amount))}</span>
          ${priceDeltaHtml}
        </td>
        <td class="td-right td-nowrap tabular">${escapeHtml(formatINR(monthlyEq))}</td>
        <td class="td-nowrap">${renderStatusPill(sub)}</td>
        <td class="td-right td-nowrap">
          <div class="row-actions">
            ${options.showAdvance && isLiveSubscription(sub) ? `<button class="icon-btn check-btn" type="button" data-action="advance" data-id="${escapeHtml(sub.id)}" title="Mark paid &amp; advance cycle" aria-label="Mark ${escapeHtml(sub.name)} paid">${ICONS.check}</button>` : ''}
            <button class="icon-btn" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}" title="Edit" aria-label="Edit ${escapeHtml(sub.name)}">${ICONS.edit}</button>
            ${toggleAction}
            <button class="icon-btn danger" type="button" data-action="delete" data-id="${escapeHtml(sub.id)}" title="Delete" aria-label="Delete ${escapeHtml(sub.name)}">${ICONS.trash}</button>
          </div>
        </td>
      </tr>`;
  }

  /* ------------------------------------------------------------------------
     10. View Renderers
     ------------------------------------------------------------------------ */

  function renderAll() {
    const metrics = computeMetrics();
    updateSidebarAndHeader(metrics);
    renderOverview(metrics);
    renderSubscriptionsView(metrics);
    renderUpcomingView(metrics);
    renderCalendarView();
    renderArchivedView(metrics);
    syncPaymentMethodDatalist();
  }

  function updateSidebarAndHeader(metrics) {
    const viewMeta = VIEW_META[state.activeView] || VIEW_META.overview;
    document.getElementById('page-title').textContent = viewMeta.title;
    document.getElementById('page-subtitle').textContent = viewMeta.subtitle;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      const active = btn.dataset.view === state.activeView;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    document.querySelectorAll('.view').forEach((section) => {
      const active = section.id === `view-${state.activeView}`;
      section.hidden = !active;
      section.classList.toggle('active', active);
    });

    document.getElementById('nav-count-all').textContent = String(state.subscriptions.length);
    const upBadge = document.getElementById('nav-count-upcoming');
    upBadge.textContent = String(metrics.upcoming14.length);
    upBadge.classList.toggle('has-alert', metrics.urgentTrials.length > 0);
    document.getElementById('nav-count-archived').textContent = String(metrics.paused.length + metrics.cancelled.length);

    document.getElementById('sidebar-monthly-total').textContent = formatINR(metrics.monthlyCommitted);
    const alertParts = [];
    if (metrics.urgentTrials.length) alertParts.push(`${metrics.urgentTrials.length} trial${metrics.urgentTrials.length === 1 ? '' : 's'} ≤72h`);
    if (metrics.priceHikes.length) alertParts.push(`${metrics.priceHikes.length} hike${metrics.priceHikes.length === 1 ? '' : 's'}`);
    document.getElementById('sidebar-alert-summary').textContent =
      alertParts.length ? alertParts.join(' · ') : 'All clear · no alerts';

    const healthPill = document.getElementById('header-health-pill');
    if (healthPill) {
      if (metrics.urgentTrials.length > 0) {
        healthPill.className = 'header-health-pill warn';
        healthPill.textContent = `${metrics.urgentTrials.length} trial${metrics.urgentTrials.length === 1 ? '' : 's'} ending ≤72h`;
      } else if (metrics.priceHikes.length > 0) {
        healthPill.className = 'header-health-pill danger';
        healthPill.textContent = `${metrics.priceHikes.length} price hike${metrics.priceHikes.length === 1 ? '' : 's'}`;
      } else {
        healthPill.className = 'header-health-pill';
        healthPill.textContent = `${metrics.activeOnly.length} active · healthy`;
      }
    }
  }

  function renderOverview(metrics) {
    const container = document.getElementById('view-overview');

    if (state.subscriptions.length === 0) {
      container.innerHTML = `
        <div class="panel">
          <div class="empty-state">
            <h2 class="empty-title">Your subscription ledger is empty</h2>
            <p class="empty-copy">Add your first recurring payment to track normalized monthly spend, renewal dates, free trial cutoffs, and price changes.</p>
            <div class="empty-actions">
              <button class="btn btn-primary" type="button" data-action="open-add">Add subscription</button>
              <button class="btn btn-secondary" type="button" data-action="load-demo">Load sample ledger</button>
              <button class="btn btn-ghost" type="button" data-action="open-import">Import JSON backup</button>
            </div>
          </div>
        </div>`;
      return;
    }

    const alertCount = metrics.urgentTrials.length + metrics.priceHikes.length;

    // Safeguard Alert Panels (only shown when relevant)
    const alertsHtml = alertCount > 0
      ? `<div class="alerts-grid">
          ${metrics.urgentTrials.length ? `
            <div class="alert-panel alert-panel-warn">
              <div class="alert-header">
                <span class="alert-title">Trials expiring within 72 hours</span>
                <span class="pill pill-warn tabular">${metrics.urgentTrials.length}</span>
              </div>
              <div class="alert-list">
                ${metrics.urgentTrials.map((sub) => {
                  const t = getTrialInfo(sub);
                  const cancelUrl = safeHttpUrl(sub.cancelUrl);
                  return `
                    <div class="alert-row">
                      <div class="alert-row-main">
                        <span class="alert-row-name">${escapeHtml(sub.name)} · ${escapeHtml(formatINR(sub.amount))}${escapeHtml(CYCLES[sub.cycle]?.short || '')}</span>
                        <span class="alert-row-detail">${escapeHtml(t?.label || '')} · ${escapeHtml(paymentKey(sub))}</span>
                      </div>
                      <div class="alert-row-actions">
                        ${cancelUrl ? `<a class="btn btn-xs btn-secondary" href="${escapeHtml(cancelUrl)}" target="_blank" rel="noopener noreferrer">Cancel ${ICONS.external}</a>` : ''}
                        <button class="btn btn-xs btn-ghost" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}">Review</button>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>` : ''}
          ${metrics.priceHikes.length ? `
            <div class="alert-panel alert-panel-danger">
              <div class="alert-header">
                <span class="alert-title">Price increases detected</span>
                <button class="link-btn" type="button" data-action="filter-hikes" style="font-size:13px;">View all (${metrics.priceHikes.length})</button>
              </div>
              <div class="alert-list">
                ${metrics.priceHikes.slice(0, 3).map((sub) => {
                  const ch = getPriceChange(sub);
                  return `
                    <div class="alert-row">
                      <div class="alert-row-main">
                        <span class="alert-row-name">${escapeHtml(sub.name)}</span>
                        <span class="alert-row-detail tabular">${escapeHtml(formatINR(ch.previous))} → ${escapeHtml(formatINR(sub.amount))} (+${escapeHtml(formatINR(ch.delta))}, +${Math.round(ch.pct)}%)</span>
                      </div>
                      <div class="alert-row-actions">
                        <button class="btn btn-xs btn-secondary" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}">Inspect</button>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>` : ''}
        </div>`
      : '';

    // Category Spend Breakdown Bars + CSS Donut Ring Chart + Stacked Mix Bar
    const maxCat = metrics.categoryBreakdown[0]?.monthly || 1;
    const catTotal = metrics.monthlyWithTrials || 1;

    let donutGradient = '#e2e8f0 0% 100%';
    if (metrics.categoryBreakdown.length) {
      let acc = 0;
      const stops = metrics.categoryBreakdown.map((item) => {
        const col = getCategoryColor(item.name);
        const start = acc;
        acc += (item.monthly / catTotal) * 100;
        return `${col.bar} ${start.toFixed(2)}% ${Math.min(100, acc).toFixed(2)}%`;
      });
      donutGradient = stops.join(', ');
    }

    const mixStripHtml = metrics.categoryBreakdown.length
      ? `<div class="mix-strip-card">
          <div class="mix-strip-head">
            <span class="mix-strip-title">Monthly spend allocation by category</span>
            <span class="mix-strip-total tabular">Live total: <strong>${escapeHtml(formatINR(metrics.monthlyWithTrials))}/mo</strong></span>
          </div>
          <div class="mix-bar" role="img" aria-label="Proportional monthly spend across categories">
            ${metrics.categoryBreakdown.map((item) => {
              const pct = (item.monthly / catTotal) * 100;
              const col = getCategoryColor(item.name);
              return `<button type="button" class="mix-seg" style="width:${pct.toFixed(2)}%; background:${col.bar};" title="${escapeHtml(item.name)}: ${escapeHtml(formatINR(item.monthly))}/mo (${pct.toFixed(1)}%)" data-action="filter-category" data-category="${escapeHtml(item.name)}" aria-label="Filter ${escapeHtml(item.name)}"></button>`;
            }).join('')}
          </div>
          <div class="mix-legend">
            ${metrics.categoryBreakdown.map((item) => {
              const pct = (item.monthly / catTotal) * 100;
              const col = getCategoryColor(item.name);
              return `<button type="button" class="mix-legend-item" data-action="filter-category" data-category="${escapeHtml(item.name)}">
                <span class="color-dot" style="background:${col.bar};" aria-hidden="true"></span>
                <span>${escapeHtml(item.name)}</span>
                <strong class="tabular">${pct.toFixed(0)}%</strong>
              </button>`;
            }).join('')}
          </div>
        </div>`
      : '';

    const categoryBarsHtml = metrics.categoryBreakdown.length
      ? `<div class="donut-wrap">
           <div class="donut-ring" style="background: conic-gradient(${donutGradient});" role="img" aria-label="Category spend distribution donut chart">
             <div class="donut-hole">
               <span class="donut-total tabular">${escapeHtml(formatINR(metrics.monthlyWithTrials))}</span>
               <span class="donut-caption">per month</span>
             </div>
           </div>
         </div>
         <div class="breakdown-list">
          ${metrics.categoryBreakdown.map((item) => {
            const pct = (item.monthly / catTotal) * 100;
            const width = Math.max(4, (item.monthly / maxCat) * 100);
            const col = getCategoryColor(item.name);
            return `
              <button class="breakdown-item" type="button" data-action="filter-category" data-category="${escapeHtml(item.name)}">
                <div class="breakdown-top">
                  <div class="breakdown-name-wrap">
                    <span class="color-dot" style="background:${col.bar};" aria-hidden="true"></span>
                    <span class="breakdown-name">${escapeHtml(item.name)}</span>
                    <span class="breakdown-count tabular">(${item.count})</span>
                  </div>
                  <span class="breakdown-amount tabular">${escapeHtml(formatINR(item.monthly))}/mo</span>
                </div>
                <div class="breakdown-track"><div class="breakdown-fill" style="width:${width.toFixed(1)}%; background:${col.bar};"></div></div>
                <div class="breakdown-meta">
                  <span class="tabular">${pct.toFixed(1)}% of monthly spend</span>
                </div>
              </button>`;
          }).join('')}
        </div>`
      : `<p class="empty-copy">No active subscriptions to summarize.</p>`;

    // Payment Method Breakdown Panel (Enhancement #3)
    const maxPay = metrics.paymentBreakdown[0]?.monthly || 1;
    const paymentPanelHtml = metrics.paymentBreakdown.length
      ? `<div class="breakdown-list">
          ${metrics.paymentBreakdown.map((item) => {
            const width = Math.max(4, (item.monthly / maxPay) * 100);
            const pColor = PAYMENT_TYPE_COLORS[item.type] || PAYMENT_TYPE_COLORS.other;
            return `
              <button class="breakdown-item" type="button" data-action="filter-payment" data-payment="${escapeHtml(item.label)}">
                <div class="breakdown-top">
                  <div class="breakdown-name-wrap">
                    <span class="breakdown-name">${escapeHtml(item.label)}</span>
                    <span class="payment-type-tag type-${escapeHtml(item.type)}">${escapeHtml(PAYMENT_TYPES[item.type] || 'Other')}</span>
                  </div>
                  <span class="breakdown-amount tabular">${escapeHtml(formatINR(item.monthly))}/mo</span>
                </div>
                <div class="breakdown-track"><div class="breakdown-fill" style="width:${width.toFixed(1)}%; background:${pColor};"></div></div>
                <div class="breakdown-meta">
                  <span class="tabular">${item.count} active item${item.count === 1 ? '' : 's'}</span>
                  <span class="tabular ${item.due14 > 0 ? 'due-soon-inline' : ''}">${item.due14 > 0 ? `${escapeHtml(formatINR(item.due14))} due in 14d` : 'Nothing due in 14d'}</span>
                </div>
              </button>`;
          }).join('')}
        </div>`
      : `<p class="empty-copy">Assign cards or UPI AutoPay handles to track funding needs.</p>`;

    const upcomingTableHtml = metrics.upcoming14.length
      ? `<div class="table-scroll">
          <table class="ledger-table compact">
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Renewal</th>
                <th scope="col" class="th-right">Amount</th>
                <th scope="col" class="th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.upcoming14.slice(0, 7).map((s) => renderSubscriptionRow(s, { compact: true })).join('')}
            </tbody>
          </table>
        </div>`
      : `<div class="empty-state compact">
          <p class="empty-title">No charges due in the next 14 days</p>
          <p class="empty-copy">Your active accounts are clear for the next two weeks.</p>
          <div class="empty-actions">
            <button class="btn btn-sm btn-secondary" type="button" data-action="go-view" data-view="calendar">Open calendar</button>
          </div>
        </div>`;

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card tone-emerald">
          <div class="kpi-card-top">
            <span class="kpi-label">Monthly commitment</span>
            <span class="kpi-icon-badge emerald">${KPI_ICONS.wallet}</span>
          </div>
          <span class="kpi-value emerald tabular">${escapeHtml(formatINR(metrics.monthlyCommitted))}</span>
          <span class="kpi-meta tabular">${metrics.activeOnly.length} active${metrics.potentialTrialMonthly > 0 ? ` · +${escapeHtml(formatINR(metrics.potentialTrialMonthly))} in trials` : ''}</span>
        </div>
        <div class="kpi-card tone-blue">
          <div class="kpi-card-top">
            <span class="kpi-label">Annualized run rate</span>
            <span class="kpi-icon-badge blue">${KPI_ICONS.trend}</span>
          </div>
          <span class="kpi-value blue tabular">${escapeHtml(formatINR(metrics.annualRunRate))}</span>
          <span class="kpi-meta">Normalized across all cycles</span>
        </div>
        <button class="kpi-card tone-teal" type="button" data-action="go-view" data-view="upcoming">
          <div class="kpi-card-top">
            <span class="kpi-label">Due next 14 days</span>
            <span class="kpi-icon-badge teal">${KPI_ICONS.calendar}</span>
          </div>
          <span class="kpi-value teal tabular">${escapeHtml(formatINR(metrics.upcoming14Total))}</span>
          <span class="kpi-meta tabular">${metrics.upcoming14.length} charge${metrics.upcoming14.length === 1 ? '' : 's'} · ${escapeHtml(formatINR(metrics.upcoming3Total))} in ≤3d</span>
        </button>
        <button class="kpi-card ${metrics.urgentTrials.length ? 'tone-amber' : metrics.priceHikes.length ? 'tone-crimson' : 'tone-emerald'}" type="button" data-action="${metrics.urgentTrials.length ? 'filter-urgent-trials' : metrics.priceHikes.length ? 'filter-hikes' : 'go-view'}" data-view="subscriptions">
          <div class="kpi-card-top">
            <span class="kpi-label">Active safeguards</span>
            <span class="kpi-icon-badge ${metrics.urgentTrials.length ? 'amber' : metrics.priceHikes.length ? 'crimson' : 'emerald'}">${KPI_ICONS.shield}</span>
          </div>
          <span class="kpi-value tabular ${metrics.urgentTrials.length ? 'amber' : metrics.priceHikes.length ? 'crimson' : 'emerald'}">${alertCount}</span>
          <span class="kpi-meta">${metrics.urgentTrials.length} trial${metrics.urgentTrials.length === 1 ? '' : 's'} ≤72h · ${metrics.priceHikes.length} price hike${metrics.priceHikes.length === 1 ? '' : 's'}</span>
        </button>
      </div>

      ${mixStripHtml}

      ${alertsHtml}

      <div class="overview-grid">
        <div class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Upcoming charges (next 14 days)</h2>
              <p class="panel-subtitle">Click check to log payment and advance to the next billing cycle.</p>
            </div>
            <div class="panel-header-actions">
              <button class="btn btn-sm btn-ghost" type="button" data-action="go-view" data-view="calendar">Calendar</button>
              <button class="btn btn-sm btn-secondary" type="button" data-action="go-view" data-view="upcoming">View all</button>
            </div>
          </div>
          <div class="panel-body-flush">${upcomingTableHtml}</div>
        </div>

        <div class="overview-side-stack">
          <div class="panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">Payment methods</h2>
                <p class="panel-subtitle">Monthly spend &amp; 14-day funding required per account.</p>
              </div>
            </div>
            <div class="panel-body">${paymentPanelHtml}</div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <div>
                <h2 class="panel-title">Category breakdown</h2>
                <p class="panel-subtitle">Normalized monthly equivalent across live services.</p>
              </div>
            </div>
            <div class="panel-body">${categoryBarsHtml}</div>
          </div>
        </div>
      </div>`;
  }

  function renderSubscriptionsView() {
    const container = document.getElementById('view-subscriptions');
    const filtered = getFilteredSubscriptions();
    const filteredMonthly = filtered
      .filter(isLiveSubscription)
      .reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.cycle), 0);

    const paymentOptions = Array.from(new Set(state.subscriptions.map(paymentKey))).sort();

    // Preserve active input focus inside toolbar if re-rendering on search typing
    const activeEl = document.activeElement;
    const restoreSearchFocus = activeEl && activeEl.id === 'sub-table-search';
    const selStart = restoreSearchFocus ? activeEl.selectionStart : null;
    const selEnd = restoreSearchFocus ? activeEl.selectionEnd : null;

    container.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-search">
          ${ICONS.search}
          <input id="sub-table-search" type="search" class="input" placeholder="Filter by service, plan, account, or notes..." value="${escapeHtml(state.filters.search)}" aria-label="Filter subscriptions">
        </div>

        <select id="filter-category" class="input select toolbar-select" aria-label="Filter by category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${state.filters.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
        </select>

        <select id="filter-status" class="input select toolbar-select" aria-label="Filter by status">
          <option value="all" ${state.filters.status === 'all' ? 'selected' : ''}>All statuses</option>
          <option value="active" ${state.filters.status === 'active' ? 'selected' : ''}>Active</option>
          <option value="trial" ${state.filters.status === 'trial' ? 'selected' : ''}>Free Trial</option>
          <option value="trial-urgent" ${state.filters.status === 'trial-urgent' ? 'selected' : ''}>Trial ≤72h</option>
          <option value="hike" ${state.filters.status === 'hike' ? 'selected' : ''}>Price Hike</option>
          <option value="paused" ${state.filters.status === 'paused' ? 'selected' : ''}>Paused</option>
          <option value="cancelled" ${state.filters.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>

        <select id="filter-cycle" class="input select toolbar-select" aria-label="Filter by cycle">
          <option value="all" ${state.filters.cycle === 'all' ? 'selected' : ''}>All cycles</option>
          ${Object.entries(CYCLES).map(([k, v]) => `<option value="${k}" ${state.filters.cycle === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>`).join('')}
        </select>

        <select id="filter-payment" class="input select toolbar-select" aria-label="Filter by payment method">
          <option value="all">All accounts</option>
          ${paymentOptions.map((pm) => `<option value="${escapeHtml(pm)}" ${state.filters.paymentMethod === pm ? 'selected' : ''}>${escapeHtml(pm)}</option>`).join('')}
        </select>

        <select id="filter-sort" class="input select toolbar-select" aria-label="Sort subscriptions">
          <option value="renewal-asc" ${state.filters.sort === 'renewal-asc' ? 'selected' : ''}>Sort: Next renewal</option>
          <option value="monthly-desc" ${state.filters.sort === 'monthly-desc' ? 'selected' : ''}>Sort: Monthly (High–Low)</option>
          <option value="monthly-asc" ${state.filters.sort === 'monthly-asc' ? 'selected' : ''}>Sort: Monthly (Low–High)</option>
          <option value="amount-desc" ${state.filters.sort === 'amount-desc' ? 'selected' : ''}>Sort: Charge amount</option>
          <option value="hike-desc" ${state.filters.sort === 'hike-desc' ? 'selected' : ''}>Sort: Largest hike %</option>
          <option value="name-asc" ${state.filters.sort === 'name-asc' ? 'selected' : ''}>Sort: Name (A–Z)</option>
        </select>
      </div>

      <div class="toolbar-summary">
        <span class="tabular">Showing <strong>${filtered.length}</strong> of ${state.subscriptions.length} subscription${state.subscriptions.length === 1 ? '' : 's'} · Live monthly total: <strong>${escapeHtml(formatINR(filteredMonthly))}</strong></span>
        ${hasActiveFilters() ? `<button class="link-btn" type="button" data-action="clear-filters">Clear filters</button>` : ''}
      </div>

      <div class="ledger-table-wrap">
        ${filtered.length
          ? `<div class="table-scroll">
              <table class="ledger-table">
                <thead>
                  <tr>
                    <th scope="col">Service</th>
                    <th scope="col">Category</th>
                    <th scope="col">Cycle</th>
                    <th scope="col">Payment method</th>
                    <th scope="col">Next renewal</th>
                    <th scope="col" class="th-right">Amount</th>
                    <th scope="col" class="th-right">Monthly eq.</th>
                    <th scope="col">Status</th>
                    <th scope="col" class="th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((s) => renderSubscriptionRow(s, { showAdvance: true })).join('')}
                </tbody>
              </table>
            </div>`
          : `<div class="empty-state">
              <h2 class="empty-title">${state.subscriptions.length === 0 ? 'No subscriptions yet' : 'No matching subscriptions'}</h2>
              <p class="empty-copy">${state.subscriptions.length === 0 ? 'Start building your recurring ledger by adding a service or importing a backup.' : 'Try adjusting your search query or clearing active filters.'}</p>
              <div class="empty-actions">
                ${hasActiveFilters() ? `<button class="btn btn-secondary" type="button" data-action="clear-filters">Clear filters</button>` : ''}
                <button class="btn btn-primary" type="button" data-action="open-add">Add subscription</button>
              </div>
            </div>`
        }
      </div>`;

    if (restoreSearchFocus) {
      const nextInput = document.getElementById('sub-table-search');
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null && selEnd !== null) {
          nextInput.setSelectionRange(selStart, selEnd);
        }
      }
    }
  }

  function renderUpcomingView(metrics) {
    const container = document.getElementById('view-upcoming');

    // Group upcoming 14-day charges by urgency window
    const expiringTrials = metrics.urgentTrials;
    const due0to3 = metrics.upcoming14.filter((s) => {
      const d = daysFromToday(s.nextRenewalDate);
      return d !== null && d >= 0 && d <= 3;
    });
    const due4to7 = metrics.upcoming14.filter((s) => {
      const d = daysFromToday(s.nextRenewalDate);
      return d !== null && d >= 4 && d <= 7;
    });
    const due8to14 = metrics.upcoming14.filter((s) => {
      const d = daysFromToday(s.nextRenewalDate);
      return d !== null && d >= 8 && d <= 14;
    });

    // Account funding chips for next 14 days
    const accountsDue = metrics.paymentBreakdown.filter((p) => p.due14 > 0);
    const accountsBarHtml = accountsDue.length
      ? `<div class="upcoming-accounts-bar">
          ${accountsDue.map((p) => `
            <div class="account-chip">
              <span class="account-chip-label">${escapeHtml(p.label)}</span>
              <span class="account-chip-amount tabular">${escapeHtml(formatINR(p.due14))}</span>
            </div>`).join('')}
        </div>`
      : '';

    const renderGroup = (title, items, urgent = false) => {
      if (!items.length) return '';
      const subtotal = items.reduce((sum, s) => sum + s.amount, 0);
      return `
        <div class="panel upcoming-group">
          <div class="upcoming-group-head ${urgent ? 'urgent' : ''}">
            <span>${escapeHtml(title)} (${items.length})</span>
            <span class="tabular">${escapeHtml(formatINR(subtotal))}</span>
          </div>
          <div class="table-scroll">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">Category</th>
                  <th scope="col">Cycle</th>
                  <th scope="col">Payment method</th>
                  <th scope="col">Next renewal</th>
                  <th scope="col" class="th-right">Amount</th>
                  <th scope="col" class="th-right">Monthly eq.</th>
                  <th scope="col">Status</th>
                  <th scope="col" class="th-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((s) => renderSubscriptionRow(s, { showAdvance: true })).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    };

    const hasAny = expiringTrials.length || metrics.upcoming14.length;

    container.innerHTML = `
      <div class="kpi-grid kpi-grid-3">
        <div class="kpi-card tone-blue">
          <div class="kpi-card-top">
            <span class="kpi-label">Due next 14 days</span>
            <span class="kpi-icon-badge blue">${KPI_ICONS.calendar}</span>
          </div>
          <span class="kpi-value blue tabular">${escapeHtml(formatINR(metrics.upcoming14Total))}</span>
          <span class="kpi-meta tabular">${metrics.upcoming14.length} scheduled renewal${metrics.upcoming14.length === 1 ? '' : 's'}</span>
        </div>
        <div class="kpi-card ${metrics.upcoming3Total > 0 ? 'tone-amber' : 'tone-emerald'}">
          <div class="kpi-card-top">
            <span class="kpi-label">Due today – 3 days</span>
            <span class="kpi-icon-badge ${metrics.upcoming3Total > 0 ? 'amber' : 'emerald'}">${KPI_ICONS.clock}</span>
          </div>
          <span class="kpi-value tabular ${metrics.upcoming3Total > 0 ? 'amber' : 'emerald'}">${escapeHtml(formatINR(metrics.upcoming3Total))}</span>
          <span class="kpi-meta tabular">${due0to3.length} immediate charge${due0to3.length === 1 ? '' : 's'}</span>
        </div>
        <div class="kpi-card ${expiringTrials.length > 0 ? 'tone-crimson' : 'tone-teal'}">
          <div class="kpi-card-top">
            <span class="kpi-label">Trials expiring ≤72h</span>
            <span class="kpi-icon-badge ${expiringTrials.length > 0 ? 'crimson' : 'teal'}">${KPI_ICONS.shield}</span>
          </div>
          <span class="kpi-value tabular ${expiringTrials.length > 0 ? 'crimson' : 'teal'}">${expiringTrials.length}</span>
          <span class="kpi-meta">${expiringTrials.length ? 'Cancel before cutoff to avoid billing' : 'No imminent trial conversions'}</span>
        </div>
      </div>

      ${accountsBarHtml}

      ${hasAny
        ? `${renderGroup('Expiring Free Trials (Within 72 Hours)', expiringTrials, true)}
           ${renderGroup('Due Today & Next 3 Days', due0to3, false)}
           ${renderGroup('Due in 4–7 Days', due4to7, false)}
           ${renderGroup('Due in 8–14 Days', due8to14, false)}`
        : `<div class="panel">
            <div class="empty-state">
              <h2 class="empty-title">Clear horizon for the next 14 days</h2>
              <p class="empty-copy">No recurring payments or trial expirations fall inside the next two weeks.</p>
              <div class="empty-actions">
                <button class="btn btn-secondary" type="button" data-action="go-view" data-view="calendar">Inspect monthly calendar</button>
                <button class="btn btn-primary" type="button" data-action="open-add">Add subscription</button>
              </div>
            </div>
          </div>`
      }`;
  }

  function renderCalendarView() {
    const container = document.getElementById('view-calendar');
    const { year, month, selectedDate } = state.calendar;
    const eventsByDate = buildMonthEvents(year, month);

    const monthStart = new Date(year, month, 1);
    const monthLabel = monthStart.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Monday-first grid offset (Mon = 0, Sun = 6)
    const startOffset = (monthStart.getDay() + 6) % 7;
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const gridStart = new Date(year, month, 1 - startOffset);
    const todayIso = toISODate(startOfToday());

    // Totals for visible month only
    let monthRenewalsCount = 0;
    let monthRenewalsTotal = 0;
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = toISODate(new Date(year, month, d));
      const evts = eventsByDate.get(iso) || [];
      for (const e of evts) {
        if (e.kind === 'renewal') {
          monthRenewalsCount += 1;
          monthRenewalsTotal += e.amount;
        }
      }
    }

    const cellsHtml = [];
    for (let i = 0; i < totalCells; i += 1) {
      const cellDate = addDays(gridStart, i);
      const iso = toISODate(cellDate);
      const isOutside = cellDate.getMonth() !== month;
      const isToday = iso === todayIso;
      const isSelected = iso === selectedDate;
      const dayEvents = isOutside ? [] : eventsByDate.get(iso) || [];
      const dayTotal = dayEvents
        .filter((e) => e.kind === 'renewal')
        .reduce((sum, e) => sum + e.amount, 0);

      const visibleChips = dayEvents.slice(0, 2).map((evt) => {
        if (evt.kind === 'trial-end') {
          return `<span class="cal-chip ${evt.isUrgent ? 'trial' : 'trial-later'}" title="${escapeHtml(evt.sub.name)} trial ends">
            <span class="cal-chip-label">Trial: ${escapeHtml(evt.sub.name)}</span>
          </span>`;
        }
        const chipColor = getCategoryColor(evt.sub.category);
        return `<span class="cal-chip ${evt.isHike ? 'hike' : ''}" title="${escapeHtml(evt.sub.name)} — ${escapeHtml(formatINR(evt.amount))}">
          <span class="cal-chip-dot" style="background:${chipColor.bar};" aria-hidden="true"></span>
          <span class="cal-chip-label">${escapeHtml(evt.sub.name)}</span>
        </span>`;
      }).join('');

      const overflow = dayEvents.length > 2 ? `<span class="cal-more">+${dayEvents.length - 2} more</span>` : '';

      const hasUrgentTrial = dayEvents.some((e) => e.kind === 'trial-end' && e.isUrgent);

      cellsHtml.push(`
        <button
          type="button"
          class="cal-day ${isOutside ? 'outside' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${!isOutside && dayEvents.length ? 'has-events' : ''} ${!isOutside && hasUrgentTrial ? 'has-urgent-trial' : ''}"
          data-action="select-date"
          data-date="${iso}"
          aria-label="${escapeHtml(formatFullDate(iso))}${dayEvents.length ? `, ${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'}, ${formatINR(dayTotal)} due` : ', no renewals'}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <div class="cal-day-head">
            <span class="cal-num tabular">${cellDate.getDate()}</span>
            ${dayTotal > 0 ? `<span class="cal-day-total tabular">${escapeHtml(formatINR(dayTotal))}</span>` : ''}
          </div>
          <div class="cal-events">
            ${visibleChips}
            ${overflow}
          </div>
        </button>`);
    }

    // Selected Day Inspector Panel
    const selDateObj = parseISODate(selectedDate);
    const selInMonth = selDateObj && selDateObj.getMonth() === month && selDateObj.getFullYear() === year;
    const selEvents = selInMonth
      ? eventsByDate.get(selectedDate) || []
      : selDateObj
        ? buildMonthEvents(selDateObj.getFullYear(), selDateObj.getMonth()).get(selectedDate) || []
        : [];
    const selTotal = selEvents
      .filter((e) => e.kind === 'renewal')
      .reduce((sum, e) => sum + e.amount, 0);

    const inspectorBody = selEvents.length
      ? `<div class="inspector-list">
          ${selEvents.map((evt) => {
            const sub = evt.sub;
            const cancelUrl = safeHttpUrl(sub.cancelUrl);
            const ch = getPriceChange(sub);
            return `
              <div class="inspector-item">
                <div class="inspector-item-top">
                  <div>
                    <div class="inspector-item-name">${escapeHtml(sub.name)}</div>
                    <div class="service-meta">
                      ${evt.kind === 'trial-end'
                        ? `<span class="pill ${evt.isUrgent ? 'pill-warn' : 'pill-trial'}">Trial ends</span>`
                        : `<span>${escapeHtml(CYCLES[sub.cycle]?.label || sub.cycle)}${evt.projected ? ' · Projected' : ''}</span>`}
                      ${ch?.isHike ? `<span class="flag-tag tabular">+${Math.round(ch.pct)}% hike</span>` : ''}
                    </div>
                  </div>
                  <span class="inspector-item-amount tabular">${evt.kind === 'trial-end' ? '₹0 today' : escapeHtml(formatINR(evt.amount))}</span>
                </div>
                <div class="inspector-item-details">
                  <span>${escapeHtml(paymentKey(sub))}</span>
                  <span>${escapeHtml(sub.category)}</span>
                </div>
                ${sub.cancelNotes ? `<div class="inspector-item-note">${escapeHtml(sub.cancelNotes)}</div>` : ''}
                <div class="inspector-item-actions">
                  <button class="btn btn-xs btn-secondary" type="button" data-action="edit" data-id="${escapeHtml(sub.id)}">Edit</button>
                  ${cancelUrl ? `<a class="btn btn-xs btn-ghost" href="${escapeHtml(cancelUrl)}" target="_blank" rel="noopener noreferrer">Cancel link ${ICONS.external}</a>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>`
      : `<div class="empty-state compact">
          <p class="empty-title">No charges scheduled</p>
          <p class="empty-copy">Nothing renews or expires on this date.</p>
          <div class="empty-actions">
            <button class="btn btn-sm btn-secondary" type="button" data-action="open-add-date" data-date="${escapeHtml(selectedDate)}">Add on this date</button>
          </div>
        </div>`;

    container.innerHTML = `
      <div class="calendar-layout">
        <div class="calendar-panel">
          <div class="calendar-toolbar">
            <div class="calendar-nav">
              <button class="icon-btn" type="button" data-action="cal-prev" aria-label="Previous month">${ICONS.chevLeft}</button>
              <h2 class="calendar-month-title">${escapeHtml(monthLabel)}</h2>
              <button class="icon-btn" type="button" data-action="cal-next" aria-label="Next month">${ICONS.chevRight}</button>
              <button class="btn btn-sm btn-ghost" type="button" data-action="cal-today">Today</button>
            </div>
            <div class="calendar-summary-inline tabular">
              <span><strong>${monthRenewalsCount}</strong> charge${monthRenewalsCount === 1 ? '' : 's'}</span>
              <span>Month total: <strong>${escapeHtml(formatINR(monthRenewalsTotal))}</strong></span>
            </div>
          </div>

          <div class="calendar-weekdays" role="row">
            <div class="calendar-weekday">Mon</div>
            <div class="calendar-weekday">Tue</div>
            <div class="calendar-weekday">Wed</div>
            <div class="calendar-weekday">Thu</div>
            <div class="calendar-weekday">Fri</div>
            <div class="calendar-weekday">Sat</div>
            <div class="calendar-weekday">Sun</div>
          </div>

          <div class="calendar-grid" id="calendar-grid">
            ${cellsHtml.join('')}
          </div>

          <div class="calendar-legend">
            <span class="legend-item"><span class="legend-swatch"></span>Renewal charge</span>
            <span class="legend-item"><span class="legend-swatch trial"></span>Trial ending ≤72h</span>
            <span class="legend-item"><span class="legend-swatch hike"></span>Logged price hike</span>
            <span style="margin-left:auto; color:var(--text-muted);">Use arrow keys to step dates</span>
          </div>
        </div>

        <aside class="inspector-panel" aria-label="Selected day details">
          <div class="inspector-header">
            <div>
              <h3 class="inspector-date">${escapeHtml(formatFullDate(selectedDate))}</h3>
              <p class="inspector-meta tabular">${selEvents.length} item${selEvents.length === 1 ? '' : 's'} · ${escapeHtml(formatINR(selTotal))} due</p>
            </div>
            <button class="btn btn-xs btn-secondary" type="button" data-action="open-add-date" data-date="${escapeHtml(selectedDate)}">+ Add</button>
          </div>
          ${inspectorBody}
        </aside>
      </div>`;
  }

  function renderArchivedView(metrics) {
    const container = document.getElementById('view-archived');
    const list =
      state.archivedFilter === 'paused'
        ? metrics.paused
        : state.archivedFilter === 'cancelled'
          ? metrics.cancelled
          : [...metrics.paused, ...metrics.cancelled];

    list.sort((a, b) => a.name.localeCompare(b.name));

    container.innerHTML = `
      <div class="kpi-grid kpi-grid-3">
        <div class="kpi-card tone-slate">
          <div class="kpi-card-top">
            <span class="kpi-label">Paused services</span>
            <span class="kpi-icon-badge slate">${KPI_ICONS.pauseCircle}</span>
          </div>
          <span class="kpi-value tabular">${metrics.paused.length}</span>
          <span class="kpi-meta tabular">${escapeHtml(formatINR(metrics.pausedMonthly))}/mo currently on hold</span>
        </div>
        <div class="kpi-card tone-emerald">
          <div class="kpi-card-top">
            <span class="kpi-label">Cancelled services</span>
            <span class="kpi-icon-badge emerald">${KPI_ICONS.piggy}</span>
          </div>
          <span class="kpi-value emerald tabular">${metrics.cancelled.length}</span>
          <span class="kpi-meta tabular">${escapeHtml(formatINR(metrics.cancelledAnnual))}/yr saved</span>
        </div>
        <div class="kpi-card tone-blue">
          <div class="kpi-card-top">
            <span class="kpi-label">Total inactive</span>
            <span class="kpi-icon-badge blue">${KPI_ICONS.wallet}</span>
          </div>
          <span class="kpi-value blue tabular">${metrics.paused.length + metrics.cancelled.length}</span>
          <span class="kpi-meta">Excluded from monthly commitments</span>
        </div>
      </div>

      <div class="toolbar" style="justify-content: space-between;">
        <div class="segmented" role="tablist" aria-label="Filter inactive subscriptions">
          <button class="segmented-btn ${state.archivedFilter === 'all' ? 'active' : ''}" type="button" role="tab" aria-selected="${state.archivedFilter === 'all'}" data-action="archived-filter" data-filter="all">All (${metrics.paused.length + metrics.cancelled.length})</button>
          <button class="segmented-btn ${state.archivedFilter === 'paused' ? 'active' : ''}" type="button" role="tab" aria-selected="${state.archivedFilter === 'paused'}" data-action="archived-filter" data-filter="paused">Paused (${metrics.paused.length})</button>
          <button class="segmented-btn ${state.archivedFilter === 'cancelled' ? 'active' : ''}" type="button" role="tab" aria-selected="${state.archivedFilter === 'cancelled'}" data-action="archived-filter" data-filter="cancelled">Cancelled (${metrics.cancelled.length})</button>
        </div>
      </div>

      <div class="ledger-table-wrap">
        ${list.length
          ? `<div class="table-scroll">
              <table class="ledger-table">
                <thead>
                  <tr>
                    <th scope="col">Service</th>
                    <th scope="col">Category</th>
                    <th scope="col">Cycle</th>
                    <th scope="col">Payment method</th>
                    <th scope="col">Next renewal</th>
                    <th scope="col" class="th-right">Last amount</th>
                    <th scope="col" class="th-right">Monthly eq.</th>
                    <th scope="col">Status</th>
                    <th scope="col" class="th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map((s) => renderSubscriptionRow(s, { showAdvance: false })).join('')}
                </tbody>
              </table>
            </div>`
          : `<div class="empty-state">
              <h2 class="empty-title">No ${state.archivedFilter === 'all' ? 'paused or cancelled' : state.archivedFilter} subscriptions</h2>
              <p class="empty-copy">Pause or cancel any service from the ledger to preserve its history and cancellation notes here.</p>
              <div class="empty-actions">
                <button class="btn btn-secondary" type="button" data-action="go-view" data-view="subscriptions">Browse all subscriptions</button>
              </div>
            </div>`
        }
      </div>`;
  }

  function syncPaymentMethodDatalist() {
    const dl = document.getElementById('payment-method-list');
    if (!dl) return;
    const methods = Array.from(
      new Set(state.subscriptions.map((s) => s.paymentMethod).filter(Boolean))
    ).sort();
    dl.innerHTML = methods.map((m) => `<option value="${escapeHtml(m)}"></option>`).join('');
  }

  function populateCategorySelect() {
    const select = document.getElementById('sub-category');
    select.innerHTML = CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }

  /* ------------------------------------------------------------------------
     11. Modal, Popover, Focus Trap & Toast Controllers
     ------------------------------------------------------------------------ */

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function openModal(modalId) {
    closeDataMenu();
    const backdrop = document.getElementById(modalId);
    if (!backdrop) return;
    state.lastFocusedElement = document.activeElement;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    const focusables = getFocusable(backdrop);
    if (focusables.length) {
      setTimeout(() => focusables[0].focus(), 10);
    }
  }

  function closeModal(modalId) {
    const backdrop = document.getElementById(modalId);
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;

    const anyOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.hidden);
    if (!anyOpen) {
      document.body.style.overflow = '';
    }

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      if (!m.hidden) closeModal(m.id);
    });
  }

  function openSubModal(sub = null, presetDate = '') {
    clearFormErrors();
    const form = document.getElementById('sub-form');
    form.reset();

    const title = document.getElementById('sub-modal-title');
    const submitBtn = document.getElementById('sub-submit-btn');
    const deleteBtn = document.getElementById('modal-delete-btn');

    if (sub) {
      title.textContent = `Edit ${sub.name}`;
      submitBtn.textContent = 'Save changes';
      deleteBtn.hidden = false;
      deleteBtn.dataset.id = sub.id;

      document.getElementById('sub-id').value = sub.id;
      document.getElementById('sub-name').value = sub.name;
      document.getElementById('sub-plan').value = sub.plan || '';
      document.getElementById('sub-category').value = sub.category;
      document.getElementById('sub-amount').value = sub.amount;
      document.getElementById('sub-prev-amount').value = sub.previousAmount ?? '';
      document.getElementById('sub-cycle').value = sub.cycle;
      document.getElementById('sub-status').value = sub.status;
      document.getElementById('sub-next-renewal').value = sub.nextRenewalDate || '';
      document.getElementById('sub-trial-end').value = sub.trialEndDate || '';
      document.getElementById('sub-payment-method').value = sub.paymentMethod || '';
      document.getElementById('sub-payment-type').value = sub.paymentType || 'card';
      document.getElementById('sub-cancel-url').value = sub.cancelUrl || '';
      document.getElementById('sub-cancel-notes').value = sub.cancelNotes || '';
    } else {
      title.textContent = 'Add subscription';
      submitBtn.textContent = 'Save subscription';
      deleteBtn.hidden = true;
      deleteBtn.dataset.id = '';

      document.getElementById('sub-id').value = '';
      document.getElementById('sub-cycle').value = 'monthly';
      document.getElementById('sub-status').value = 'active';
      document.getElementById('sub-category').value = 'Software';
      document.getElementById('sub-payment-type').value = 'card';
      document.getElementById('sub-next-renewal').value = presetDate || toISODate(addDays(startOfToday(), 30));
    }

    updateModalLivePreviews();
    openModal('sub-modal');
  }

  function clearFormErrors() {
    document.querySelectorAll('#sub-form .field-error').forEach((el) => {
      el.textContent = '';
    });
    document.querySelectorAll('#sub-form .input.invalid').forEach((el) => {
      el.classList.remove('invalid');
    });
  }

  function setFieldError(fieldId, errorId, message) {
    const input = document.getElementById(fieldId);
    const err = document.getElementById(errorId);
    if (input) input.classList.add('invalid');
    if (err) err.textContent = message;
  }

  function updateModalLivePreviews() {
    const amount = Number(document.getElementById('sub-amount').value);
    const cycle = document.getElementById('sub-cycle').value;
    const prevRaw = document.getElementById('sub-prev-amount').value;
    const eqEl = document.getElementById('monthly-eq-preview');
    const hikeEl = document.getElementById('price-hike-preview');

    eqEl.textContent =
      Number.isFinite(amount) && amount > 0
        ? `Monthly equivalent: ${formatINR(monthlyEquivalent(amount, cycle))}`
        : 'Monthly equivalent: ₹0';

    hikeEl.className = 'field-hint';
    if (prevRaw !== '' && Number.isFinite(Number(prevRaw)) && Number(prevRaw) > 0 && Number.isFinite(amount) && amount > 0) {
      const diff = amount - Number(prevRaw);
      const pct = (diff / Number(prevRaw)) * 100;
      if (diff > 0.01) {
        hikeEl.textContent = `Price increase detected: +${formatINR(diff)} (+${Math.round(pct)}%)`;
        hikeEl.classList.add('hike');
      } else if (diff < -0.01) {
        hikeEl.textContent = `Price reduced by ${formatINR(Math.abs(diff))} (${Math.round(pct)}%)`;
        hikeEl.classList.add('drop');
      } else {
        hikeEl.textContent = 'No change from previous amount.';
      }
    } else {
      hikeEl.textContent = 'Log prior rate to flag increases.';
    }
  }

  function handleSubFormSubmit(e) {
    e.preventDefault();
    clearFormErrors();

    const id = document.getElementById('sub-id').value.trim();
    const name = document.getElementById('sub-name').value.trim();
    const plan = document.getElementById('sub-plan').value.trim();
    const category = document.getElementById('sub-category').value;
    const amountStr = document.getElementById('sub-amount').value.trim();
    const prevStr = document.getElementById('sub-prev-amount').value.trim();
    const cycle = document.getElementById('sub-cycle').value;
    const status = document.getElementById('sub-status').value;
    const nextRenewalDate = document.getElementById('sub-next-renewal').value.trim();
    const trialEndDate = document.getElementById('sub-trial-end').value.trim();
    const paymentMethod = document.getElementById('sub-payment-method').value.trim();
    const paymentType = document.getElementById('sub-payment-type').value;
    const cancelUrlRaw = document.getElementById('sub-cancel-url').value.trim();
    const cancelNotes = document.getElementById('sub-cancel-notes').value.trim();

    let valid = true;

    if (!name) {
      setFieldError('sub-name', 'err-name', 'Service name is required.');
      valid = false;
    }

    const amount = Number(amountStr);
    if (!amountStr || !Number.isFinite(amount) || amount <= 0) {
      setFieldError('sub-amount', 'err-amount', 'Enter a positive billing amount in INR.');
      valid = false;
    }

    let previousAmount = null;
    if (prevStr !== '') {
      const prev = Number(prevStr);
      if (!Number.isFinite(prev) || prev < 0) {
        setFieldError('sub-prev-amount', 'err-previousAmount', 'Previous amount must be 0 or greater.');
        valid = false;
      } else if (prev > 0) {
        previousAmount = Math.round(prev * 100) / 100;
      }
    }

    if (isLiveSubscription({ status }) && !nextRenewalDate) {
      setFieldError('sub-next-renewal', 'err-nextRenewalDate', 'Set a renewal date for active or trial items.');
      valid = false;
    } else if (nextRenewalDate && !parseISODate(nextRenewalDate)) {
      setFieldError('sub-next-renewal', 'err-nextRenewalDate', 'Invalid date format.');
      valid = false;
    }

    if (trialEndDate && !parseISODate(trialEndDate)) {
      setFieldError('sub-trial-end', 'err-trialEndDate', 'Invalid trial end date.');
      valid = false;
    }

    let cancelUrl = '';
    if (cancelUrlRaw) {
      const safe = safeHttpUrl(cancelUrlRaw);
      if (!safe) {
        setFieldError('sub-cancel-url', 'err-cancelUrl', 'Enter a valid http:// or https:// link.');
        valid = false;
      } else {
        cancelUrl = safe;
      }
    }

    if (!valid) return;

    const nowIso = new Date().toISOString();
    if (id) {
      const idx = state.subscriptions.findIndex((s) => s.id === id);
      if (idx >= 0) {
        state.subscriptions[idx] = {
          ...state.subscriptions[idx],
          name,
          plan,
          category,
          amount: Math.round(amount * 100) / 100,
          previousAmount,
          cycle,
          status,
          nextRenewalDate,
          trialEndDate,
          paymentMethod,
          paymentType,
          cancelUrl,
          cancelNotes,
          updatedAt: nowIso,
        };
      }
      showToast(`Updated ${name}.`);
    } else {
      state.subscriptions.unshift({
        id: generateId(),
        name,
        plan,
        category,
        amount: Math.round(amount * 100) / 100,
        previousAmount,
        cycle,
        status,
        nextRenewalDate,
        trialEndDate,
        paymentMethod,
        paymentType,
        cancelUrl,
        cancelNotes,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      showToast(`Added ${name} to your ledger.`);
    }

    saveSubscriptions();
    closeModal('sub-modal');
    renderAll();
  }

  function openConfirmDialog({ title, message, confirmText = 'Confirm', onConfirm }) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    document.getElementById('confirm-ok-btn').textContent = confirmText;
    state.confirmCallback = onConfirm;
    openModal('confirm-modal');
  }

  function openImportModal() {
    state.importPreview = null;
    document.getElementById('import-raw-json').value = '';
    document.getElementById('import-file-input').value = '';
    document.getElementById('import-file-name').textContent =
      'Accepts Cadence backup envelopes or raw arrays of subscription objects.';
    const box = document.getElementById('import-validation-box');
    box.hidden = true;
    box.className = 'validation-box';
    box.innerHTML = '';
    document.querySelector('input[name="import-mode"][value="skip"]').checked = true;
    document.getElementById('import-replace-confirm').checked = false;
    document.getElementById('import-replace-confirm-wrap').hidden = true;
    document.getElementById('import-apply-btn').disabled = true;
    openModal('import-modal');
  }

  function runImportValidation() {
    const rawText = document.getElementById('import-raw-json').value;
    const result = validateImportJson(rawText);
    state.importPreview = result;

    const box = document.getElementById('import-validation-box');
    box.hidden = false;

    if (!result.ok) {
      box.className = 'validation-box error';
      box.innerHTML = `
        <div class="validation-summary">Validation failed</div>
        <ul class="validation-list">${result.errors.slice(0, 8).map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`;
      document.getElementById('import-apply-btn').disabled = true;
      return;
    }

    const hasIssues = result.errors.length > 0 || result.warnings.length > 0;
    box.className = `validation-box ${hasIssues ? 'warn' : 'valid'}`;

    const issues = [...result.errors, ...result.warnings];
    box.innerHTML = `
      <div class="validation-summary tabular">
        Validated ${result.validRecords.length} record${result.validRecords.length === 1 ? '' : 's'}: ${result.newCount} new · ${result.dupCount} duplicate${result.dupCount === 1 ? '' : 's'}${result.errors.length ? ` · ${result.errors.length} rejected` : ''}
      </div>
      ${issues.length ? `<ul class="validation-list">${issues.slice(0, 8).map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>` : '<p>All records passed schema, amount, date, and URL checks.</p>'}`;

    syncImportApplyButtonState();
  }

  function syncImportApplyButtonState() {
    const mode = document.querySelector('input[name="import-mode"]:checked')?.value || 'skip';
    const confirmWrap = document.getElementById('import-replace-confirm-wrap');
    const confirmBox = document.getElementById('import-replace-confirm');
    const confirmLabel = document.getElementById('import-replace-confirm-label');

    confirmWrap.hidden = mode !== 'replace';
    confirmLabel.textContent = `I confirm replacing all ${state.subscriptions.length} existing record${state.subscriptions.length === 1 ? '' : 's'}.`;

    const applyBtn = document.getElementById('import-apply-btn');
    const validOk = Boolean(state.importPreview?.ok);
    applyBtn.disabled = !validOk || (mode === 'replace' && !confirmBox.checked);
  }

  function toggleDataMenu() {
    const menu = document.getElementById('data-menu');
    const btn = document.getElementById('data-menu-btn');
    const open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeDataMenu() {
    const menu = document.getElementById('data-menu');
    const btn = document.getElementById('data-menu-btn');
    if (!menu.hidden) {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-backdrop').hidden = false;
    document.getElementById('menu-toggle-btn').setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').hidden = true;
    document.getElementById('menu-toggle-btn').setAttribute('aria-expanded', 'false');
  }

  function showToast(message, isError = false, action = null) {
    const region = document.getElementById('toast-region');
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'error' : ''}`;

    const text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(text);

    if (action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        action.onClick();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    region.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, action ? 6000 : 3400);
  }

  /* ------------------------------------------------------------------------
     12. CRUD Actions
     ------------------------------------------------------------------------ */

  function switchView(view) {
    if (!VIEW_META[view]) return;
    state.activeView = view;
    closeSidebar();
    closeDataMenu();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function deleteSubscription(id) {
    const idx = state.subscriptions.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const removed = state.subscriptions[idx];
    state.subscriptions.splice(idx, 1);
    saveSubscriptions();
    renderAll();

    showToast(`Deleted ${removed.name}.`, false, {
      label: 'Undo',
      onClick: () => {
        state.subscriptions.splice(Math.min(idx, state.subscriptions.length), 0, removed);
        saveSubscriptions();
        renderAll();
        showToast(`Restored ${removed.name}.`);
      },
    });
  }

  function pauseSubscription(id) {
    const sub = state.subscriptions.find((s) => s.id === id);
    if (!sub) return;
    sub.status = 'paused';
    sub.updatedAt = new Date().toISOString();
    saveSubscriptions();
    renderAll();
    showToast(`Paused ${sub.name}.`);
  }

  function resumeSubscription(id) {
    const sub = state.subscriptions.find((s) => s.id === id);
    if (!sub) return;
    sub.status = 'active';
    if (!sub.nextRenewalDate || (daysFromToday(sub.nextRenewalDate) ?? 0) < 0) {
      sub.nextRenewalDate = toISODate(addDays(startOfToday(), 30));
    }
    sub.updatedAt = new Date().toISOString();
    saveSubscriptions();
    renderAll();
    showToast(`Resumed ${sub.name}.`);
  }

  function advanceRenewal(id) {
    const sub = state.subscriptions.find((s) => s.id === id);
    if (!sub) return;
    const nextDate = advanceByCycle(sub.nextRenewalDate, sub.cycle);
    sub.nextRenewalDate = nextDate;
    if (sub.status === 'trial') {
      sub.status = 'active';
      sub.trialEndDate = '';
    }
    sub.updatedAt = new Date().toISOString();
    saveSubscriptions();
    renderAll();
    showToast(`${sub.name} logged — next renewal ${formatDisplayDate(nextDate)}.`);
  }

  /* ------------------------------------------------------------------------
     13. Event Delegation & Global Keyboard Shortcuts
     ------------------------------------------------------------------------ */

  function handleActionClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const action = target.dataset.action;
    const id = target.dataset.id;

    switch (action) {
      case 'open-add':
        openSubModal(null);
        break;
      case 'open-add-date':
        openSubModal(null, target.dataset.date || '');
        break;
      case 'open-import':
        openImportModal();
        break;
      case 'load-demo':
        confirmLoadDemo();
        break;
      case 'go-view':
        switchView(target.dataset.view);
        break;
      case 'edit': {
        const sub = state.subscriptions.find((s) => s.id === id);
        if (sub) openSubModal(sub);
        break;
      }
      case 'pause':
        pauseSubscription(id);
        break;
      case 'resume':
        resumeSubscription(id);
        break;
      case 'advance':
        advanceRenewal(id);
        break;
      case 'delete':
        deleteSubscription(id);
        break;
      case 'clear-filters':
        resetFilters();
        renderSubscriptionsView();
        break;
      case 'filter-category':
        resetFilters();
        state.filters.category = target.dataset.category || 'all';
        switchView('subscriptions');
        break;
      case 'filter-payment':
        resetFilters();
        state.filters.paymentMethod = target.dataset.payment || 'all';
        switchView('subscriptions');
        break;
      case 'filter-hikes':
        resetFilters();
        state.filters.status = 'hike';
        state.filters.sort = 'hike-desc';
        switchView('subscriptions');
        break;
      case 'filter-urgent-trials':
        resetFilters();
        state.filters.status = 'trial-urgent';
        switchView('subscriptions');
        break;
      case 'archived-filter':
        state.archivedFilter = target.dataset.filter || 'all';
        renderArchivedView(computeMetrics());
        break;
      case 'cal-prev': {
        const d = new Date(state.calendar.year, state.calendar.month - 1, 1);
        state.calendar.year = d.getFullYear();
        state.calendar.month = d.getMonth();
        state.calendar.selectedDate = toISODate(d);
        renderCalendarView();
        break;
      }
      case 'cal-next': {
        const d = new Date(state.calendar.year, state.calendar.month + 1, 1);
        state.calendar.year = d.getFullYear();
        state.calendar.month = d.getMonth();
        state.calendar.selectedDate = toISODate(d);
        renderCalendarView();
        break;
      }
      case 'cal-today': {
        const t = startOfToday();
        state.calendar.year = t.getFullYear();
        state.calendar.month = t.getMonth();
        state.calendar.selectedDate = toISODate(t);
        renderCalendarView();
        break;
      }
      case 'select-date': {
        const iso = target.dataset.date;
        const d = parseISODate(iso);
        if (d) {
          state.calendar.selectedDate = iso;
          if (d.getMonth() !== state.calendar.month || d.getFullYear() !== state.calendar.year) {
            state.calendar.year = d.getFullYear();
            state.calendar.month = d.getMonth();
          }
          renderCalendarView();
          const newBtn = document.querySelector(`.cal-day[data-date="${iso}"]`);
          if (newBtn) newBtn.focus();
        }
        break;
      }
      default:
        break;
    }
  }

  function confirmLoadDemo() {
    if (state.subscriptions.length === 0) {
      state.subscriptions = buildSeedData();
      saveSubscriptions();
      renderAll();
      showToast('Loaded sample subscription ledger.');
      return;
    }
    openConfirmDialog({
      title: 'Load sample ledger?',
      message: `This will replace your current ${state.subscriptions.length} record(s) with Cadence's realistic sample dataset. Export a JSON backup first if you want to keep your data.`,
      confirmText: 'Load samples',
      onConfirm: () => {
        state.subscriptions = buildSeedData();
        saveSubscriptions();
        renderAll();
        showToast('Loaded sample subscription ledger.');
      },
    });
  }

  function confirmClearAll() {
    if (state.subscriptions.length === 0) {
      showToast('Your ledger is already empty.');
      return;
    }
    openConfirmDialog({
      title: 'Clear all subscription data?',
      message: `This permanently deletes all ${state.subscriptions.length} subscription(s) from this browser's localStorage. Export a JSON backup first if needed.`,
      confirmText: 'Clear all',
      onConfirm: () => {
        state.subscriptions = [];
        saveSubscriptions();
        renderAll();
        showToast('All subscription data cleared.');
      },
    });
  }

  function handleGlobalKeydown(e) {
    // Modal focus trap + Escape close
    const openModalEl = Array.from(document.querySelectorAll('.modal-backdrop')).find((m) => !m.hidden);
    if (openModalEl) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(openModalEl.id);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable(openModalEl);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    // Close popover / mobile sidebar on Escape
    if (e.key === 'Escape') {
      closeDataMenu();
      closeSidebar();
      if (
        document.activeElement &&
        (document.activeElement.id === 'global-search' || document.activeElement.id === 'sub-table-search')
      ) {
        document.activeElement.blur();
      }
      return;
    }

    // Arrow navigation inside Calendar Grid
    if (
      state.activeView === 'calendar' &&
      document.activeElement &&
      document.activeElement.classList.contains('cal-day')
    ) {
      const deltas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (Object.prototype.hasOwnProperty.call(deltas, e.key)) {
        e.preventDefault();
        const curr = parseISODate(document.activeElement.dataset.date);
        if (!curr) return;
        const next = addDays(curr, deltas[e.key]);
        const nextIso = toISODate(next);
        state.calendar.selectedDate = nextIso;
        state.calendar.year = next.getFullYear();
        state.calendar.month = next.getMonth();
        renderCalendarView();
        const nextBtn = document.querySelector(`.cal-day[data-date="${nextIso}"]`);
        if (nextBtn) nextBtn.focus();
        return;
      }
    }

    // Skip single-key shortcuts when typing inside inputs/textareas/selects
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable;
    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      if (state.activeView !== 'subscriptions') {
        switchView('subscriptions');
      }
      const targetSearch =
        document.getElementById('sub-table-search') || document.getElementById('global-search');
      if (targetSearch) {
        targetSearch.focus();
        targetSearch.select();
      }
    } else if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      openSubModal(null);
    }
  }

  function handleImportFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      showToast('Please select a valid .json file.', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('import-file-name').textContent = `Loaded file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
      document.getElementById('import-raw-json').value = String(reader.result || '');
      runImportValidation();
    };
    reader.onerror = () => {
      showToast('Failed to read the selected file.', true);
    };
    reader.readAsText(file);
  }

  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Mobile drawer
    document.getElementById('menu-toggle-btn').addEventListener('click', openSidebar);
    document.getElementById('sidebar-close-btn').addEventListener('click', closeSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);

    // Topbar actions
    document.getElementById('add-sub-btn').addEventListener('click', () => openSubModal(null));
    document.getElementById('data-menu-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDataMenu();
    });
    document.getElementById('export-csv-btn').addEventListener('click', () => {
      closeDataMenu();
      exportCSV();
    });
    document.getElementById('export-json-btn').addEventListener('click', () => {
      closeDataMenu();
      exportJSON();
    });
    document.getElementById('import-json-btn').addEventListener('click', () => {
      closeDataMenu();
      openImportModal();
    });
    document.getElementById('load-demo-btn').addEventListener('click', () => {
      closeDataMenu();
      confirmLoadDemo();
    });
    document.getElementById('clear-all-btn').addEventListener('click', () => {
      closeDataMenu();
      confirmClearAll();
    });

    // Close popover when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.popover-anchor')) closeDataMenu();
    });

    // Global topbar search syncs with All Subscriptions filter
    document.getElementById('global-search').addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      if (state.activeView !== 'subscriptions') {
        switchView('subscriptions');
      } else {
        renderSubscriptionsView();
      }
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Subscription Add/Edit Form
    document.getElementById('sub-form').addEventListener('submit', handleSubFormSubmit);
    ['sub-amount', 'sub-cycle', 'sub-prev-amount'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateModalLivePreviews);
      document.getElementById(id).addEventListener('change', updateModalLivePreviews);
    });
    document.getElementById('modal-delete-btn').addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      if (!id) return;
      closeModal('sub-modal');
      deleteSubscription(id);
    });

    // Confirmation dialog
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      const cb = state.confirmCallback;
      state.confirmCallback = null;
      closeModal('confirm-modal');
      if (typeof cb === 'function') cb();
    });

    // Import JSON modal controls
    const dropzone = document.getElementById('import-dropzone');
    const fileInput = document.getElementById('import-file-input');
    document.getElementById('import-browse-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleImportFile(e.target.files?.[0]));
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      handleImportFile(file);
    });
    document.getElementById('import-validate-btn').addEventListener('click', runImportValidation);
    document.getElementById('import-raw-json').addEventListener('input', () => {
      state.importPreview = null;
      document.getElementById('import-apply-btn').disabled = true;
    });
    document.querySelectorAll('input[name="import-mode"]').forEach((radio) => {
      radio.addEventListener('change', syncImportApplyButtonState);
    });
    document.getElementById('import-replace-confirm').addEventListener('change', syncImportApplyButtonState);
    document.getElementById('import-apply-btn').addEventListener('click', () => {
      if (!state.importPreview?.ok) {
        runImportValidation();
        return;
      }
      const mode = document.querySelector('input[name="import-mode"]:checked')?.value || 'skip';
      const preview = state.importPreview;
      closeModal('import-modal');
      applyImport(preview, mode);
    });

    // Event delegation inside main content area
    const main = document.getElementById('main-content');
    main.addEventListener('click', handleActionClick);
    main.addEventListener('input', (e) => {
      if (e.target.id === 'sub-table-search') {
        state.filters.search = e.target.value;
        document.getElementById('global-search').value = e.target.value;
        renderSubscriptionsView();
      }
    });
    main.addEventListener('change', (e) => {
      if (e.target.id === 'filter-category') {
        state.filters.category = e.target.value;
        renderSubscriptionsView();
      } else if (e.target.id === 'filter-status') {
        state.filters.status = e.target.value;
        renderSubscriptionsView();
      } else if (e.target.id === 'filter-cycle') {
        state.filters.cycle = e.target.value;
        renderSubscriptionsView();
      } else if (e.target.id === 'filter-payment') {
        state.filters.paymentMethod = e.target.value;
        renderSubscriptionsView();
      } else if (e.target.id === 'filter-sort') {
        state.filters.sort = e.target.value;
        renderSubscriptionsView();
      }
    });

    // Global keyboard shortcuts & accessibility
    document.addEventListener('keydown', handleGlobalKeydown);
  }

  /* ------------------------------------------------------------------------
     14. Initialize
     ------------------------------------------------------------------------ */

  function init() {
    populateCategorySelect();
    loadSubscriptions();
    bindEvents();
    renderAll();
  }

  init();
})();
