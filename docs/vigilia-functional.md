# Vigilia: functional migration and checks

- Baseline: Site-RPG GitHub 3.6.4-r3.4; unvalidated R8.4 was not overlaid.
- Offline preview: relative entry point index.html?preview=offline; select player demo to use fictitious data. Do not test against live Firebase.
- Registration step 3 offers the four starter affinities. Existing affinity IDs are preserved. No roulette button or event dispatch. Elemental starter selection does not award currency or prestige.
- The minigames screen opens the pet-oriented Challenges / Tower Defense tab. Existing modes and saves are retained; no data deletion. QR/local running does not demonstrate production social persistence.
- An administrator emergency notice no longer automatically reloads a player's page. Normal service worker updates reload at most once after that user explicitly requests an update. Existing route subscription cancellation, bounded chat queries, and quota circuit breakers are preserved; no live read-volume measurement was made.
- docs/firestore-affinity.review.patch is a review delta against the archived local rules (LF-normalized SHA-256 8a6918dc46fc9f343a67bc389d0f730225680f737901e323cadd767d7a152a8f), not an independently deployable ruleset. Compare against the actual live rules before an emulator test. Validate new character creation, locked legacy affinity, audited admin updates, and untouched pet/chat actions. Do not deploy frontend to production before verified matching rules; the archived rules reject an affinity field during creation.
- node tests/vigilia-functional.cjs runs 10 focused checks. It is not a browser suite or a deployed rules test. No billing, deploy, or production writes.
