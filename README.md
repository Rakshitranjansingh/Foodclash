# 🍛 Foodclash

A fast, colourful mobile food-matching game. Steel trays roll down two
belts — drag the right Indian food from the centre counter onto each tray
before it escapes!

**Play:** open `index.html` in any mobile browser, or enable GitHub Pages
(Settings → Pages → deploy from `main`) and play at
`https://rakshitranjansingh.github.io/Foodclash/`.

## How to play

- **Drag** a food from the counter onto a tray, or **tap the food, then tap the tray**.
- Each tray shows the food(s) it needs. The counter always contains what
  the trays on screen need.
- Serve **15 trays** to clear a level. The level, score, combo, lives and
  served-progress are always visible in the top bar, and every level
  starts with a banner showing what's coming.

## Rules (designed for fairness)

| Event | Result |
|---|---|
| Correct food | **+10 points** per item, counter slot refills |
| Wrong food | **−5 points**, combo resets, tray shakes — *no life lost* |
| Tray rolls away unserved | **−1 life**, combo resets, rollers slow briefly (mercy) |
| 5 serves in a row | 🔥 **Double points** until a mistake |
| Every 10 serves | 🎁 Random power-up + rollers get 5% faster |
| Clear a level | 💖 **+1 life** (max 5) |
| Every 500 points | 💖 **+1 life** (max 5) |
| Lives reach 0 | 💔 Game over |

You start with **3 lives** (max 5). Mistakes cost points, not lives —
lives are only lost when a tray escapes, so one slip never ends a run.

## Engagement features

- 👑 **VIP trays** — ~12% of trays are golden VIP trays: 30% faster, but
  **3x points** per item plus a **+50 bonus** when served.
- 🌋 **Fever mode** — combo x10 turns the screen fiery with **triple
  points** (combo x5 is double) until a mistake or a missed tray.
- 🎯 **Daily challenge** — a new mission every day (serve 30/50 trays,
  serve 3 VIPs, clear 2 levels, or hit Fever). Completing it unlocks a
  🎁 **reward chest** on the home screen with +1 of every power-up.
  Power-ups are saved on the device between sessions.

## Power-ups

Earned every 10 serves, stored as buttons in the top bar:

- 🐢 **Slow** — rollers at half speed for 8 seconds
- 🧊 **Freeze** — trays stop completely for 4 seconds
- 🤖 **Auto** — instantly serves the most urgent tray
- 💖 **Life** — +1 life whenever you need it

## Difficulty

| Levels | Counter slots | Foods in menu | Tray crossing time | Items per tray |
|---|---|---|---|---|
| 1–10 | 5 | 10 | 8s | 1 |
| 11–20 | 6 | 13 | 7s | 1 |
| 11–20 | 7 | 16 | 6s | 2 |
| 21–35 | 8 | 20 | 5s | 2 |
| 36+ | 10 | 25 | 4s | 3 |

25 foods unlock as you climb: roti, rice, dal, sabzi, idli, dosa, samosa,
jalebi, laddoo, lassi, paratha, chole, paneer, biryani, momos, poha, upma,
vada pav, rajma, khichdi, gulab jamun, chai, mango, banana, pizza.

## India tour — state-wise levels

The 50 levels are partitioned into **10 states × 10 levels = 100 levels**, each state a
chapter with its own colour, banner and signature foods (trays mostly ask
for that state's food):

| Levels | State | Signature foods |
|---|---|---|
| 1–10 | 🌾 Punjab | paratha, chole, lassi, paneer, rajma, kulfi |
| 11–20 | 🏙️ Maharashtra | vada pav, poha, misal, pav bhaji |
| 11–15 | 🛕 Tamil Nadu | idli, dosa, pongal |
| 16–20 | 🐟 West Bengal | rosogolla, momos, gulab jamun |
| 21–25 | 🦁 Gujarat | dhokla, thepla, khichdi |
| 26–30 | 🏜️ Rajasthan | dal bati, kachori, jalebi |
| 31–35 | 🌴 Kerala | appam, dosa, banana, mango |
| 36–40 | 🕌 Uttar Pradesh | samosa, jalebi, kachori, chole |
| 41–45 | 🌾 Bihar | litti, thekua, samosa |
| 46–50 | 🏰 Karnataka | idli, dosa, biryani, mango |

Every state restarts at its own **state level 1 of 5** (shown in the top
bar as e.g. "🏙️ Maharashtra • Lv 7 (2/5)"), so each chapter has a fresh
sequence while overall difficulty keeps rising.

## Level map & saved progress

A Candy-Crush-style winding level map (50 levels) shows completed levels
with their stars, the current level pulsing, and locked levels ahead.
Progress — unlocked level, stars per level, and high score — is saved on
the device (`localStorage`), so closing the game never loses your place.
The Play button continues from your highest unlocked level, and any
unlocked level can be replayed from the map. Clearing a level triggers a
**food burst** celebration.
Trays flash red near the bottom as a warning. High score is saved on the
device. Sound can be muted from the start screen.

## Tech

Single-file HTML/CSS/JS (`index.html`) — no build step, no dependencies.
Portrait-first, touch drag + tap, WebAudio sound effects, `localStorage`
high score. Works offline once loaded.

## Roadmap (agreed 2026-12-26)

- Current food set is **final for this pack** — no more new foods until the next pack.
- Future expansion = **new level packs with the same state names** but a
  **different map background colour** per pack (e.g. Punjab again in a new
  colour theme), at higher difficulty, with the existing foods **plus new
  foods** added for that pack.
