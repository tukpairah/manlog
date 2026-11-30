<p align="center">
  <img src="icon-180.png" width="96" alt="ManLog icon">
</p>

<h1 align="center">ManLog</h1>

<p align="center">
  A quiet, old-money style training journal for iPhone.<br>
  Gym weights, water, supplements, sleep and body weight in one place.
</p>

## Features

- **Workout.** A five-day program with sets and reps that adapt to a four-week cycle: heavy, volume, pump and deload. Entering a weight marks the exercise as done, and the last used weight is always shown.
- **Daily.** Water tracker with a daily goal, a supplement checklist and sleep logging in 24-hour format.
- **Progress.** Body weight chart, a 30-day summary, weekly workouts, sleep and water trends, and the history of every lift.
- **Cloud sync.** Data is stored in the cloud and opens on other phones. A separate view-only code lets someone follow the log without being able to change it.
- **Three languages.** Russian, English and French, switched with one tap.
- **Installable.** Works as a home-screen app on iPhone and keeps working offline.
- **Details.** Dark and light themes in deep green and beige, and gentle snow that slowly builds a drift.

## Tech

Plain HTML, CSS and JavaScript modules with no framework and no build step.
Hosted on Vercel with one serverless function for sync, backed by Upstash Redis.

```
├── index.html
├── css/style.css
├── js/
│   ├── main.js       app start, taps and inputs
│   ├── views.js      screens
│   ├── store.js      local storage and sync
│   ├── program.js    training program
│   ├── i18n.js       translations
│   ├── charts.js     charts
│   ├── snow.js       snowfall
│   ├── icons.js
│   └── utils.js
├── api/data.js       sync endpoint
├── sw.js             offline cache
└── manifest.webmanifest
```

---

Made by Rakhat Tukpay.
