# Tradexy — Trading Journal (MERN)

A MERN-stack (MongoDB, Express, React, Node) rebuild of tradexy.online. Each user signs in, and their accounts, trades and settings are stored in MongoDB.

## Structure

```
server/   Express 5 + Mongoose API (JWT auth, accounts, trades, settings, screenshot uploads)
client/   React 18 + Vite frontend (Recharts charts, jsPDF export, PapaParse CSV import)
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

## Production

```
npm run build      # builds client/dist
npm start          # Express serves the API and the built React app on PORT
```

Set `NODE_ENV=production`, `MONGO_URI` and `JWT_SECRET` on the host. Uploaded chart screenshots go to `server/uploads/`. On hosts with temporary disks, move these to S3, Cloudinary or similar.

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
