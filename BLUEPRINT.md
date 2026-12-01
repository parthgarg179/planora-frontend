# Planora frontend — blueprint

A map of the codebase: which folder holds what, what every file does, and how the pieces
connect. Plain HTML, CSS and JavaScript (ES modules). No framework, no build step, no backend.

## 1. The big picture

The project has four top-level folders. Each answers one question:

| Folder | Question it answers | Contents |
|---|---|---|
| `pages/` | *What does each screen look like and do?* | One folder per screen, holding that screen's HTML, CSS and JS together |
| `shared/` | *What do all screens reuse?* | Global styles, shared UI pieces (navigation, dialogs, task table…), small helpers |
| `data/` | *Where does the data come from?* | The data API every page calls, plus the in-browser fake backend and sample data |
| `images/` | *Pictures* | The favicon |

Rule of thumb: **if it belongs to one screen, it's in `pages/<screen>/`; if two or more screens
use it, it's in `shared/`; if it reads or saves data, it's in `data/`.**

## 2. Full file tree

```
UIUX/
├── index.html                      Start page: immediately redirects to pages/home/home.html
├── BLUEPRINT.md                    This file
│
├── pages/                          ── ONE FOLDER PER SCREEN ──
│   ├── home/                       Dashboard (the first screen you see)
│   │   ├── home.html               Page skeleton: loads the styles and home.js
│   │   ├── home.css                Greeting, chips, review banner, goal-health and progress cards
│   │   └── home.js                 Builds the dashboard: today's plan, week strip, goal health,
│   │                               progress snapshot, plan updates, "start review" prompt
│   ├── tasks/                      All tasks, grouped by goal and milestone
│   │   ├── tasks.html
│   │   └── tasks.js                (no own CSS: uses shared styles only)
│   ├── schedule/                   Week grid and day view
│   │   ├── schedule.html
│   │   ├── schedule.css            Week columns, day timeline, "past deadline" shading
│   │   └── schedule.js             Switches week/day view, moves between weeks, opens tasks
│   ├── review/                     End-of-day review
│   │   ├── review.html
│   │   ├── review.css              Review form + sticky summary panel
│   │   └── review.js               Done / partly / not done per task, hours spent, submit and
│   │                               show what was rescheduled
│   ├── progress/                   Completion and history
│   │   ├── progress.html
│   │   ├── progress.css            Completion ring, estimated-vs-actual bars, legend
│   │   └── progress.js             Completion %, estimated vs actual time, review history
│   ├── new-goal/                   Create a goal in 3 steps
│   │   ├── new-goal.html
│   │   ├── new-goal.css            Step indicator, loading shimmer, validation checklist
│   │   └── new-goal.js             Step 1 inputs → step 2 task breakdown + checks →
│   │                               step 3 create the schedule
│   ├── profile/                    Personal details (opened from the profile menu)
│   │   ├── profile.html            Also loads shared/styles/account.css
│   │   └── profile.js              Photo upload/remove, name and email
│   └── preferences/                Plan preferences (opened from the profile menu)
│       ├── preferences.html        Also loads shared/styles/account.css
│       └── preferences.js          Hours per day, working days, deadline, start time, review reminder;
│                                   saving re-plans the goal
│
├── shared/                         ── USED BY MANY SCREENS ──
│   ├── config.js                   App name and how often notifications refresh (60 s)
│   ├── styles/
│   │   ├── base.css                Design tokens (all colours, spacing, font sizes, radii,
│   │   │                           shadows), CSS reset, focus ring, animations
│   │   ├── layout.css              App frame: phone top bar + bottom tab bar, desktop sidebar,
│   │   │                           main content area, profile menu and notification panel
│   │   ├── components.css          Buttons, cards, task table, pills, forms, week strip,
│   │   │                           dialogs, drawer, toasts
│   │   └── account.css             Small extras for Profile and Preferences (photo row, messages)
│   ├── components/                 Reusable UI pieces (each exports functions that return or
│   │   │                           open a piece of interface)
│   │   ├── page.js                 startPage(): every screen's entry point. Draws the shell,
│   │   │                           runs the screen's render function, shows an error card
│   │   │                           with Retry if loading fails
│   │   ├── shell.js                Navigation (sidebar / tab bar), top bar, profile button
│   │   │                           and profile menu
│   │   ├── notifications.js        Bell icon, unread dot and notification panel
│   │   ├── popover.js              Positions small pop-ups next to a button (profile menu,
│   │   │                           notifications) and closes them on Escape / outside click
│   │   ├── taskList.js             The task table (cards on phones) used on Home, Tasks, New goal
│   │   ├── taskDrawer.js           Side panel with one task's details, subtasks and quick
│   │   │                           progress update
│   │   ├── fixModal.js             "Plan doesn't fit" dialog: extend deadline, add hours,
│   │   │                           add a day, or drop optional tasks
│   │   ├── pills.js                Small coloured status badges (Complete, In progress, On track, Missed…)
│   │   └── estimates.js            Card/line explaining whether time estimates are the
│   │                               default ones or learned from the user's pace
│   └── utils/                      Plain helpers, no app logic
│       ├── dates.js                Date maths and formatting ('YYYY-MM-DD' strings, "2.5h",
│       │                           greetings, time blocks)
│       ├── dom.js                  esc() for safe HTML, dialog open/close with focus trap,
│       │                           toasts, small selector helpers
│       └── icons.js                All icons as inline SVG: icon('home', 18)
│
├── data/                           ── WHERE DATA COMES FROM ──
│   ├── api.js                      The single entry point for data. Pages only ever import
│   │                               `api` from here. It forwards to mock/mockApi.js
│   ├── planData.js                 loadPlan(): fetches goals, tasks, schedule and status in
│   │                               one go and merges them into one object for the pages
│   └── mock/                       The fake backend that runs inside the browser
│       ├── mockApi.js              Every data function (getTasks, submitDailyReview,
│       │                           applyFix, getNotifications…). Reads/writes localStorage
│       ├── scheduler.js            The planning rules: spreads tasks over available days and
│       │                           checks whether the plan fits before the deadline
│       └── seed.js                 The starting sample data: user "Alex", one goal, 4
│                                   milestones, 17 tasks, 2 days of review history
│
└── images/
    └── favicon.svg                 Browser-tab icon
```

## 3. How a screen loads

Every screen follows the same path. Using **Schedule** as the example:

1. The browser opens `pages/schedule/schedule.html`.
2. The HTML loads the 3 shared stylesheets (`base`, `layout`, `components`), then its own
   `schedule.css`, then its own script, `schedule.js`.
3. `schedule.js` calls `startPage('schedule', render)` from `shared/components/page.js`.
4. `startPage` asks `shell.js` to draw the navigation, bell and profile button.
5. It then runs the screen's `render` function. That function asks `data/planData.js` (or
   `data/api.js` directly) for data and writes the screen's HTML into `<main>`.
6. Shared pieces (task table, task drawer, fix dialog, pills) are pulled in from
   `shared/components/` as needed.

## 4. How data flows

```
pages/*/*.js ──► data/planData.js ──► data/api.js ──► data/mock/mockApi.js ──► localStorage
 (screens)        (bundles calls)      (one door)      (fake backend)          (saved in browser)
                                                              │
                                                              ├── data/mock/scheduler.js (re-plans)
                                                              └── data/mock/seed.js (first visit only)
```

- **First visit:** `mockApi.js` finds nothing in localStorage, copies the sample data from
  `seed.js` into it, and runs the scheduler once.
- **Every change** (finishing a task, submitting a review, editing preferences, choosing a
  fix) updates localStorage and re-runs `scheduler.js` for the remaining work.
- **To start over,** open the browser console (F12) and run `planoraResetMock()`.
- **To connect a real backend later,** only `data/api.js` needs to change. No screen
  talks to the data source directly.

## 5. Where do I change…?

| I want to change… | Edit |
|---|---|
| The brand colour, background, any colour | `shared/styles/base.css` (top `:root` block) |
| Font sizes, spacing, rounded corners, shadows | `shared/styles/base.css` |
| The sidebar / bottom tab bar / top bar | `shared/styles/layout.css` (look), `shared/components/shell.js` (links) |
| Add or rename a navigation link | `NAV` list at the top of `shared/components/shell.js` |
| Buttons, cards, pills, tables, dialogs | `shared/styles/components.css` |
| Anything that appears on only one screen | that screen's folder in `pages/` |
| An icon | `shared/utils/icons.js` |
| The sample user, goal or tasks | `data/mock/seed.js` (then run `planoraResetMock()`) |
| How tasks are scheduled | `data/mock/scheduler.js` |
| What a data call returns | `data/mock/mockApi.js` |
| The start page | `index.html` (redirect target) |

## 6. Adding a new screen

1. Create `pages/<name>/` and copy any screen's HTML into it as `<name>.html` (e.g. from
   `pages/tasks/tasks.html`). Change the title, description and the script name.
2. Create `pages/<name>/<name>.js`:
   ```js
   import { startPage } from '../../shared/components/page.js';
   startPage('<name>', async main => { main.innerHTML = '<h1>Hello</h1>'; });
   ```
3. Optional: add `pages/<name>/<name>.css` and link it in the HTML after the shared styles.
4. To show it in the navigation, add it to `NAV` in `shared/components/shell.js` with
   `href: '../<name>/<name>.html'`.

## 7. Path conventions

- Screens link to each other with `../<screen>/<screen>.html` (every screen sits two levels deep).
- Screen HTML reaches shared files with `../../shared/...` and images with `../../images/...`.
- A screen's own CSS and JS are linked by file name only (`home.css`, `home.js`), since they sit
  in the same folder.

## 8. Running it

ES modules don't load from `file://`, so serve the folder:

```
cd C:\College\UIUX
python -m http.server 8000
```

Then open http://localhost:8000 (or use VS Code's Live Server on `index.html`).
