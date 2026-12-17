# Week 15 Picks-Loaded Build

## Source and reconciliation
- Source: commissioner-uploaded `Week 15 Picks.xlsx` (2025 Entries sheet).
- 136 of 136 entries matched by entry name; all original pool entry IDs retained.
- 536 regular picks loaded (134 entries with four picks).
- 25 bonus picks loaded; all 25 match the 25 official Week 15 bonus-eligible entries.
- All regular and bonus selections mapped to exactly one of the 24 Week 15 games; no unresolved mappings.
- `MARCH MADNESS` (ID 84) and `SLOPPY STEAKS` (ID 111) submitted no regular picks; both remain blank and are flagged as no-pick forfeits / prize-excluded.
- Bonus selections, eligibility, game lines, home-team overrides, and all historical records/payouts are preserved.
- Week 14 remains frozen as final history.

## Validation
- 24 games: 16 NFL and 8 NCAA.
- Bonus maximum: 4.
- 136 entries retained.
- Regular picks: 536.
- Bonus picks: 25.
- No duplicate entry mappings, no unmatched entries, and no ambiguous game mappings.

## Important ID handling
The workbook's first column is not a reliable pool ID after the initial section: entry IDs are assigned by matching the `Entry` name to the approved pool baseline. This preserves original IDs and avoids shifting IDs for entries later in the workbook.
