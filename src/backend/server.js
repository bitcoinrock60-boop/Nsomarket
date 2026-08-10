const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');

const app = express();
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../../public')));

const users = [];
const sessions = {};

const products = [
  { id: 1, name: 'Pegasus Intelligence Suite', category: 'Surveillance', price: 4270, tag: 'Flagship', description: 'Advanced EJRail NSO-grade surveillance suite for discrete intelligence collection, signal analysis and node monitoring.' },
  { id: 2, name: 'Signal Intercept Engine', category: 'Security', price: 1299, tag: 'Popular', description: 'Automated signal interception and telemetry analysis engine for darknet and encrypted channels.' },
  { id: 3, name: 'CoreChain Wallet Extractor', category: 'Forensics', price: 4370, description: 'Forensic extraction toolkit for Bitcoin Core wallet data and encrypted storage artifacts.' },
  { id: 4, name: 'Marketplace Recon Bot', category: 'Automation', price: 850, description: 'Automated reconnaissance bot for e-commerce marketplaces with live pricing and inventory signals.' },
  { id: 5, name: 'Address Risk Matrix', category: 'Analysis', price: 700, description: 'Risk matrix analyzer for addresses, labels, cluster activity, and behavioral scoring.' },
  { id: 6, name: 'Threat Pulse Monitor', category: 'Surveillance', price: 2499, description: 'Realtime threat monitoring engine for Bitcoin and blockchain event anomalies.' },
  { id: 7, name: 'Secure RPC Gateway', category: 'Infrastructure', price: 1399, description: 'Secure gateway for managing chain RPC traffic and private node access.' },
  { id: 8, name: 'Hardware Proxy Sync', category: 'Infrastructure', price: 980, description: 'Secure hardware sync and backup assistant for device-level transaction data.' },
  { id: 9, name: 'Pegasus Exfiltration Firewall', category: 'Defense', price: 8300, description: 'Enterprise-grade privacy and exfiltration defense firewall for high-security operations.' },
  { id: 10, name: 'Onchain Threat Visualizer', category: 'Analysis', price: 1099, description: 'Interactive visualization panel for suspicious transaction flows and mempool threats.' }
];

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

app.post('/api/signup', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const exists = users.find(user => user.email === email || user.username === username);
  if (exists) {
    return res.status(409).json({ error: 'User already exists.' });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = { id: generateId(), username, email, passwordHash: hash };
  users.push(user);
  const token = generateId();
  sessions[token] = user.id;
  res.cookie('session_token', token, { httpOnly: true, sameSite: 'Lax' });
  res.json({ user: { id: user.id, username: user.username, email: user.email } });
});

app.post('/api/login', async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const user = users.find(u => u.email === identifier || u.username === identifier);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  const token = generateId();
  sessions[token] = user.id;
  res.cookie('session_token', token, { httpOnly: true, sameSite: 'Lax' });
  res.json({ user: { id: user.id, username: user.username, email: user.email } });
});

app.post('/api/logout', (req, res) => {
  const token = req.cookies.session_token;
  if (token && sessions[token]) {
    delete sessions[token];
  }
  res.clearCookie('session_token');
  res.json({ success: true });
});

app.get('/api/session', (req, res) => {
  const token = req.cookies.session_token;
  const userId = token && sessions[token];
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(401).json({ authenticated: false });
  }
  res.json({ authenticated: true, user: { id: user.id, username: user.username, email: user.email } });
});

function findProduct(productId) {
  return products.find(product => String(product.id) === String(productId));
}

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/purchase', (req, res) => {
  const token = req.cookies.session_token;
  const userId = token && sessions[token];
  const user = userId ? users.find(u => u.id === userId) : null;

  const { productId, deliveryEmail } = req.body;
  const product = findProduct(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const email = deliveryEmail || (user ? user.email : 'client@nsogroup.com');
  const licenseKey = `LIC-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const transactionId = `TX-${Date.now()}-${Math.floor(Math.random()*1000)}`;

  res.json({
    success: true,
    product: { id: product.id, name: product.name, price: product.price, category: product.category },
    licenseKey,
    transactionId,
    deliveryEmail: email
  });
});

app.post('/api/contact', (req, res) => {
  const { name, organization, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, official email, and message are required.' });
  }
  const ticketId = `REF-${Math.floor(100000 + Math.random() * 900000)}`;
  res.json({
    success: true,
    ticketId,
    message: 'Your inquiry has been logged securely with NSO Group Compliance & Support Team. An official representative will contact you within 24 hours.'
  });
});

app.get('/api/health', (req, res) => res.json({ status: 'online', name: 'NSO Group Technology Portal' }));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
