# Product Requirements Document (PRD)

**Product Name:** LifeOS – Personal Life Organizer  
**Version:** 1.0  
**Status:** Approved for Development Planning  
**Document Owner:** Product & Engineering Team  

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Project Objectives](#2-project-objectives)
3. [Target Users](#3-target-users)
4. [Technology Stack](#4-technology-stack)
5. [Architecture & Responsibility Boundaries](#5-architecture--responsibility-boundaries)
6. [Functional Requirements](#6-functional-requirements)
7. [Detailed Module Specifications](#7-detailed-module-specifications)
8. [User Authentication](#8-user-authentication)
9. [Database Design and MongoDB Collections](#9-database-design-and-mongodb-collections)
10. [Backend API Requirements](#10-backend-api-requirements)
11. [UI/UX Design Requirements](#11-uiux-design-requirements)
12. [Non-Functional Requirements](#12-non-functional-requirements)
13. [Security Requirements](#13-security-requirements)
14. [Development Phases](#14-development-phases)
15. [Testing Requirements](#15-testing-requirements)
16. [Future Enhancements](#16-future-enhancements)
17. [Project Success Criteria](#17-project-success-criteria)

---

## 1. Project Overview

**LifeOS – Personal Life Organizer** is a full-stack personal productivity web application designed to bring daily planning, execution, reflection, and focus into a single unified workspace. Instead of switching between separate to-do apps, habit trackers, note-taking tools, calendars, and focus timers, users can manage their entire daily workflow inside one cohesive, calm, and distraction-free interface.

LifeOS is built as a beginner-friendly yet production-structured full-stack MERN-style web application (React.js, Node.js, Express.js, and MongoDB Atlas). All persistent user data—including accounts, tasks, habits, notes, calendar events, focus sessions, and user settings—is securely stored in **MongoDB Atlas** and strictly scoped to the authenticated user. **Browser LocalStorage** is reserved strictly for non-sensitive local UI preferences and temporary client-side state (such as cached theme preference, sidebar collapse state, or active Pomodoro countdown recovery).

---

## 2. Project Objectives

| Objective ID | Objective | Measurable Outcome |
| :--- | :--- | :--- |
| **OBJ-01** | Centralize daily productivity workflows | Consolidate tasks, habits, notes, calendar events, analytics, and Pomodoro focus sessions into one web app. |
| **OBJ-02** | Provide an intuitive, low-friction interface | Enable users to view their daily snapshot on the Dashboard and add a task, habit check-in, note, or event in 2–3 clicks. |
| **OBJ-03** | Enforce strict data ownership and persistence | Persist 100% of core user records in MongoDB Atlas isolated by authenticated `userId`. |
| **OBJ-04** | Encourage consistent daily habits and deep focus | Track daily habit streaks and completed Pomodoro sessions and visualize trends in the Progress Tracker. |
| **OBJ-05** | Maintain clean, beginner-friendly architecture | Follow clear separation of concerns across React UI components, Express REST API routes, Mongoose schemas, and LocalStorage UI state. |

---

## 3. Target Users

| User Persona | Description | Primary Needs in LifeOS |
| :--- | :--- | :--- |
| **University Students** | Managing coursework, assignment deadlines, study sessions, and daily routines. | Due-date tracking, Pomodoro study timers, quick class/reference notes, and exam calendar events. |
| **Working Professionals** | Balancing work deliverables, personal errands, recurring habits, and schedule commitments. | Unified Dashboard overview, priority filtering on tasks, weekly calendar view, and distraction-free focus blocks. |
| **Self-Improvement Enthusiasts** | Building long-term consistency in fitness, reading, mindfulness, or learning. | Daily habit completion checkboxes, streak counters, weekly/monthly habit statistics, and progress charts. |
| **Minimalist Planners** | Users tired of bloated, overly complex enterprise productivity suites. | Clean editorial aesthetic, fast navigation, reliable search, and zero visual clutter. |

---

## 4. Technology Stack

### Core Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React.js | Component-based single-page application (SPA), routing, state management, and responsive UI rendering. |
| **Backend Runtime** | Node.js | JavaScript server runtime executing backend API logic. |
| **Backend Framework** | Express.js | RESTful API routing, request validation, authentication middleware, and centralized error handling. |
| **Primary Database** | MongoDB Atlas | Cloud-hosted NoSQL database storing all persistent user data and cross-device records. |
| **Local UI Storage** | Browser LocalStorage | Lightweight storage strictly for local preferences and temporary UI state (theme cache, sidebar state, temporary timer state). |
| **UI/UX Design** | Google Stitch | Interface ideation, screen layout generation, and design system alignment. |
| **AI Coding Agent** | Google Antigravity | Assisted architecture planning, code generation, debugging, and documentation workflows. |

### Recommended Supporting Libraries (Beginner-Friendly)

| Area | Recommended Package / Tool | Reason |
| :--- | :--- | :--- |
| **Frontend Routing** | `react-router-dom` | Clean client-side navigation across all 8 modules and auth pages. |
| **HTTP Client** | `axios` or native `fetch` | Communicating with Express REST endpoints with auth headers/cookies. |
| **Charts (Progress Tracker)** | `recharts` or `chart.js` | Simple, responsive bar/line/donut charts in React. |
| **Icons** | `lucide-react` | Crisp, minimal line icons matching the calm design aesthetic. |
| **MongoDB ODM** | `mongoose` | Schema modeling, validation, and user-scoped queries for MongoDB Atlas. |
| **Auth & Security** | `bcryptjs`, `jsonwebtoken` | Password hashing and stateless JWT verification middleware. |
| **Environment Config** | `dotenv`, `cors` | Managing secrets (`MONGO_URI`, `JWT_SECRET`) and frontend-backend origin access. |

---

## 5. Architecture & Responsibility Boundaries

To keep the codebase clean and easy to maintain, responsibilities are strictly divided across Frontend, Backend, MongoDB Atlas, and Browser LocalStorage.

### System Layer Responsibilities

| Responsibility Area | Frontend (React.js) | Backend (Node.js + Express.js) | Database (MongoDB Atlas) | Browser LocalStorage |
| :--- | :--- | :--- | :--- | :--- |
| **User Interface & Routing** | Renders pages, forms, modals, charts, and theme classes. | Not applicable. | Not applicable. | Stores `lifeos_theme` cache and `lifeos_sidebar_collapsed` for instant render before/between loads. |
| **Authentication** | Submits login/register forms; redirects unauthenticated users. | Validates credentials, hashes passwords, signs/verifies JWT tokens, protects routes. | Stores `users` documents (`email`, `passwordHash`, `name`). | Stores non-sensitive UI flags only (if JWT is stored in HTTP-only cookies, zero auth secrets touch LocalStorage; if token-based for beginner setup, keep strictly minimal and clear on logout). |
| **Business Logic & Aggregation** | Formats dates, applies quick client-side UI filtering, manages active timer countdown display. | Enforces ownership (`req.user.id`), validates payloads, calculates dashboard summaries, streaks, and progress analytics. | Stores canonical tasks, habits, habit logs, notes, events, and focus sessions. | Temporarily holds active Pomodoro countdown state (`endTimestamp`, `mode`, `isRunning`) so a page refresh does not lose an ongoing session. |
| **User Preferences** | Updates theme and Pomodoro defaults in UI immediately and syncs with backend. | Validates and persists user profile and preference updates. | Stores authoritative `preferences` inside user profile/settings document. | Mirrors theme (`light` / `dark`) locally to prevent white flash on page reload. |

### LocalStorage Policy (Strict Boundary)

Browser LocalStorage **MUST ONLY** be used for:
- Instant theme caching (`light` or `dark`) synced with database settings.
- Sidebar collapsed/expanded state.
- Temporary Pomodoro timer state during an active/paused session (cleared upon completion/reset/logout).
- Temporary UI filters or unsaved form draft state (optional, non-sensitive).

Browser LocalStorage **MUST NEVER** be used as the primary database for tasks, habits, notes, calendar events, or focus session history.

---

## 6. Functional Requirements

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-01** | Users must be able to register an account, log in, stay authenticated across reloads, and log out securely. | Must Have |
| **FR-02** | Authenticated users must see a personalized Dashboard summarizing today's date, tasks, habits, upcoming events, and productivity metrics. | Must Have |
| **FR-03** | Users must be able to create, view, edit, complete, search, filter, and delete To-Do tasks with priorities and due dates. | Must Have |
| **FR-04** | Users must be able to create, edit, and delete daily habits, toggle completion for today, and view streak, weekly, and monthly statistics. | Must Have |
| **FR-05** | Users must be able to create, read, edit, delete, and search personal notes stored in MongoDB Atlas. | Must Have |
| **FR-06** | Users must be able to view a Calendar in both monthly and weekly modes and create, edit, and delete events and deadlines. | Must Have |
| **FR-07** | Users must be able to view Progress Tracker analytics covering daily/weekly productivity, completed tasks, habit completion rates, and focus sessions via charts. | Must Have |
| **FR-08** | Users must be able to run a customizable Pomodoro Timer (work, short break, long break) with start, pause, reset, and persistent focus session history. | Must Have |
| **FR-09** | Users must be able to manage Light/Dark theme, profile details, preferences, Pomodoro durations, and logout in Settings. | Must Have |
| **FR-10** | Every database query and mutation must isolate data so users can only access and modify their own records. | Must Have |

---

## 7. Detailed Module Specifications

### 7.1 Module 1: Dashboard

**Purpose:** Act as the user's daily command center upon login, summarizing what matters today without overwhelming detail.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Personalized Welcome Message** | Display greeting based on time of day (e.g., *"Good morning, Sonal"*) using authenticated user's name. | Return `user.name` from `/api/auth/me` or `/api/dashboard/summary`. |
| **Current Date & Daily Overview** | Render formatted current date (day, month, date, year) and high-level daily status chips. | Server provides consistent daily counts anchored to user's date/timezone parameter. |
| **Task Completion Summary** | Display completed vs. pending tasks for today and overall completion percentage bar; quick toggle support optional. | Aggregate `tasks` where `userId` matches and `dueDate` is today (plus overdue count). |
| **Habit Progress** | Show today's active habits progress (e.g., `3 / 5 completed`) with quick check-off or link to Habit Tracker. | Query `habits` and `habitLogs` for current date to calculate completion count and active streaks. |
| **Upcoming Events** | Display the next 3–5 upcoming calendar events/deadlines sorted chronologically. | Query `events` where `userId` matches and `startDate >= today`, sorted ascending, limited to 5. |
| **Productivity Overview** | Render compact summary cards (e.g., Focus minutes today, Weekly completion score, Current top streak). | Aggregate today's/week's `focusSessions`, `tasks`, and `habitLogs` via `/api/dashboard/summary`. |

---

### 7.2 Module 2: To-Do List

**Purpose:** Manage actionable tasks with clear priorities, deadlines, and fast search/filtering.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Add, Edit & Delete Tasks** | Modal or inline form for creating/editing tasks (`title`, `description`, `priority`, `dueDate`); delete confirmation prompt. | `POST`, `PATCH`, `DELETE` `/api/tasks` endpoints validating fields and verifying `task.userId === req.user.id`. |
| **Mark Tasks as Completed** | Single-click checkbox with instant visual state update (strikethrough + muted styling). | `PATCH /api/tasks/:id` updating `completed` boolean and `completedAt` timestamp in MongoDB. |
| **Task Priorities** | Support three priority levels (`Low`, `Medium`, `High`) rendered as subtle, color-coded badges. | Store `priority` enum (`low`, `medium`, `high`) with default `medium`. |
| **Due Dates** | Date picker input; visually flag overdue uncompleted tasks cleanly. | Store ISO `dueDate` in MongoDB; support sorting by `dueDate`. |
| **Search & Filters** | Real-time search input (by title/description) + filter controls (`All`, `Pending`, `Completed`, priority filter, `Today` / `Overdue`). | Support query parameters (`?search=&status=&priority=`) on `GET /api/tasks` for scalable server-side filtering. |

---

### 7.3 Module 3: Habit Tracker

**Purpose:** Help users build daily consistency through simple check-ins, streak feedback, and weekly/monthly insights.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Create, Edit & Delete Habits** | Form for habit `title`, `category` (optional), `frequency` (`daily`), and target icon/color tag. | CRUD endpoints `/api/habits` storing habit definitions scoped to `userId`. |
| **Daily Habit Completion** | Interactive daily check-in button/card for today (and optional recent days) showing immediate state feedback. | `POST /api/habits/:id/toggle` inserts or removes a completion entry in `habitLogs` for `(habitId, userId, dateKey)`. |
| **Streak Tracking** | Display `Current Streak` (consecutive days) and `Best Streak` badge on each habit card. | Backend computes consecutive completion days ending today/yesterday from `habitLogs` and returns streak counts. |
| **Weekly & Monthly Statistics** | Render 7-day dot/bar matrix per habit and a monthly completion percentage / calendar heatmap summary. | Backend aggregates `habitLogs` over last 7 days and current 30-day/calendar month window per habit. |

---

### 7.4 Module 4: Personal Notes

**Purpose:** Provide a clean, searchable space to capture personal information, ideas, checklists, and reference snippets.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Create & Edit Notes** | Two-pane or card-grid + editor layout with `title`, `content`, optional `category`/`tags`, and `isPinned` toggle. | `POST /api/notes` and `PATCH /api/notes/:id` saving rich text/plain markdown and updating `updatedAt`. |
| **Delete Notes** | Delete action with confirmation dialog to prevent accidental loss of personal information. | `DELETE /api/notes/:id` permanently removes the user-owned note from MongoDB. |
| **Search Notes** | Search bar filtering notes by title, body content, or tag. | `GET /api/notes?search=...` using case-insensitive regex or MongoDB text index scoped by `userId`. |
| **Save Personal Information** | Clear "Saved" indicator when changes persist to database; pin important reference notes to top. | Store all note fields securely in `notes` collection in MongoDB Atlas associated with `userId`. |

---

### 7.5 Module 5: Calendar

**Purpose:** Visualize schedules, important dates, and deadlines across monthly and weekly timelines.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Monthly & Weekly Views** | Toggle switch between `Month` grid view and `Week` time/day column view; next/previous/today navigation buttons. | `GET /api/events?start=...&end=...` returns all events overlapping the visible date range for `req.user.id`. |
| **Create & Manage Events** | Click any date/slot or "New Event" button to create, edit, or delete an event (`title`, `description`, `startDate`, `endDate`, `allDay`, `eventType`). | `POST`, `PATCH`, `DELETE` `/api/events` with date validation (`endDate >= startDate`). |
| **Important Dates & Deadlines** | Visually distinguish `Event`, `Deadline`, and `Important Date` types; optionally surface tasks with due dates in calendar view. | Store `type` (`event`, `deadline`, `reminder`) on `events`; optionally expose `/api/calendar/overview` combining events and dated tasks. |

---

### 7.6 Module 6: Progress Tracker

**Purpose:** Turn daily activity across tasks, habits, and focus timers into clear visual insights.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Daily & Weekly Productivity** | Range selector (`Today`, `Last 7 Days`, `Last 30 Days`) and KPI summary cards. | `GET /api/analytics/overview?range=7d` computes aggregated metrics from MongoDB collections. |
| **Completed Task Statistics** | Display total completed vs. pending tasks, completion rate %, and breakdown by priority. | Aggregate `tasks` grouped by `completed` status, `priority`, and `completedAt` date. |
| **Habit Completion Statistics** | Display overall habit consistency % and per-habit completion comparison bar chart. | Aggregate `habitLogs` against active `habits` over the selected period. |
| **Focus Session Statistics** | Display total focus minutes, total completed Pomodoro sessions, and daily focus trend. | Sum `durationMinutes` and count completed `work` sessions in `focusSessions` grouped by date. |
| **Progress Charts** | Render clean, minimal charts (bar chart for daily tasks/focus, line/area chart for weekly trend, donut for task priority). | Return chart-ready arrays `[{ date, tasksCompleted, habitsCompleted, focusMinutes }]`. |

---

### 7.7 Module 7: Pomodoro Timer

**Purpose:** Support deep focus work blocks and structured breaks while logging focus productivity automatically.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Start, Pause & Reset** | Interactive circular/minimal countdown timer with `Start`, `Pause`, and `Reset` controls; updates browser tab title while active. | No backend write needed on tick; temporary countdown state (`mode`, `remainingSeconds`/`endTime`, `isRunning`) stored in LocalStorage for accidental reload recovery. |
| **Work Sessions** | Default `25 min` work session mode; optional link to a task from To-Do List. | On session completion, frontend calls `POST /api/focus-sessions` with `type: 'work'`, `durationMinutes`, `completedAt`, optional `taskId`. |
| **Short & Long Breaks** | Mode switcher for `Work`, `Short Break` (default `5 min`), and `Long Break` (default `15 min`); subtle completion chime/notification. | Optionally log breaks or filter history primarily on completed `work` sessions in `focusSessions`. |
| **Customizable Timer Duration** | Allow adjusting durations in Settings (and/or quick timer config modal) with validation (e.g., 1–120 minutes). | Persist user's `pomodoroSettings` (`workDuration`, `shortBreakDuration`, `longBreakDuration`) inside `users.preferences` in MongoDB. |
| **Focus Session History** | Display recent focus sessions list (date, time, duration, session type, linked task). | `GET /api/focus-sessions` returns paginated/recent session logs sorted newest-first for `req.user.id`. |

---

### 7.8 Module 8: Settings

**Purpose:** Allow users to personalize their experience, manage account information, configure Pomodoro defaults, and sign out safely.

| Feature | Frontend Responsibility | Backend & Database Responsibility |
| :--- | :--- | :--- |
| **Light & Dark Themes** | Instant toggle between Light Mode (primary design system) and Dark Mode via CSS variables/data attribute; cache in LocalStorage. | Persist `preferences.theme` (`light` \| `dark`) in MongoDB via `PATCH /api/settings` so theme follows user across devices. |
| **Profile Settings** | Form to update display `name` (and view read-only or editable `email`) plus optional password change form. | `PATCH /api/settings/profile` validates inputs; password change verifies `currentPassword` before saving new `passwordHash`. |
| **User Preferences** | Configure preferences such as default start page, week start day (`Monday` / `Sunday`), and time format (`12h` / `24h`). | Store preferences object inside the `users` document in MongoDB Atlas. |
| **Pomodoro Customization** | Inputs for Work Duration, Short Break Duration, Long Break Duration, and optional auto-start breaks toggle. | Validate numeric bounds and save to `users.preferences.pomodoro` in MongoDB Atlas. |
| **Logout** | Clear client auth state, clear temporary LocalStorage UI/timer cache (preserving only non-sensitive theme if desired), and redirect to `/login`. | If using HTTP-only cookies, `POST /api/auth/logout` clears the auth cookie on the server. |

---

## 8. User Authentication

### Authentication Flow

1. **Registration (`POST /api/auth/register`)**
   - User submits `name`, `email`, and `password`.
   - Backend validates email format, checks uniqueness, hashes password using `bcryptjs` (salt rounds ≥ 10), creates user with default preferences, and issues a signed JWT.
2. **Login (`POST /api/auth/login`)**
   - User submits `email` and `password`.
   - Backend looks up user by lowercase email, compares password hash, and returns JWT + sanitized user profile (never returning `passwordHash`).
3. **Session Verification (`GET /api/auth/me`)**
   - On app load, frontend checks authentication status and fetches current user profile and database-backed preferences.
4. **Route Protection Middleware (`authMiddleware`)**
   - Extracts JWT from `Authorization: Bearer <token>` header (or `HttpOnly` cookie), verifies signature and expiration using `JWT_SECRET`, attaches `req.user = { id: decoded.userId }`, and returns `401 Unauthorized` if invalid or missing.
5. **Strict User Data Isolation**
   - Every database query (`find`, `findOne`, `updateOne`, `deleteOne`, `aggregate`) **must** include `userId: req.user.id` in its filter criteria.

---

## 9. Database Design and MongoDB Collections

All persistent data lives in **MongoDB Atlas**. Every domain collection includes a `userId` field referencing `users._id` and indexed for fast user-scoped queries.

### Collection Overview

| Collection | Purpose | Key Reference |
| :--- | :--- | :--- |
| `users` | Account credentials, profile info, and saved preferences | Primary user entity (`_id`) |
| `tasks` | To-Do items with priority, due date, and completion state | `userId` → `users._id` |
| `habits` | Habit definitions created by the user | `userId` → `users._id` |
| `habitLogs` | Daily completion records per habit and calendar date | `userId` → `users._id`, `habitId` → `habits._id` |
| `notes` | Personal notes and pinned reference information | `userId` → `users._id` |
| `events` | Calendar events, important dates, and deadlines | `userId` → `users._id` |
| `focusSessions` | Completed Pomodoro work/break session logs | `userId` → `users._id`, optional `taskId` → `tasks._id` |

### Detailed Schema Definitions

#### 1. `users`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Auto-generated primary key |
| `name` | String | Yes | Trimmed display name |
| `email` | String | Yes | Unique, lowercase, indexed |
| `passwordHash` | String | Yes | Bcrypt hashed password (`select: false` in Mongoose) |
| `preferences.theme` | String | No | `'light'` (default) \| `'dark'` |
| `preferences.weekStartsOn` | String | No | `'monday'` (default) \| `'sunday'` |
| `preferences.timeFormat` | String | No | `'12h'` (default) \| `'24h'` |
| `preferences.pomodoro.workDuration` | Number | No | Default `25` (minutes) |
| `preferences.pomodoro.shortBreakDuration` | Number | No | Default `5` (minutes) |
| `preferences.pomodoro.longBreakDuration` | Number | No | Default `15` (minutes) |
| `createdAt` / `updatedAt` | Date | Yes | Managed via Mongoose `timestamps: true` |

#### 2. `tasks`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Indexed reference to `users._id` |
| `title` | String | Yes | Max 200 chars |
| `description` | String | No | Optional task details |
| `priority` | String | Yes | `'low'` \| `'medium'` (default) \| `'high'` |
| `dueDate` | Date | No | Optional deadline date |
| `completed` | Boolean | Yes | Default `false` |
| `completedAt` | Date | No | Set when marked completed; `null` when reopened |
| `createdAt` / `updatedAt` | Date | Yes | Timestamps |

#### 3. `habits`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Indexed reference to `users._id` |
| `title` | String | Yes | e.g., *"Read 20 pages"* |
| `description` | String | No | Optional motivation or cue |
| `category` | String | No | e.g., `'Health'`, `'Learning'`, `'Mindfulness'` |
| `isArchived` | Boolean | Yes | Default `false` |
| `createdAt` / `updatedAt` | Date | Yes | Timestamps |

#### 4. `habitLogs`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Reference to `users._id` |
| `habitId` | ObjectId | Yes | Reference to `habits._id` |
| `dateKey` | String | Yes | Normalized `YYYY-MM-DD` date string |
| `completedAt` | Date | Yes | Timestamp of check-in |

> **Index Recommendation:** Compound unique index on `{ userId: 1, habitId: 1, dateKey: 1 }` to prevent duplicate check-ins on the same day.

#### 5. `notes`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Indexed reference to `users._id` |
| `title` | String | Yes | Note title |
| `content` | String | No | Note body text / markdown |
| `category` | String | No | Optional folder/category label |
| `isPinned` | Boolean | Yes | Default `false` |
| `createdAt` / `updatedAt` | Date | Yes | Timestamps |

#### 6. `events`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Indexed reference to `users._id` |
| `title` | String | Yes | Event title |
| `description` | String | No | Location, agenda, or notes |
| `startDate` | Date | Yes | Indexed start date/time |
| `endDate` | Date | Yes | End date/time (`>= startDate`) |
| `allDay` | Boolean | Yes | Default `false` |
| `type` | String | Yes | `'event'` (default) \| `'deadline'` \| `'important'` |
| `createdAt` / `updatedAt` | Date | Yes | Timestamps |

#### 7. `focusSessions`
| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes | Primary key |
| `userId` | ObjectId | Yes | Indexed reference to `users._id` |
| `sessionType` | String | Yes | `'work'` \| `'short_break'` \| `'long_break'` |
| `durationMinutes` | Number | Yes | Completed session length in minutes |
| `taskId` | ObjectId | No | Optional linked task (`tasks._id`) |
| `completedAt` | Date | Yes | Timestamp when session ended |
| `createdAt` | Date | Yes | Timestamp |

---

## 10. Backend API Requirements

All API routes are prefixed with `/api` and return consistent JSON payloads (`{ success, data, message }`). Protected routes require `authMiddleware`.

### Authentication & Settings Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return token/cookie |
| `POST` | `/api/auth/logout` | Protected | Clear session/cookie (if cookie-based) |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile & preferences |
| `PATCH` | `/api/settings/profile` | Protected | Update user `name` or change password |
| `PATCH` | `/api/settings/preferences` | Protected | Update theme, week start, time format, and Pomodoro defaults |

### Module Resource Endpoints

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `GET` | `/api/dashboard/summary` | Return daily task summary, today's habits, upcoming events, and productivity snapshot |
| **To-Do List** | `GET` | `/api/tasks` | List tasks with optional query params (`search`, `status`, `priority`, `due`) |
| **To-Do List** | `POST` | `/api/tasks` | Create a new task |
| **To-Do List** | `PATCH` | `/api/tasks/:id` | Update task fields or toggle completion |
| **To-Do List** | `DELETE` | `/api/tasks/:id` | Delete a task |
| **Habit Tracker** | `GET` | `/api/habits` | List habits with today's status, current/best streaks, and weekly/monthly stats |
| **Habit Tracker** | `POST` | `/api/habits` | Create a new habit |
| **Habit Tracker** | `PATCH` | `/api/habits/:id` | Edit habit details |
| **Habit Tracker** | `DELETE` | `/api/habits/:id` | Delete habit and its associated logs |
| **Habit Tracker** | `POST` | `/api/habits/:id/toggle` | Toggle completion log for a specific `dateKey` (`YYYY-MM-DD`) |
| **Personal Notes** | `GET` | `/api/notes` | List notes with optional `search` and `category` filters |
| **Personal Notes** | `POST` | `/api/notes` | Create a new note |
| **Personal Notes** | `PATCH` | `/api/notes/:id` | Update note content, title, category, or pinned state |
| **Personal Notes** | `DELETE` | `/api/notes/:id` | Delete a note |
| **Calendar** | `GET` | `/api/events` | Fetch events within `start` and `end` date query range |
| **Calendar** | `POST` | `/api/events` | Create a calendar event or deadline |
| **Calendar** | `PATCH` | `/api/events/:id` | Update an existing event |
| **Calendar** | `DELETE` | `/api/events/:id` | Delete an event |
| **Progress Tracker** | `GET` | `/api/analytics/overview` | Fetch daily/weekly task, habit, and focus chart data (`?range=7d\|30d`) |
| **Pomodoro Timer** | `GET` | `/api/focus-sessions` | List recent focus sessions for the authenticated user |
| **Pomodoro Timer** | `POST` | `/api/focus-sessions` | Record a completed Pomodoro session |

### Standard HTTP Status Codes

- `200 OK` / `201 Created`: Successful read/write operation.
- `400 Bad Request`: Missing or invalid input fields.
- `401 Unauthorized`: Missing, expired, or invalid authentication token.
- `404 Not Found`: Resource does not exist or does not belong to the authenticated user.
- `409 Conflict`: Duplicate registration email.
- `500 Internal Server Error`: Unexpected server/database error (logged on server, safe message returned to client).

---

## 11. UI/UX Design Requirements

### Design Philosophy

LifeOS should feel **calm, editorial, minimal, and trustworthy**. Layouts must prioritize generous whitespace, clear typographic hierarchy, crisp card boundaries, and scannable data.

**Explicitly Avoid:**
- Excessive or flashy gradients
- Neon or oversaturated accent colors
- Heavy drop shadows, glassmorphism clutter, or unnecessary animations
- Dense dashboards packed with competing widgets

### Color Design System (Light Theme — Primary)

| Role | Hex Code | Usage Guidelines |
| :--- | :--- | :--- |
| **Main Background** | `#F4F5F0` | Primary application canvas behind content cards |
| **Cards** | `#FFFFFF` | Elevated content containers, modals, forms, and widgets |
| **Sidebar** | `#263C31` | Left navigation rail with high-contrast light text/icons |
| **Primary Buttons** | `#263C31` | Primary CTAs (*Add Task*, *Save Note*, *Start Focus*) |
| **Soft Sage** | `#DCE8DE` | Active pills, subtle hover fills, progress tracks, soft badges |
| **Main Text** | `#26342C` | Headings, primary copy, form labels, key metrics |
| **Secondary Text** | `#737D75` | Subtitles, timestamps, metadata, placeholder text |
| **Borders** | `#E4E8E1` | Subtle 1px card borders, dividers, table rows, input outlines |
| **Warm Accent** | `#E9D9BD` | Gentle highlights, streak badges, warm emphasis chips |

### Dark Theme Guidance (Settings Toggle)

When the user switches to **Dark Theme** in Settings, preserve the same botanical forest-and-sage personality with muted dark surfaces (e.g., deep forest slate backgrounds `#161E1A`, elevated card surfaces `#1E2823`, subtle borders `#2D3B34`, soft off-white text `#E8EDE9`, and sage/warm muted accents) without introducing neon tones.

### Layout & Responsive Structure

- **Desktop (≥ 1024px):** Persistent left sidebar (`#263C31`, ~240px wide, collapsible) + spacious main workspace (`#F4F5F0`) with a clean top header (page title, date, quick action or user avatar).
- **Tablet & Mobile (< 1024px):** Collapsible drawer sidebar triggered via hamburger menu; single-column stacked cards; touch-friendly 44px minimum tap targets.
- **Google Stitch Alignment:** Screen layouts and component proportions should be prototyped/refined in **Google Stitch** using the exact color tokens above before or alongside React implementation.

---

## 12. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Performance** | Initial authenticated dashboard load should complete within 2 seconds on a standard broadband connection; API endpoints should respond within 300ms for typical user dataset sizes. |
| **Usability** | A first-time user should be able to understand all 8 modules and complete core actions (create task, check habit, write note, run timer) without a manual. |
| **Responsiveness** | Full usability across desktop (`1440px`), laptop (`1280px`), tablet (`768px`), and mobile (`375px`) viewports. |
| **Maintainability** | Modular React components per feature, clean Express controller/route/model separation, and consistent code formatting. |
| **Reliability** | Graceful loading states, empty states (with helpful prompts), and non-crashing error banners when network requests fail. |

---

## 13. Security Requirements

| Requirement ID | Security Control |
| :--- | :--- |
| **SEC-01** | **Password Hashing:** Passwords must be hashed using `bcryptjs` before storage; plaintext passwords must never be logged or stored. |
| **SEC-02** | **JWT Protection:** Authentication tokens must be signed with a strong environment-stored `JWT_SECRET` and have an explicit expiration (e.g., `7d`). |
| **SEC-03** | **Authorization Scoping:** Every backend query and mutation must filter by `req.user.id` so User A cannot read, edit, or delete User B's records even if guessing an object ID. |
| **SEC-04** | **Input Validation & Sanitization:** Validate required fields, data types, string lengths, and enum values on the backend; sanitize inputs to mitigate NoSQL injection. |
| **SEC-05** | **Environment Secrets:** `MONGO_URI` and `JWT_SECRET` must reside exclusively in backend `.env` files (never committed to Git or exposed in React frontend bundles). |
| **SEC-06** | **CORS Restriction:** Configure Express `cors` to allow requests only from trusted frontend origins. |
| **SEC-07** | **LocalStorage Hygiene:** Never store passwords, MongoDB credentials, or sensitive personal records in Browser LocalStorage. |

---

## 14. Development Phases

A structured, beginner-friendly build sequence:

### Phase 1: Foundation & Setup
- Initialize project structure (`client/` for React, `server/` for Node/Express).
- Configure MongoDB Atlas cluster, `.env` variables, and database connection.
- Implement Design System CSS variables (`#F4F5F0`, `#FFFFFF`, `#263C31`, etc.) and base layout shell (Sidebar + Header).

### Phase 2: Authentication & User Settings
- Build `users` Mongoose schema, `/api/auth/*` routes, and JWT middleware.
- Build Register and Login pages in React with protected route wrapper.
- Implement Settings module (Profile, Preferences, Light/Dark theme persistence in MongoDB + LocalStorage cache, Logout).

### Phase 3: Core Daily Productivity Modules
- **To-Do List:** Task schema, CRUD API, search/filter controls, priority badges, due dates.
- **Habit Tracker:** Habit & HabitLog schemas, daily toggle endpoint, streak calculation, weekly/monthly views.
- **Personal Notes:** Notes schema, CRUD API, pinning, and search functionality.

### Phase 4: Scheduling, Focus & Analytics
- **Calendar:** Events schema, date-range queries, Monthly and Weekly calendar views, event modal.
- **Pomodoro Timer:** Timer engine with Work/Short Break/Long Break, LocalStorage active-timer recovery, customizable durations from Settings, and `focusSessions` persistence.
- **Progress Tracker:** Analytics aggregation endpoint and visual charts.

### Phase 5: Dashboard Integration & Polish
- Build `/api/dashboard/summary` endpoint and wire all Dashboard summary cards.
- Add empty states, loading skeletons, toast notifications, responsive mobile drawer, and final QA.

---

## 15. Testing Requirements

| Test Type | Scope | Acceptance Criteria |
| :--- | :--- | :--- |
| **API & Integration Testing** | Auth, Tasks, Habits, Notes, Events, Focus Sessions, Settings, Analytics endpoints (e.g., via Postman / Thunder Client / automated tests). | All endpoints return expected status codes, persist accurately to MongoDB Atlas, and reject unauthenticated or cross-user requests (`401`/`404`). |
| **Authentication & Isolation Testing** | Register, Login, Protected Routes, Logout, Multi-user isolation. | User B cannot view, modify, or delete any item created by User A. |
| **UI & Functional Testing** | All 8 modules across desktop and mobile viewports. | All CRUD flows, search/filters, calendar view switches, Pomodoro start/pause/reset/save, and Light/Dark theme toggles work without console errors. |
| **Persistence & LocalStorage Testing** | Page refresh and cross-session checks. | Database records survive full browser clear; LocalStorage recovers active Pomodoro timer and caches theme without holding primary domain data. |

---

## 16. Future Enhancements

Features intentionally deferred beyond v1.0 to keep the initial build clean and achievable:
- **Recurring Tasks:** Automatic daily/weekly/monthly task regeneration.
- **Subtasks & Checklists:** Nested step-by-step checklists inside tasks.
- **Calendar External Sync:** Two-way or one-way sync with Google Calendar (`.ics` export/import).
- **Rich Text / Markdown Preview:** Full markdown formatting toolbar inside Personal Notes.
- **Browser Push Notifications:** Desktop alerts for upcoming calendar deadlines and completed Pomodoro sessions.
- **Data Export:** One-click JSON/CSV export of tasks, notes, and habit history.

---

## 17. Project Success Criteria

LifeOS v1.0 will be considered complete and successful when:

1. **End-to-End Persistence:** All 8 modules are connected to Express.js APIs and persist user-scoped data reliably in MongoDB Atlas.
2. **Strict Data Isolation:** Authentication protects every user route, and no user can access another user's records.
3. **Proper Storage Separation:** MongoDB Atlas serves as the single source of truth for all user data, while Browser LocalStorage is restricted strictly to local UI preferences and temporary timer/UI state.
4. **Design Fidelity:** The UI cleanly reflects the specified color system (`#F4F5F0`, `#FFFFFF`, `#263C31`, `#DCE8DE`, `#26342C`, `#737D75`, `#E4E8E1`, `#E9D9BD`) across both desktop and mobile viewports without clutter.
5. **Verified Core Flows:** A user can register, log in, manage tasks/habits/notes/events, complete a Pomodoro session, review charts in Progress Tracker, toggle themes in Settings, and see real-time updates reflected on the Dashboard.
