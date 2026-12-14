# Level Up Life

A gamified daily life app. Habits are quests that earn XP, your profile picture sits in a daily progress ring, and its frame upgrades from bronze to diamond as you level up.

## Pages
- **Today:** your picture in the daily ring, quests split into Training, Food, School & work, Creativity, Social and Wellness, a mood check-in, "form" bars that drop if you skip days, and your goals
- **Plan:** three tabs. **Calendar:** a Calendar of one-day "calendar quests" (they show up under Reminders, +5 XP when done). **Reminders:** for repeating things like a pill (tick off for +5 XP, notifications while the app is open). **To-do:** your own lists (groceries, uni…) to tick off, no XP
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
- `cloud.js` – Google sign-in and saving to your account (Firebase)
- `firebase-config.js` – your Firebase project settings
- `firestore.rules` – security rules: each person only sees their own data

## Google sign-in (Firebase)
1. Go to console.firebase.google.com, add a project, and add a **Web app**. Copy its config into `firebase-config.js`.
2. **Authentication** → Get started → Sign-in method → **Google** → Enable.
3. **Authentication** → Settings → Authorized domains → add `kfa802.github.io`.
4. **Firestore Database** → Create database → Rules tab → paste `firestore.rules` → Publish.

Without the config, the app still works and saves only in the browser.
