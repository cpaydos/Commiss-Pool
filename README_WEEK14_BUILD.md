# Week 14 Build — Lines Loaded, Picks Pending

## Frozen Week 13
- Source: authoritative `Commiss-Pool-Week13-SCORE-EXPORT.json`.
- 24/24 games final; 136 entries; 536 regular picks; 59 bonus picks; bonus max 6.
- 59 Week 13 bonus-eligible entries entered the week; 40 survived and carry into Week 14; 19 were eliminated.
- 19 Week 13 4–0 winners are retained in the frozen history. Week 13 payout is set to the commissioner-directed $132 per each of 19 winners ($2,508 total; $8 above the standard $2,500 bounty). This is explicitly recorded in Week 13 history and accumulated points.
- AVERAGE JOES (ID 5) and BLACKIE (ID 18) are recorded as Week 13 no-pick forfeits and prize-excluded.
- YACHT CLUB CASUAL's $650 second-half back-to-back 0-fer prize was already awarded in Week 12; no repeat award in Week 13.

## Week 14 active state
- 16 games: 15 NFL and 1 NCAA (Army–Navy).
- Bonus max 5.
- 136 original entries and IDs retained.
- 40 bonus-eligible IDs carried forward from Week 13 survivors.
- Week 14 regular and bonus picks blank pending the Week 14 Picks upload. App header and active bonus/payout selectors display Week 14.
- Bye teams: Cowboys, Cardinals.
- Lines source: `Week 14 Lines.pdf`.

## Preserved app behavior/history
- Prior Weeks 1–12 history and payout records retained. Week 13 is now frozen from the official score export.
- Second Half default, score-first alphabetical tie sorting, commissioner controls collapsed and PIN-free, ESPN matching and aliases retained.
- Capitalized team names indicate home teams; first-listed team is the favorite.

## Validation
- 16 unique Week 14 games (15 NFL, 1 NCAA), 136 entries, 0 regular picks, 0 bonus picks.
- 40 Week 14 bonus-eligible IDs; all are Week 13 bonus survivors.
- Week 13 close snapshot verified: 24/24 final, 136 entries, 536 regular picks, 59 bonus picks, 40 alive + 19 eliminated = 59 eligible.
- Week 13 payout record verified in build: 19 winners × $132 = $2,508 distributed; accumulated-points map includes $132 for each Week 13 winner.
- Runtime ESPN/API connectivity requires deployment/runtime validation.
