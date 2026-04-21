require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const http    = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const nodemailer = require('nodemailer');
const auth    = require('./middleware/auth.js');

const app    = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cors({ origin: '*' }));

// ── in-memory live feed (works without DB) ───────────────────
const inMemoryFeed = [];

// ── MySQL (optional) ─────────────────────────────────────────
let pool    = null;
let dbReady = false;

try {
  const mysql = require('mysql2/promise');
  pool = mysql.createPool({
    host:               process.env.DB_HOST     || 'localhost',
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || '',
    database:           process.env.DB_NAME     || 'auction_db',
    waitForConnections: true,
    connectionLimit:    5,
  });

  pool.getConnection()
    .then(conn => {
      conn.release();
      dbReady = true;
      console.log('✅ MySQL connected — DB features enabled');
    })
    .catch(err => {
      console.warn(`⚠️  MySQL unavailable (${err.message}) — running without DB`);
      dbReady = false;
    });
} catch (e) {
  console.warn('⚠️  mysql2 not found — running without DB');
}

const db = {
  query: async (sql, params = []) => {
    if (!dbReady || !pool) throw new Error('DB not available');
    return pool.query(sql, params);
  }
};

// ── WebSocket server ─────────────────────────────────────────
const wss     = new WebSocketServer({ server });
const clients = new Set();

wss.on('connection', (ws, req) => {
  clients.add(ws);
  console.log(`🔌 WS connected  (total: ${clients.size})`);

  // send last 20 feed events to new client immediately
  const history = inMemoryFeed.slice(0, 20);
  if (history.length) {
    ws.send(JSON.stringify({ type: 'history', feed: history }));
  }

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`🔌 WS disconnected (total: ${clients.size})`);
  });
  ws.on('error', () => clients.delete(ws));
});

function broadcast(data) {
  const msg = JSON.stringify(data);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  }
}

function addToFeed(entry) {
  inMemoryFeed.unshift(entry);
  if (inMemoryFeed.length > 100) inMemoryFeed.pop();
}

// ── POST /register ── NEW ENDPOINT
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!dbReady) return res.status(503).json({ error: 'DB offline' });

  try {
    const hashed = await auth.hashPassword(password);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashed, 'user']
    );
    const token = auth.jwt.sign({ id: result.insertId, role: 'user' }, auth.JWT_SECRET, { expiresIn: '24h' });
    res.json({ 
      token, 
      user: { id: result.insertId, name, email, role: 'user' }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already registered' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── existing /login, auctions, bids... (unchanged)
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!dbReady) return res.status(503).json({ error: 'DB offline' });
  
  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ? AND is_banned = FALSE', [email]);
    if (!users.length) return res.status(401).json({ error: 'Invalid credentials' });
    
    const user = users[0];
    const valid = await auth.verifyPassword(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = auth.jwt.sign({ id: user.id, role: user.role }, auth.JWT_SECRET, { expiresIn: '24h' });
    res.json({ 
      token, 
      user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /auctions ───────────────────────────────────────────── (unchanged)
app.get('/auctions', async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: 'DB offline' });
  try {
    const [rows] = await db.query(`
      SELECT
        a.id, a.name, a.image, a.description,
        a.start_price   AS startPrice,
        a.current_price AS currentPrice,
        a.condition_tag AS \`condition\`,
        a.seller_name   AS seller,
        a.total_bids    AS totalBids,
        a.status,
        a.end_time      AS endTime,
        c.name          AS category,
        COALESCE(u.name,'No bids yet') AS highestBidder
      FROM auctions a
      LEFT JOIN categories c ON c.id = a.category_id
      LEFT JOIN bids b ON b.id = (
        SELECT id FROM bids WHERE auction_id = a.id ORDER BY amount DESC LIMIT 1
      )
      LEFT JOIN users u ON u.id = b.user_id
      WHERE a.status = 'live'
      ORDER BY a.end_time ASC
    `);
    res.json(rows.map(r => ({
      ...r,
      endTime:      new Date(r.endTime).getTime(),
      currentPrice: Number(r.currentPrice),
      startPrice:   Number(r.startPrice),
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /bids (unchanged)
app.post('/bids', async (req, res) => {
  const { auction_id, user_name, amount, auction_name, auction_image } = req.body;
  if (!auction_id || !user_name || !amount) {
    return res.status(400).json({ error: 'auction_id, user_name and amount required' });
  }

  const feedMsg = `🔨 ${user_name} bid ₹${Number(amount).toLocaleString('en-IN')} on ${auction_name || 'item #' + auction_id}`;
  const entry   = { message: feedMsg, user_name, amount: Number(amount), auction_id, ts: Date.now() };

  // always add to in-memory feed and broadcast
  addToFeed(entry);
  broadcast({
    type:      'bid',
    auctionId: Number(auction_id),
    bidder:    user_name,
    amount:    Number(amount),
    item:      auction_name || '',
    image:     auction_image || '',
    message:   feedMsg,
  });

  // save to DB if available
  if (dbReady) {
    try {
      let [users] = await db.query('SELECT id FROM users WHERE name = ? LIMIT 1', [user_name]);
      let user_id;
      if (users.length) {
        user_id = users[0].id;
      } else {
        const [ins] = await db.query(
          'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
          [user_name, `${user_name.toLowerCase().replace(/\s/g,'')}@bidvault.in`, 'auto']
        );
        user_id = ins.insertId;
      }
      await db.query('INSERT INTO bids (auction_id, user_id, amount) VALUES (?, ?, ?)', [auction_id, user_id, amount]);
      await db.query('UPDATE auctions SET current_price = ?, total_bids = total_bids + 1 WHERE id = ?', [amount, auction_id]);
      await db.query('INSERT INTO live_feed (auction_id, user_name, amount, message) VALUES (?, ?, ?, ?)', [auction_id, user_name, amount, feedMsg]);
    } catch (e) {
      console.warn('DB write failed (non-fatal):', e.message);
    }
  }

  res.json({ success: true, message: feedMsg });
});

// ── ADMIN ENDPOINTS (unchanged, but ADD BROADCAST later)
app.get('/admin/users', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, name, email, phone, role, is_banned, created_at 
      FROM users 
      WHERE is_banned = FALSE OR id = ?
      ORDER BY created_at DESC
    `, [req.user.id]);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/admin/users/:id', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE users SET ? WHERE id = ?', [req.body, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/auctions', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, c.name as category_name,
      COALESCE(u.name, 'No bids') as highest_bidder
      FROM auctions a 
      LEFT JOIN categories c ON c.id = a.category_id
      LEFT JOIN (SELECT auction_id, u.name, b.amount 
                 FROM bids b JOIN users u ON u.id = b.user_id 
                 WHERE b.id = (SELECT id FROM bids WHERE auction_id = b.auction_id ORDER BY amount DESC LIMIT 1)
                ) latest ON latest.auction_id = a.id
      LEFT JOIN users u ON u.id = latest.user_id
      ORDER BY a.created_at DESC
    `);
    res.json(rows.map(r => ({ ...r, endTime: new Date(r.end_time).getTime() })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/auctions', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const { name, description, image, category_id, start_price, condition_tag, seller_name, end_hours } = req.body;
    const end_time = new Date(Date.now() + end_hours * 3600000);
    const [result] = await db.query(`
      INSERT INTO auctions (name, description, image, category_id, start_price, current_price, 
                           condition_tag, seller_name, end_time) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, image, category_id, start_price, start_price, condition_tag, seller_name, end_time]);
    
    // Broadcast new item
    broadcast({ type: 'item_update' });
    
    res.json({ id: result.insertId, success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/admin/auctions/:id', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE auctions SET ? WHERE id = ?', [req.body, id]);
    
    // Broadcast update
    broadcast({ type: 'item_update' });
    
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/auctions/:id', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM auctions WHERE id = ?', [id]);
    
    // Broadcast delete
    broadcast({ type: 'item_update' });
    
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/bids', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, a.name as auction_name, a.image as auction_image,
      u.name as bidder_name, u.phone as bidder_phone
      FROM bids b 
      JOIN auctions a ON a.id = b.auction_id
      JOIN users u ON u.id = b.user_id
      ORDER BY b.placed_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/stats', auth.requireAuth, auth.requireAdmin, async (req, res) => {
  try {
    const [[users], [auctions], [bids], [revenue]] = await Promise.all([
      db.query('SELECT COUNT(*) as total FROM users'),
      db.query('SELECT COUNT(*) as total FROM auctions'),
      db.query('SELECT COUNT(*) as total FROM bids'),
      db.query('SELECT SUM(current_price) as total FROM auctions WHERE status = \"live\"')
    ]);
    res.json({
      total_users: Number(users[0].total),
      total_auctions: Number(auctions[0].total),
      total_bids: Number(bids[0].total),
      total_revenue: Number(revenue[0].total || 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /status ───────────────────────────────────────────────
app.get('/status', (req, res) => {
  res.json({ db: dbReady, clients: clients.size, feedEvents: inMemoryFeed.length });
});

// ── start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 BidVault server  →  http://localhost:${PORT}`);
  console.log(`🔌 WebSocket        →  ws://localhost:${PORT}`);
  console.log(`📊 DB status        →  ${dbReady ? 'connected' : 'offline (in-memory mode)'}`);
});
