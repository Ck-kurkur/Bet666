const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Path database di volume persisten Railway
// Jika dijalankan lokal, fallback ke folder proyek
const DATA_DIR = fs.existsSync('/app') ? '/app/data' : path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'db.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('trust proxy', 1);
app.use(session({
  secret: process.env.SESSION_SECRET || 'bet666-default-secret-change-me-' + Date.now(),
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));

/* ==========================================
   DATABASE (JSON File di Volume Persisten)
========================================== */
function loadDB() {
  if (!fs.existsSync(DB_FILE)) return seedDB();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    console.error('DB read error, reseeding:', e.message);
    return seedDB();
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function persist() {
  saveDB(DB);
}

function seedDB() {
  const playerHash = bcrypt.hashSync('123456', 8);
  const adminHash = bcrypt.hashSync('admin123', 8);
  const db = {
    admin: { username: 'admin', password: adminHash },
    games: [
      { id: 'g1', name: 'Mahjong Wins 3',     provider: 'PG Soft',        category: 'Slot', rtp: 97.2, winRate: 32, volatility: 'medium', maxWinMultiplier: 5000,  status: 'active', icon: '🀄', minBet: 1000, maxBet: 100000, plays: 0 },
      { id: 'g2', name: 'Gates of Olympus',   provider: 'Pragmatic Play', category: 'Slot', rtp: 96.5, winRate: 28, volatility: 'high',   maxWinMultiplier: 5000,  status: 'active', icon: '⚡', minBet: 1000, maxBet: 200000, plays: 0 },
      { id: 'g3', name: 'Starlight Princess', provider: 'Pragmatic Play', category: 'Slot', rtp: 96.1, winRate: 26, volatility: 'high',   maxWinMultiplier: 5000,  status: 'active', icon: '✨', minBet: 800,  maxBet: 150000, plays: 0 },
      { id: 'g4', name: 'Sweet Bonanza',      provider: 'Pragmatic Play', category: 'Slot', rtp: 96.4, winRate: 25, volatility: 'medium', maxWinMultiplier: 21100, status: 'active', icon: '🍬', minBet: 1000, maxBet: 200000, plays: 0 },
      { id: 'g5', name: 'Wild Bandito',       provider: 'PG Soft',        category: 'Slot', rtp: 96.8, winRate: 30, volatility: 'low',    maxWinMultiplier: 3000,  status: 'active', icon: '🎸', minBet: 500,  maxBet: 100000, plays: 0 },
      { id: 'g6', name: 'Fortune Tiger',      provider: 'PG Soft',        category: 'Slot', rtp: 96.8, winRate: 35, volatility: 'medium', maxWinMultiplier: 2500,  status: 'active', icon: '🐯', minBet: 1000, maxBet: 100000, plays: 0 }
    ],
    members: [
      { id: 'm1', username: 'player01',  password: playerHash, balance: 250000,  totalDeposit: 5000000,  status: 'active',    joined: '2026-01-15', winrateOverride: null, rtpOverride: null, spins: 0, totalWagered: 0, totalWon: 0, totalWins: 0 },
      { id: 'm2', username: 'lucky88',   password: playerHash, balance: 1200000, totalDeposit: 12500000, status: 'active',    joined: '2026-02-03', winrateOverride: null, rtpOverride: null, spins: 0, totalWagered: 0, totalWon: 0, totalWins: 0 },
      { id: 'm3', username: 'maxwin99',  password: playerHash, balance: 75000,   totalDeposit: 3000000,  status: 'active',    joined: '2026-03-22', winrateOverride: null, rtpOverride: null, spins: 0, totalWagered: 0, totalWon: 0, totalWins: 0 },
      { id: 'm4', username: 'slotking',  password: playerHash, balance: 45000,   totalDeposit: 800000,   status: 'suspended', joined: '2026-04-10', winrateOverride: null, rtpOverride: null, spins: 0, totalWagered: 0, totalWon: 0, totalWins: 0 },
      { id: 'm5', username: 'juragan77', password: playerHash, balance: 3400000, totalDeposit: 20000000, status: 'active',    joined: '2025-12-01', winrateOverride: null, rtpOverride: null, spins: 0, totalWagered: 0, totalWon: 0, totalWins: 0 }
    ],
    deposits: [
      { id: 'd1', ref: 'DEP-SEED-001', memberId: 'm1', username: 'player01', amount: 100000, method: 'BCA', status: 'pending', date: '2026-11-29 10:23' }
    ],
    withdrawals: [],
    methods: [
      { id: 'p1', name: 'BCA',     type: 'Bank',     number: '1234567890',   owner: 'PT BET666',       status: 'active' },
      { id: 'p2', name: 'Mandiri', type: 'Bank',     number: '9876543210',   owner: 'PT BET666',       status: 'active' },
      { id: 'p3', name: 'OVO',     type: 'E-Wallet', number: '081234567890', owner: 'BET666 Official', status: 'active' },
      { id: 'p4', name: 'DANA',    type: 'E-Wallet', number: '081234567891', owner: 'BET666 Official', status: 'active' },
      { id: 'p5', name: 'QRIS',    type: 'QRIS',     number: 'QR-BET666',    owner: 'BET666 Official', status: 'active' }
    ],
    settings: { siteName: 'BET666', minDeposit: 10000, minWithdraw: 50000 },
    gameLogs: []
  };
  saveDB(db);
  return db;
}

let DB = loadDB();

/* ==========================================
   GAME ENGINE — Algoritma RTP & Winrate
========================================== */
const VOLATILITY_PROFILES = {
  low: {
    tiers: [
      { w: 0.85,  min: 0.3, max: 2.3 },
      { w: 0.13,  min: 2,   max: 10 },
      { w: 0.018, min: 10,  max: 40 },
      { w: 0.002, min: 40,  max: Infinity }
    ]
  },
  medium: {
    tiers: [
      { w: 0.75,  min: 0.3, max: 2.3 },
      { w: 0.18,  min: 2,   max: 10 },
      { w: 0.06,  min: 10,  max: 50 },
      { w: 0.009, min: 50,  max: 200 },
      { w: 0.001, min: 200, max: Infinity }
    ]
  },
  high: {
    tiers: [
      { w: 0.60, min: 0.3, max: 3 },
      { w: 0.25, min: 3,   max: 15 },
      { w: 0.10, min: 15,  max: 60 },
      { w: 0.04, min: 60,  max: 250 },
      { w: 0.01, min: 250, max: Infinity }
    ]
  }
};

function computeTierMean(t, maxWin) {
  const effMax = Math.min(t.max === Infinity ? maxWin : t.max, maxWin);
  return (t.min + effMax) / 2;
}

function computeBaseMean(tiers, maxWin) {
  return tiers.reduce((s, t) => s + t.w * computeTierMean(t, maxWin), 0);
}

function pickFromTiers(tiers, maxWin) {
  const r = Math.random();
  let cum = 0;
  for (const t of tiers) {
    cum += t.w;
    if (r < cum) {
      const effMax = Math.min(t.max === Infinity ? maxWin : t.max, maxWin);
      return t.min + Math.random() * (effMax - t.min);
    }
  }
  return 0;
}

function spinForPlayer(game, player, bet) {
  const winRate = player.winrateOverride != null ? player.winrateOverride : game.winRate;
  const rtp = player.rtpOverride != null ? player.rtpOverride : game.rtp;

  if (Math.random() * 100 >= winRate) {
    return { win: false, multiplier: 0, payout: 0, jackpot: false };
  }

  const prof = VOLATILITY_PROFILES[game.volatility] || VOLATILITY_PROFILES.medium;
  const maxWin = game.maxWinMultiplier || 5000;
  const baseMean = computeBaseMean(prof.tiers, maxWin);
  const targetMean = winRate > 0 ? rtp / winRate : 1;
  const scale = targetMean / baseMean;
  const mult = Math.min(pickFromTiers(prof.tiers, maxWin) * scale, maxWin);

  return { win: true, multiplier: mult, payout: bet * mult, jackpot: mult >= maxWin * 0.5 };
}

/* ==========================================
   MIDDLEWARE
========================================== */
const requireAuth = (req, res, next) =>
  req.session.userId ? next() : res.status(401).json({ error: 'Silakan login' });

const requireAdmin = (req, res, next) =>
  req.session.isAdmin ? next() : res.status(401).json({ error: 'Admin required' });

function sanitizePlayer(m) {
  const { password, ...safe } = m;
  return safe;
}

/* ==========================================
   AUTH ROUTES
========================================== */
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const m = DB.members.find(x => x.username === username);
  if (!m || !bcrypt.compareSync(password, m.password)) {
    return res.status(401).json({ error: 'Username atau password salah' });
  }
  if (m.status === 'suspended') {
    return res.status(403).json({ error: 'Akun ditangguhkan' });
  }
  req.session.userId = m.id;
  req.session.isAdmin = false;
  res.json({ ok: true, player: sanitizePlayer(m) });
});

app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || typeof username !== 'string' || username.length < 3) {
    return res.status(400).json({ error: 'Username minimal 3 karakter' });
  }
  if (username.length > 20) {
    return res.status(400).json({ error: 'Username maksimal 20 karakter' });
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).json({ error: 'Username hanya boleh huruf, angka, dan underscore' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password minimal 6 karakter' });
  }

  if (DB.members.find(m => m.username.toLowerCase() === username.toLowerCase())) {
    return res.status(409).json({ error: 'Username sudah terdaftar' });
  }
  if (username.toLowerCase() === 'admin') {
    return res.status(409).json({ error: 'Username tidak tersedia' });
  }

  const hash = bcrypt.hashSync(password, 8);
  const newMember = {
    id: 'm' + Date.now(),
    username: username,
    password: hash,
    balance: 0,
    totalDeposit: 0,
    status: 'active',
    joined: new Date().toISOString().slice(0, 10),
    winrateOverride: null,
    rtpOverride: null,
    spins: 0,
    totalWagered: 0,
    totalWon: 0,
    totalWins: 0
  };

  DB.members.push(newMember);
  persist();
  res.status(201).json({ ok: true, message: 'Registrasi berhasil. Silakan login.' });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== DB.admin.username || !bcrypt.compareSync(password, DB.admin.password)) {
    return res.status(401).json({ error: 'Kredensial salah' });
  }
  req.session.isAdmin = true;
  req.session.userId = null;
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

/* ==========================================
   PUBLIC ROUTES
========================================== */
app.get('/api/games', (req, res) => {
  res.json(DB.games.filter(g => g.status === 'active').map(g => ({
    id: g.id, name: g.name, provider: g.provider, icon: g.icon,
    rtp: g.rtp, minBet: g.minBet, maxBet: g.maxBet, category: g.category
  })));
});

app.get('/api/methods', (req, res) => {
  res.json(DB.methods.filter(m => m.status === 'active'));
});

/* ==========================================
   PLAYER ROUTES
========================================== */
app.get('/api/player/me', requireAuth, (req, res) => {
  const m = DB.members.find(x => x.id === req.session.userId);
  if (!m) return res.status(404).json({ error: 'Not found' });
  res.json(sanitizePlayer(m));
});

app.post('/api/player/spin', requireAuth, (req, res) => {
  const { gameId, bet } = req.body;
  const m = DB.members.find(x => x.id === req.session.userId);
  const g = DB.games.find(x => x.id === gameId);
  if (!m || !g) return res.status(404).json({ error: 'Not found' });
  if (g.status !== 'active') return res.status(400).json({ error: 'Game tidak aktif' });

  const betAmt = Math.max(g.minBet, Math.min(g.maxBet, Number(bet) || g.minBet));
  if (betAmt > m.balance) {
    return res.status(400).json({ error: 'Saldo tidak cukup. Silakan deposit.' });
  }

  m.balance -= betAmt;
  m.spins = (m.spins || 0) + 1;
  m.totalWagered = (m.totalWagered || 0) + betAmt;

  const result = spinForPlayer(g, m, betAmt);

  if (result.win) {
    m.balance += result.payout;
    m.totalWon = (m.totalWon || 0) + result.payout;
    m.totalWins = (m.totalWins || 0) + 1;
  }

  g.plays = (g.plays || 0) + 1;

  DB.gameLogs.push({
    id: 'l' + Date.now() + Math.random().toString(36).slice(2, 6),
    memberId: m.id, gameId: g.id, bet: betAmt,
    win: result.win, multiplier: result.multiplier,
    payout: result.payout, ts: Date.now()
  });

  if (DB.gameLogs.length > 5000) {
    DB.gameLogs = DB.gameLogs.slice(-5000);
  }

  persist();
  res.json({ result, newBalance: m.balance });
});

app.get('/api/player/history', requireAuth, (req, res) => {
  const logs = DB.gameLogs
    .filter(l => l.memberId === req.session.userId)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 100);
  res.json(logs);
});

app.post('/api/player/deposit', requireAuth, (req, res) => {
  const { amount, method } = req.body;
  const amt = Number(amount);
  if (!amt || amt < DB.settings.minDeposit) {
    return res.status(400).json({ error: 'Minimal deposit Rp ' + DB.settings.minDeposit.toLocaleString('id-ID') });
  }
  const m = DB.members.find(x => x.id === req.session.userId);
  const now = new Date();
  const date = now.toISOString().slice(0, 16).replace('T', ' ');
  const ref = 'DEP-' + Date.now().toString().slice(-10);
  DB.deposits.unshift({
    id: 'd' + Date.now(), ref, memberId: m.id, username: m.username,
    amount: amt, method, status: 'pending', date
  });
  persist();
  res.json({ ok: true, ref });
});

app.post('/api/player/withdraw', requireAuth, (req, res) => {
  const { amount, method } = req.body;
  const amt = Number(amount);
  const m = DB.members.find(x => x.id === req.session.userId);
  if (!amt || amt < DB.settings.minWithdraw) {
    return res.status(400).json({ error: 'Minimal withdraw Rp ' + DB.settings.minWithdraw.toLocaleString('id-ID') });
  }
  if (amt > m.balance) return res.status(400).json({ error: 'Saldo tidak cukup' });
  const now = new Date();
  const date = now.toISOString().slice(0, 16).replace('T', ' ');
  const ref = 'WD-' + Date.now().toString().slice(-10);
  DB.withdrawals.unshift({
    id: 'w' + Date.now(), ref, memberId: m.id, username: m.username,
    amount: amt, method, status: 'pending', date
  });
  persist();
  res.json({ ok: true, ref });
});

app.get('/api/player/deposits', requireAuth, (req, res) => {
  res.json(DB.deposits
    .filter(d => d.memberId === req.session.userId)
    .sort((a, b) => b.date.localeCompare(a.date)));
});

app.get('/api/player/withdrawals', requireAuth, (req, res) => {
  res.json(DB.withdrawals
    .filter(w => w.memberId === req.session.userId)
    .sort((a, b) => b.date.localeCompare(a.date)));
});

/* ==========================================
   ADMIN ROUTES
========================================== */
app.get('/api/admin/me', requireAdmin, (req, res) => res.json({ ok: true }));

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const totalDep = DB.deposits.filter(d => d.status === 'approved').reduce((s, d) => s + d.amount, 0);
  const totalWd = DB.withdrawals.filter(w => w.status === 'approved').reduce((s, w) => s + w.amount, 0);
  res.json({
    totalDeposit: totalDep,
    totalWithdraw: totalWd,
    pendingDeposits: DB.deposits.filter(d => d.status === 'pending').length,
    pendingWithdrawals: DB.withdrawals.filter(w => w.status === 'pending').length,
    activeMembers: DB.members.filter(m => m.status === 'active').length,
    activeGames: DB.games.filter(g => g.status === 'active').length,
    totalSpins: DB.members.reduce((s, m) => s + (m.spins || 0), 0)
  });
});

app.get('/api/admin/games', requireAdmin, (req, res) => res.json(DB.games));
app.post('/api/admin/games', requireAdmin, (req, res) => {
  const data = { ...req.body, id: 'g' + Date.now(), plays: 0 };
  DB.games.push(data);
  persist();
  res.json(data);
});
app.put('/api/admin/games/:id', requireAdmin, (req, res) => {
  const g = DB.games.find(x => x.id === req.params.id);
  if (!g) return res.status(404).json({ error: 'Not found' });
  Object.assign(g, req.body);
  persist();
  res.json(g);
});
app.delete('/api/admin/games/:id', requireAdmin, (req, res) => {
  DB.games = DB.games.filter(x => x.id !== req.params.id);
  persist();
  res.json({ ok: true });
});

app.get('/api/admin/deposits', requireAdmin, (req, res) => res.json(DB.deposits));
app.post('/api/admin/deposits/:id/approve', requireAdmin, (req, res) => {
  const d = DB.deposits.find(x => x.id === req.params.id);
  if (!d || d.status !== 'pending') return res.status(400).json({ error: 'Invalid' });
  const m = DB.members.find(x => x.id === d.memberId);
  if (m) {
    m.balance += d.amount;
    m.totalDeposit = (m.totalDeposit || 0) + d.amount;
  }
  d.status = 'approved';
  persist();
  res.json({ ok: true });
});
app.post('/api/admin/deposits/:id/reject', requireAdmin, (req, res) => {
  const d = DB.deposits.find(x => x.id === req.params.id);
  if (!d || d.status !== 'pending') return res.status(400).json({ error: 'Invalid' });
  d.status = 'rejected';
  persist();
  res.json({ ok: true });
});
app.post('/api/admin/deposits/manual', requireAdmin, (req, res) => {
  const { memberId, amount, method } = req.body;
  const m = DB.members.find(x => x.id === memberId);
  if (!m) return res.status(404).json({ error: 'Member not found' });
  const amt = Number(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Jumlah invalid' });
  const now = new Date();
  const date = now.toISOString().slice(0, 16).replace('T', ' ');
  const ref = 'DEP-MAN-' + Date.now().toString().slice(-8);
  DB.deposits.unshift({
    id: 'd' + Date.now(), ref, memberId, username: m.username,
    amount: amt, method, status: 'approved', date
  });
  m.balance += amt;
  m.totalDeposit = (m.totalDeposit || 0) + amt;
  persist();
  res.json({ ok: true });
});

app.get('/api/admin/withdrawals', requireAdmin, (req, res) => res.json(DB.withdrawals));
app.post('/api/admin/withdrawals/:id/approve', requireAdmin, (req, res) => {
  const w = DB.withdrawals.find(x => x.id === req.params.id);
  if (!w || w.status !== 'pending') return res.status(400).json({ error: 'Invalid' });
  const m = DB.members.find(x => x.id === w.memberId);
  if (!m || m.balance < w.amount) return res.status(400).json({ error: 'Saldo kurang' });
  m.balance -= w.amount;
  w.status = 'approved';
  persist();
  res.json({ ok: true });
});
app.post('/api/admin/withdrawals/:id/reject', requireAdmin, (req, res) => {
  const w = DB.withdrawals.find(x => x.id === req.params.id);
  if (!w || w.status !== 'pending') return res.status(400).json({ error: 'Invalid' });
  w.status = 'rejected';
  persist();
  res.json({ ok: true });
});

app.get('/api/admin/members', requireAdmin, (req, res) => {
  res.json(DB.members.map(sanitizePlayer));
});
app.put('/api/admin/members/:id/winrate', requireAdmin, (req, res) => {
  const m = DB.members.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  const { winrateOverride, rtpOverride } = req.body;
  m.winrateOverride = winrateOverride === null || winrateOverride === '' ? null : Number(winrateOverride);
  m.rtpOverride = rtpOverride === null || rtpOverride === '' ? null : Number(rtpOverride);
  persist();
  res.json({ ok: true });
});
app.put('/api/admin/members/:id/balance', requireAdmin, (req, res) => {
  const m = DB.members.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  const { op, amount } = req.body;
  const amt = Number(amount);
  if (op === 'add') m.balance += amt;
  else if (op === 'sub') m.balance = Math.max(0, m.balance - amt);
  else if (op === 'set') m.balance = Math.max(0, amt);
  persist();
  res.json({ ok: true, balance: m.balance });
});
app.put('/api/admin/members/:id/status', requireAdmin, (req, res) => {
  const m = DB.members.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  m.status = req.body.status === 'active' ? 'active' : 'suspended';
  persist();
  res.json({ ok: true });
});
app.post('/api/admin/members/:id/reset-stats', requireAdmin, (req, res) => {
  const m = DB.members.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  m.spins = 0;
  m.totalWagered = 0;
  m.totalWon = 0;
  m.totalWins = 0;
  DB.gameLogs = DB.gameLogs.filter(l => l.memberId !== m.id);
  persist();
  res.json({ ok: true });
});

app.get('/api/admin/methods', requireAdmin, (req, res) => res.json(DB.methods));
app.post('/api/admin/methods', requireAdmin, (req, res) => {
  const data = { ...req.body, id: 'p' + Date.now() };
  DB.methods.push(data);
  persist();
  res.json(data);
});
app.put('/api/admin/methods/:id', requireAdmin, (req, res) => {
  const m = DB.methods.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  Object.assign(m, req.body);
  persist();
  res.json(m);
});
app.delete('/api/admin/methods/:id', requireAdmin, (req, res) => {
  DB.methods = DB.methods.filter(x => x.id !== req.params.id);
  persist();
  res.json({ ok: true });
});

app.get('/api/admin/settings', requireAdmin, (req, res) => res.json(DB.settings));
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  DB.settings = { ...DB.settings, ...req.body };
  persist();
  res.json(DB.settings);
});

/* ==========================================
   SERVE HTML
========================================== */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`✅ BET666 running on port ${PORT}`);
  console.log(`📂 Data file: ${DB_FILE}`);
});