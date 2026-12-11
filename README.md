# MY LIFE, MY RULES

**Tagline:** *Own your day. Shape your future.*

A complete, private, responsive personal life-management web application built with React, Vite, TypeScript, Tailwind CSS, Recharts, `localStorage`, and `IndexedDB`.

---

## Key Features

- **Automatic & Manual Time-Based Themes**
  - **Morning (6:00 AM – 11:59 AM):** Fresh navy & blue with sunrise gold and warm orange accents.
  - **Evening (12:00 PM – 6:59 PM):** Deep navy with muted violet and sunset accents.
  - **Night (7:00 PM – 5:59 AM):** Midnight indigo with glowing purple starlight and reduced brightness.
  - Automatic switching checks local time continuously without refreshing, or choose **Automatic / Morning / Evening / Night** manually.
- **Interactive Dashboard**: Dynamic greeting, date, rotating motivational quote, today's schedule & tasks, habit/steps/water/study summaries, Pomodoro shortcut, quick-action buttons, and customizable widgets.
- **Daily Habits Tracker**: Custom habits, edit/delete, daily or selected-day schedules, streaks, missed-habit highlights, and 7/30-day completion charts.
- **Study & Career Hub**: Subjects & chapters, study tasks & deadlines, study hours logger & chart, assignments & exams (synced to calendar), career goals, skills tracker, learning resources/certifications, and job/internship applications.
- **Health & Fitness Tracker**:
  - **Daily Step Tracker (Manual Entry)**: Editable goal (default 8,000), circular progress ring, add or correct entries, daily history, 7/30-day charts, average & best day. *(Architecture ready for future sensor/health platform integration.)*
  - **Water Tracker**: Default 2.5L, quick buttons & custom ml, daily history.
  - **Workout Tracker** & **Weight Tracker** with progress charts.
- **Personal Finance**: Income & expenses, custom categories, monthly budget & savings target, category pie chart, and monthly summary chart.
- **Mind & Self-Care**: Mood check-in & trend chart, gratitude journal, private personal diary, guided reflections, daily affirmations, and self-care checklist.
- **Calendar & Reminders**: Monthly, weekly, and daily views, event categories, upcoming deadlines, and optional Web Notifications (works while the app is open in your browser).
- **Pomodoro Focus Timer**: Persistent background timer across navigation, customizable focus/short/long break durations, subject logging, and daily focus statistics.
- **My Life Goals**: Categories, time horizons (Daily to Long-Term), milestones, cover images (IndexedDB), priority tags, and a Completed Goals Hall of Fame.
- **MY DREAM BOOK (Signature Feature)**:
  - Realistic hardcover book cover with custom user nameplate and unlockable cover styles.
  - Desktop two-page spreads & mobile swipeable single pages with paper textures and page-turning animations.
  - 8 starter dream categories + create/rename/rearrange/delete custom pages.
  - Upload photos (stored reliably in IndexedDB), Polaroid frames, washi tape, handwritten captions, stickers, and page layouts.
  - Mark dreams as Achieved with achievement dates, celebration confetti, and a dedicated **Dreams Come True** keepsake collection.
- **Achievements & Rewards Shop**: Anti-exploit one-time milestone rewards, points & stars, reward history, and an unlockable shop for Dream Book papers, covers, Polaroid frames, and Celestial stickers.
- **Progress & Analytics**: Weekly & monthly reports strictly computed from your saved records with clear empty states.
- **Backup & Restore**: Full JSON export and validated restore including IndexedDB images.

---

## Local Mode & Privacy

- Works **100% locally** out of the box — no Supabase setup or Google sign-in required.
- Settings and lightweight records are saved in `localStorage`.
- Uploaded Dream Book, Goal, and Profile images are stored in `IndexedDB`.
- **Important:** Local mode stores data in the current browser and device and does not automatically synchronize across different devices. Use **Settings → Export Full JSON Backup** to back up or transfer your data.

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Automated Checks

GitHub Actions runs the type check, core tests, and production build on pushes to
`main` and `devops-setup`, and on pull requests targeting `main`.

Run the same checks locally:

```bash
npm ci
npm run lint
npm test
npm run build
```

---

## Free Deployment on Vercel (via GitHub)

This project includes `vercel.json` for SPA routing and builds cleanly with Vite (`dist/`).

1. **Push your code to GitHub:**
   - This project already uses `pragathi9480/my-life-my-rules`; keep the existing `origin` remote and `devops-setup` branch.
   - After reviewing and committing your changes, push the branch with `git push -u origin devops-setup`.
2. **Connect to Vercel:**
   - Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
   - Click **Add New → Project** and import your `my-life-my-rules` repository.
   - Vercel automatically detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
   - Click **Deploy**.
3. **Obtain your public HTTPS URL:**
   - Once deployment finishes (usually ~30–60 seconds), Vercel provides a free live `https://...vercel.app` URL.
