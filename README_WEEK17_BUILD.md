# Commiss Pool — Week 16 Final / Week 17 Lines Loaded

## Week 16 closeout — Final
- Games: 25/25 final (16 NFL, 9 NCAA), per score export.
- Entries: 136 permanent IDs preserved.
- Regular picks: 536 across 134 entries; IDs 85 (MARCH MADNESS) and 111 (SLOPPY STEAKS) submitted no regular picks.
- Bonus picks: 15 of 15 eligible entries.
- Bonus maximum: 3.
- Four-and-zero winners: 7 — LEMON DROP KID (80), LOLO THE MILF (81), MEOW KITTY (88), SLIME PIGS (110), SNAKE BEAR (112), SOUTHIE BOYS (113), THE MOOPS (123).
- Weekly bounty: $2,500; $357.14 recorded per winner ($2,499.98 distributed; $0.02 rounding remainder unallocated).
- Bonus: 9 survivors, 6 eliminated; no Week 16 bonus payout record.
- Week 16 Scores PDF Week 16 column matches all 136 score-export weekly win records.
- Week 16 Standings PDF matches the sum of Weeks 10–16 for all 136 entries (1,887 total points).
- All Week 16 games are final in the score export; per-game scores are retained in frozen history.

## Week 17 active setup
- Active week: 17 throughout app.
- Games: 27 total (16 NFL, 11 NCAA).
- Bonus maximum: 2.
- Bonus eligible carry-forward: 9 verified Week 16 survivors — IDs 21, 24, 55, 76, 103, 109, 110, 112, 119.
- Week 17 picks loaded from `Week 17 Picks.xlsx`: 136 entries matched by normalized entry name to permanent IDs; 134 entries submitted four picks (536 regular picks), 2 entries blank (IDs 11 BARTLES & JAMES and 94 ONE PUTT 55).
- Bonus picks: 9 of 9 eligible entries; all bonus selections map to the verified Week 16 survivor IDs. Bonus maximum: 2.
- Workbook row numbers are not permanent IDs after removed ID 104; entries were matched by name so permanent IDs remain intact.
- All 136 entries and permanent IDs retained.
- NFL home team: capitalized team in Week 17 Lines PDF. First-listed team retains the spread/favorite value.
- NCAA pool home side: bottom/right team in ESPN matchup display; stored as pool home side.

## Week 17 NCAA home sides recorded
- ReliaQuest: Nebraska
- Sun: UCLA
- Las Vegas: Ole Miss
- Texas: Missouri
- Cotton: Notre Dame
- Peach: Georgia
- Rose: Wake Forest
- Citrus: Wisconsin
- First Responder: Louisiana Tech
- Arizona: North Dakota State
- Liberty: LSU

**Home-side note:** The Las Vegas Bowl organizer formally designates USC as the bowl home team, while the ESPN matchup display ordering places Ole Miss on the bottom/right. Per the pool rule supplied for this build, Ole Miss is stored as the pool home side.

## Preserved
- All historical weeks 1–15 and their original scores, standings, payouts, bonus history, and entry IDs.
- Week 16 added to frozen history with its final scores, records, bonus outcomes, and bounty.
- Existing Vercel analytics, live ESPN score integration, live game counter, weekly 4–0 counter, distribution tab, starred teams, season/half leaderboards, and payout history retained.

## Files / notes
- Starting build: Commiss-Pool-Week16-LATEST-REVISED-PICKS.zip.
- Week 16 close sources: Commiss-Pool-Week16-SCORE-EXPORT.json, Week 16 Scores.pdf, Week 16 Standings.pdf.
- Week 17 lines source: Week 17 Lines.pdf.
- No Week 17 Picks file was imported.

## Week 17 picks import validation
- Source: `Week 17 Picks.xlsx` (sheet `2025 Entries`).
- 136/136 entry names matched uniquely to existing app entries.
- 536 regular picks loaded; all mapped to a valid Week 17 game and spread/total selection.
- 9/9 bonus picks loaded for eligible IDs 21, 24, 55, 76, 103, 109, 110, 112, 119.
- No unresolved pick mappings. Repeated games within an entry are retained when one pick is a spread and another is a total.
- Blank entries: BARTLES & JAMES (ID 11), ONE PUTT 55 (ID 94); no regular or bonus picks supplied.
