# Week 13 Build — Lines Loaded, Picks Pending

## Frozen Week 12
- Source: `Commiss-Pool-Week12-SCORE-EXPORT.json` and `Week 12 Points.pdf`.
- 83/83 games final; 136 entries; 540 regular picks; 62 bonus picks.
- Bonus max 7; 62 eligible entering Week 12; 59 survived; 3 eliminated.
- Week 12 4–0 bounty: BOX TO WIRE, JETMAN, TOMMY B each paid $833 ($2,499 distributed; $1 unallocated from the $2,500 bounty).
- Back-to-back 0-fer second-half award: YACHT CLUB CASUAL paid $650.
- SLOPPY STEAKS (entry 111) remains a Week 12 0–4 no-pick forfeit and is excluded from Week 12 last-place and back-to-back 0-fer prizes. This is recorded in Week 12 history only; its Week 13 active entry is reset normally.

## Week 13
- 24 games: 14 NFL and 10 NCAA.
- Bonus max 6.
- 136 entries retained with original IDs.
- 59 Week 12 bonus survivors carried forward as Week 13 eligible.
- All Week 13 regular and bonus picks blank.
- Bye teams per Week 13 lines: Colts, Raiders, Jets, Ravens.
- Lines source: `Week 13 Lines.pdf`.

## Preserved app behavior
- Weeks 1–11 historical data retained.
- Week 12 frozen history and payout records added.
- Second Half default; score-first alphabetical tie sorting retained.
- Commissioner controls remain collapsed and PIN-free.
- ESPN matching logic and aliases retained; live API connectivity requires deployment/runtime validation.

## Validation
- 24 unique games (14 NFL, 10 NCAA), 136 entries, 0 regular picks, 0 bonus picks.
- 59 Week 13 eligible bonus IDs.
- All 83 Week 12 games final in score export.
- 59 Week 12 bonus survivors + 3 eliminations = 62 Week 12 eligible entries.
- Week 12 payout totals from Points PDF page 3: $833 × 3 plus $650 back-to-back 0-fer = $3,149 distributed; $1 unallocated from the weekly bounty.
