# Foodclash — TODO / Resume Point (saved 2026-12-26)

Game paused here for user feedback from people. Resume from this list.

## Done so far
- 100 levels: 10 states x 10 levels, Candy-Crush map home, smooth curve path
- 93 food photo icons (state + rare foods), custom UI icons, logo v2
  (samosa vs jalebi hand power clash), favicon/home-screen icon
- VIP trays, Fever mode, daily challenge + chest, attempt hearts
  (15-min refill), power-ups saved on device
- Music, stronger SFX, haptics, map travel animation, counter refresh
- Progress/stars/hearts/power-ups saved in localStorage only

## Next (in order)
1. Collect player feedback; fix what players get stuck/bored on.
2. Buy a cheap domain and host the game there.
3. Backend: Postgres on a free tier (Supabase recommended — Postgres +
   Google login + free tier in one) to save player state in the cloud:
   progress, stars, hearts, power-ups, high score.
4. Google login (after backend), cloud save sync, then leaderboard.
5. Public release prep: privacy policy page, help page, report/feedback
   button, store listing (screenshots, description), age-rating form,
   Amazon Appstore identity verification, name/trademark check.
6. Later: ads/IAP, notifications, Hindi/English language option.
7. Future level packs: same state names, different map background
   colour, higher difficulty, existing foods + new foods.
