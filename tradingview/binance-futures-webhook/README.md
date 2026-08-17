Setup

1. Copy .env.example to .env and fill in PASSPHRASE, BINANCE_API_KEY and BINANCE_API_SECRET (get testnet keys at https://testnet.binancefuture.com)
2. Install: npm install
3. Run locally: npm start
4. Expose locally for TradingView alerts during testing: ngrok http 3000
   - Set TradingView webhook URL to: https://<ngrok-id>.ngrok.io/webhook

TradingView alert JSON example

{"passphrase": "your_tradingview_secret", "symbol": "BTCUSDT", "side": "BUY", "quantity": 0.001, "type":"MARKET"}

Notes
- Use testnet for development to avoid real funds.
- Ensure symbol format matches Binance Futures (e.g., BTCUSDT).
- The server verifies passphrase and signs orders with your API secret.
- Add idempotency and rate-limiting for production.
