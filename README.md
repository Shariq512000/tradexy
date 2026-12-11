# Tradexy — Trading Journal (MERN)

A MERN-stack (MongoDB, Express, React, Node) rebuild of tradexy.online. Each user signs in, and their accounts, trades and settings are stored in MongoDB.

## Structure

```
server/        Express 5 + Mongoose API (JWT auth, accounts, trades, settings, screenshots)
  app.js       the Express app (used by both entries below)
  index.js     local / single-server entry (listens on PORT)
api/index.js   Vercel serverless entry (wraps server/app.js)
client/        React 18 + Vite frontend (Recharts charts, jsPDF export, PapaParse CSV import)
vercel.json    Vercel install, build and routing config
```

## Setup

1. Install everything:
   ```
   npm install
   npm run install:all
   ```
2. Copy `server/.env.example` to `server/.env`, then fill in:
   - `MONGO_URI`: your MongoDB Atlas connection string (Atlas → Connect → Drivers). Add your IP under Atlas → Network Access.
   - `JWT_SECRET`: a long random string.

   If `MONGO_URI` is empty in development, the API starts a throwaway in-memory MongoDB instead. Its data is lost when the server restarts.
3. Run the API (port 5000) and the web app (port 5173) together:
   ```
   npm run dev
   ```
   Then open http://localhost:5173 and sign up. Each new user gets a "Demo Account" with 16 sample trades.

## Deploy to Vercel

The React app is served as static files from `client/dist`. The Express API runs as a single serverless function (`api/index.js`) that handles every `/api/*` request. `vercel.json` sets up the install and build steps and the routing.

1. Push this folder to a GitHub repository.
2. In Vercel, click **Add New → Project** and import the repository. Leave **Root Directory** as the repository root; Vercel reads the install, build and output settings from `vercel.json`.
3. Under **Settings → Environment Variables**, add:
   - `MONGO_URI`: your Atlas connection string, including `/tradexy`.
   - `JWT_SECRET`: a long random string. Use a new one for production; don't copy your local value.
4. In Atlas → **Network Access**, add `0.0.0.0/0` (allow from anywhere). Vercel functions don't have fixed IP addresses.
5. Deploy. Pages such as `/analytics` load directly, and `/api/health` should return `{"ok":true}`.

Chart screenshots are stored in MongoDB (`files` collection), because Vercel functions have no permanent disk. They're uploaded one at a time, since Vercel limits each request to 4.5 MB.

Deploying from the command line also works:
```
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

## Other hosts (single Node server)

```
npm run build      # builds client/dist
npm start          # Express serves the API and the built React app on PORT
```

Set `MONGO_URI` and `JWT_SECRET` on the host.

## Features

- **Overview**: total trades, win rate, net P&L, win/loss ratio, cumulative P&L curve, month calendar, performance donut, monthly P&L bars, best time of day, plus optional cards you can turn on in Settings → Edit UI.
- **Analytics**: max drawdown, profit factor, average target vs. actual risk-to-reward, streaks, best confluence/session/strategy/instrument/key level, Edge Finder tables, target RR vs. execution, per-symbol table.
- **Calendar**: monthly or yearly P&L heat-map in $ or %, weekly totals; click a day to see its trades.
- **Psychology**: rule adherence, peak and risk mindsets, error rate, win rate by mood before the trade, top rule breaks, last-20-trades quality timeline, mood after the trade vs. outcome.
- **Trade Log**: sort, filter by symbol or advanced filters, pages or See All, edit or delete, delete sample trades, export to CSV, JSON or PDF.
- **Log Trade** form (press **N** anywhere): price and P&L, grade, target/actual RR, session, strategy, risk, mood before and after, mistakes, confluences, key levels with presets, notes, chart screenshots.
- **Trading accounts**: Demo, MT5 or Futures, each with its own starting balance. View one account or all together.
- **Import**: MT5 history CSV, Tradovate performance CSV, ProjectX CSV, Tradexy CSV/JSON. Files are parsed in the browser and previewed before importing.
- **Lot size calculator**: a draggable panel. Risk by % or fixed $, stop loss in pips or price.
- **Settings**: 9 themes, 9 accent colours, display name, editable lists, dashboard card toggles, guide, interactive 12-step tour, daily loss limit warning.

## Differences from the live site

- Uses sign-in and MongoDB instead of browser localStorage.
- "Connect MT5" saves the broker, login number and server for reference only. Trades come in through CSV import; there is no live MT5 bridge.
