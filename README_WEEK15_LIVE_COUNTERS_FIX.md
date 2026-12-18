# Week 15 — Live score and hero counter fix

Changes:
- ESPN NFL scoreboard lookups now use each actual pool game date instead of assuming the pool week number equals ESPN's NFL week number.
- ESPN completed-game status also recognizes the explicit `completed` flag.
- The 4-0 hero count now explicitly requires exactly four picks, all four decided as wins, and no live or pending picks; forfeits are excluded.
- Both counters continue to refresh through the existing automatic/manual score refresh.

Preserved the Vercel Analytics snippet, Week 15 Line Dance correction, totals distribution fix, all picks, history, payouts, and other app files.
