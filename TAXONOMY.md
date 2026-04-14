# Tempo App - Structure Guide

This document explains how the Tempo app is organized in simple, everyday language. No coding knowledge needed.

---

## What is Tempo?

Tempo is a focus tracking app that helps you understand your work habits. It tracks when you work, what distracts you, and shows you patterns about when you're most productive.

---

## Screens (Pages You Can Visit)

### 1. Login / Sign Up

**What it does:** This is the front door to the app.

- New users create an account with their email and password
- Returning users sign in to access their data
- Your data is private and tied to your account

### 2. Dashboard

**What it does:** Your home base showing today's progress at a glance.

- See how much you've focused today
- View how many work sessions you've completed
- Check your quality score (how distraction-free your sessions were)
- Track your streak (consecutive days of focus sessions)
- See a timeline of today's work blocks
- Quick access to recent sessions

### 3. Start Session

**What it does:** Set up a new focus session before you begin working.

- Choose what you're working on (like "Product Strategy" or "Email Triage")
- Pick how long you want to work (25, 45, 60, or 90 minutes, or open-ended)
- Select the type of work (Deep Work, Meetings, Creative, or Admin)
- Press start when you're ready

### 4. Active Session

**What it does:** The screen you see while you're working.

- Shows a big timer counting down (or up for open sessions)
- Lets you pause if you need a break
- Has a button to log distractions when they happen
- Shows a feed of what's happened during the session
- Allows you to end the session when you're done

### 5. Session Complete

**What it does:** Shows you how well your session went.

- Displays your quality score as a ring graphic
- Shows total time worked
- Lists how many distractions occurred
- Shows a timeline of when distractions happened
- Lets you write notes about the session
- Options to finish or start another session

### 6. History

**What it does:** A log of all your past focus sessions.

- Search through your sessions by name
- Filter by date range or session type
- See details like duration, distractions, and quality
- Expand any session to see full details (distraction log, notes, flow analysis)
- Export your data as a spreadsheet (CSV)

### 7. Insights

**What it does:** Reveals patterns about your focus habits over time.

- Filter by time period (last 7 days, 30 days, or year)
- Filter by session type
- See a heatmap showing your best focus hours
- View which part of the day works best for you
- Identify your most common distraction sources
- Track how your quality score changes over time

### 8. Profile

**What it does:** Your account information.

- View and update your name and email
- See your account details
- Manage your profile picture

### 9. Settings

**What it does:** Customize how the app works for you.

- Change notification preferences
- Adjust default session settings
- Manage account options

---

## Building Blocks (Visual Components)

These are the smaller pieces that make up each screen.

### Sidebar

**What it is:** The menu on the left side of every screen.

- Shows the Tempo logo at the top
- Has links to Dashboard, Start Session, History, and Insights
- Profile and Settings links at the bottom
- Highlights which page you're currently on

### Header

**What it is:** The bar at the top of each page.

- Shows notifications (bell icon)
- Help button (question mark)
- Your profile picture for quick access

### Stats Cards

**What they are:** Small boxes showing key numbers.

- Each card has a label (like "Focus Time" or "Sessions Today")
- Shows a big number or value
- Some have small icons
- Used on the Dashboard to show today's progress

### Timeline

**What it is:** A visual bar showing when you worked during the day.

- Runs from midnight to midnight (00:00 to 24:00)
- Colored blocks show your focus sessions
- Different colors for different session types
- Helps you see your work pattern at a glance

### Timer

**What it is:** The big clock shown during active sessions.

- Large, easy-to-read numbers (like 42:18)
- Counts down for timed sessions
- Counts up for open-ended sessions
- Progress bar shows how far through you are

### Session Table

**What it is:** A list showing multiple sessions with details.

- Columns for date, name, duration, type, distractions, and quality
- Click on a row to see more details
- Used in Dashboard (recent sessions) and History page

### Quality Ring

**What it is:** A circular graphic showing your session quality.

- Number in the center (0-100 score)
- Ring fills up based on the score
- Green for high quality, yellow for medium, red for low
- Shows on Session Complete screen

### Distraction Logger

**What it is:** A popup for recording distractions during a session.

- Choose if it was internal (your own thoughts) or external (notification, person)
- Pick a category (Communication, Software, Phone, etc.)
- Optionally add a description
- Quick to use so you can get back to work

### Activity Feed

**What it is:** A list of events during your session.

- Shows when the session started
- Lists each distraction you logged with time and details
- Shows milestones (like reaching 50% completion)
- Helps you review what happened

### Heatmap

**What it is:** A grid showing your focus intensity patterns.

- Days of the week across the top
- Hours of the day down the side
- Darker squares mean more focus time
- Helps identify your best working hours

### Charts

**What they are:** Graphs showing trends and comparisons.

- Bar charts compare morning vs. afternoon vs. evening
- Line charts show quality trends over time
- Horizontal bars show distraction categories
- All update based on your selected time range

### Empty States

**What they are:** Friendly messages shown when there's no data yet.

- Appear when you first use the app
- Explain what you'll see once you start tracking
- Have a call-to-action button to get started
- Make the app feel welcoming, not broken

---

## User Journeys (How Screens Connect)

### Journey 1: New User Getting Started

1. **Sign Up** → Create your account
2. **Dashboard** → See empty state with "Start Your First Session" prompt
3. **Start Session** → Set up your first focus block
4. **Active Session** → Work with the timer running
5. **Session Complete** → See your first quality score
6. **Dashboard** → Now shows your session in Recent Sessions

### Journey 2: Regular Focus Session

1. **Dashboard** → Review today's progress
2. **Start Session** → Quick setup (your recent tasks are suggested)
3. **Active Session** → Focus on work, log any distractions
4. **Session Complete** → Add notes, view results
5. **Dashboard** → Updated stats and timeline

### Journey 3: Reviewing Your Patterns

1. **Dashboard** → Notice your streak or quality trends
2. **History** → Search for specific sessions or filter by type
3. **Insights** → Discover when you focus best
4. **Insights** → Identify your main distraction sources
5. **Start Session** → Apply insights (work during your best hours)

### Journey 4: Ending a Session Early

1. **Active Session** → Click "End Session" before timer finishes
2. **Session Complete** → See partial session results
3. **Dashboard** → Session still counts toward your stats

---

## How Data Flows

```
You start a session
        ↓
Timer runs, you log distractions
        ↓
Session ends (timer or manual)
        ↓
Quality score is calculated
        ↓
Data saved to your account
        ↓
Dashboard and Insights update
        ↓
Patterns emerge over time
```

---

## Key Terms


| Term              | Meaning                                                                          |
| ----------------- | -------------------------------------------------------------------------------- |
| **Session**       | A block of focused work time                                                     |
| **Quality Score** | A number (0-100) showing how distraction-free your session was                   |
| **Distraction**   | Any interruption during a session (internal thought or external interruption)    |
| **Streak**        | Consecutive days where you completed at least one session                        |
| **Deep Work**     | Focused, cognitively demanding work                                              |
| **Flow Analysis** | Metrics about how smoothly you worked (time to get focused, peak focus duration) |


---

This document will be updated as the app evolves.