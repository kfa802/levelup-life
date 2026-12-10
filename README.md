# Level Up Life

A gamified daily life app. Habits are quests that earn XP, your profile picture sits in a daily progress ring, and its frame upgrades from bronze to diamond as you level up.

## Pages
- **Today:** your picture in the daily ring, quests split into Training, Food, School & work, Creativity and Rest, a mood check-in, "form" bars that drop if you skip days, and your goals
- **Plan:** three tabs. **Calendar:** a Calendar of one-day "calendar quests" (they show up as special quests that day and give XP). **Reminders:** for repeating things like a pill (tick off, no XP, notifications while the app is open). **To-do:** your own lists (groceries, uni…) to tick off, no XP
- **Goals:** bigger targets, linked to a quest or counted by you, with XP rewards
- **Journal:** mood and notes per day, separate from XP
- **You:** category levels, XP this week, badges, quest editor and settings

## Quest types
- **Tick:** done once
- **Minutes:** log how long it took; XP scales with time (up to 3×)
- **Count:** tap to add one, like glasses of water

## Run it
Open `index.html` in a browser. No build step. Everything is saved in the browser (localStorage).
Notifications only work while the app is open in a tab. Real phone notifications need a PWA with a service worker (next step).

## Files
- `index.html` – structure
- `style.css` – styling
- `script.js` – logic
