// Simple Express webhook to receive TradingView alerts and place Binance USDT-M Futures orders (testnet by default)
// Usage: copy .env.example to .env, set keys, then: npm install && node server.js

const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
app.use(express.json());

const PASSPHRASE = process.env.PASSPHRASE;
const BINANCE_API_KEY = process.env.BINANCE_API_KEY;
const BINANCE_API_SECRET = process.env.BINANCE_API_SECRET;
const BINANCE_BASE_URL = process.env.BINANCE_BASE_URL || 'https://testnet.binancefuture.com';

function sign(queryString, secret) {
  return crypto.createHmac('sha256', secret).update(queryString).digest('hex');
}

async function placeFuturesOrder({ symbol, side, type = 'MARKET', quantity, price }) {
  const endpoint = '/fapi/v1/order';
  const timestamp = Date.now();
  const params = new URLSearchParams({
    symbol,
    side,
    type,
    quantity: quantity ? String(quantity) : undefined,
    price: price ? String(price) : undefined,
    timestamp: String(timestamp),
  });

  // remove undefined entries
  const qs = Array.from(params.entries()).filter(([, v]) => v !== 'undefined').map(([k,v])=>`${k}=${v}`).join('&');
  const signature = sign(qs, BINANCE_API_SECRET);
  const url = `${BINANCE_BASE_URL}${endpoint}?${qs}&signature=${signature}`;

  const headers = { 'X-MBX-APIKEY': BINANCE_API_KEY };
  const res = await axios.post(url, null, { headers });
  return res.data;
}

app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;
    if (!body) return res.status(400).send({ error: 'empty body' });
    if (body.passphrase !== PASSPHRASE) return res.status(403).send({ error: 'invalid passphrase' });

    // expected payload: { passphrase, symbol, side, quantity, type }
    const { symbol, side, quantity, type, price } = body;
    if (!symbol || !side || !quantity) return res.status(400).send({ error: 'missing symbol/side/quantity' });

    const result = await placeFuturesOrder({ symbol, side, type, quantity, price });
    console.log('Order result', result);
    return res.json({ ok: true, result });
  } catch (err) {
    console.error('Webhook error', err?.response?.data || err.message || err);
    return res.status(500).send({ error: 'order_failed', detail: err?.response?.data || err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
