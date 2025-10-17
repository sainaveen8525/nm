const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname))); // Serve static files

// In-memory storage (for demo; use DB in production)
let users = [{ username: 'user', password: 'pass' }];
let carts = {}; // {sessionId: [{product, qty, price}]}

// Login endpoint
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    const sessionId = Date.now().toString(); // Simple session
    res.json({ success: true, sessionId });
  } else {
    res.json({ success: false, message: 'Invalid credentials' });
  }
});

// Cart endpoints (requires sessionId in body/header)
app.get('/cart/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  res.json({ cart: carts[sessionId] || [] });
});

app.post('/cart/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const { product, price } = req.body;
  if (!carts[sessionId]) carts[sessionId] = [];
  const existing = carts[sessionId].find(item => item.product === product);
  if (existing) {
    existing.qty += 1;
  } else {
    carts[sessionId].push({ product, qty: 1, price });
  }
  res.json({ success: true, cart: carts[sessionId] });
});

app.post('/order/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  delete carts[sessionId]; // Clear cart
  res.json({ success: true, message: 'Order placed successfully!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});