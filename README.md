# POS Frontend — wired to your .NET controllers

This project is **pre-configured** to call your existing routes on **http://localhost:5264**:

- `/sales/summary/{today|last-week|last-month|last-quarter|last-year}`
- `/topProducts/{today|yesterday|lastWeek|lastMonth|lastQuarter|lastYear}`
- `/payments/methods?period=today|lastWeek|lastMonth|lastQuarter|lastYear`
- `/pattern/{basket|sequential|journey}`
- `/productPredictions/nextDay`
- `/productPredictions/nextWeek`
- `/productPrediction/nextMonth`
- `/productPrediction/nextQuarter`
- `/productPrediction/NextYear` (capital N as per controller)
- `/employees/performance?period=...`

## Run
```bash
npm install
npm run dev
```
Then open the URL. The Vite dev server proxies the above paths to `http://localhost:5264` (see `vite.config.ts`).

## Where to look
- `src/services/api.ts` — strongly typed wrappers for each controller route.
- `src/components/POSDashboard.tsx` — example wiring showing KPI + TopProducts fetched live.
- Copy the same pattern to connect Payments, Patterns, Predictions, and Employees (functions already exported in `api.ts`).

If your backend runs on a different port, update `vite.config.ts` targets.
