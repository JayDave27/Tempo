# Tempo - Focus Session Tracking App

Track your focus. Understand your patterns.

Tempo is a behavioral tracking tool that helps you understand when and how you actually focus. Track work sessions, log distractions mid-session, and surface patterns about real productivity behavior over time.

## Features

- **Dashboard** - View today's focus time, sessions, quality score, and current streak
- **Session Tracking** - Start timed focus sessions with customizable duration and type
- **Distraction Logging** - Log internal and external distractions during sessions
- **Session Summary** - Review quality scores and detailed session analytics
- **History** - Search, filter, and export past sessions
- **Insights** - Visualize focus patterns with heatmaps, charts, and trend analysis

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Charts**: Recharts
- **Backend**: Supabase (PostgreSQL + Auth)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Setup

1. **Clone and install dependencies**

```bash
cd Tempo
npm install
```

1. **Create Supabase project**
  - Go to [supabase.com](https://supabase.com) and create a new project
  - Navigate to the SQL Editor and run the schema from `supabase/schema.sql`
2. **Configure environment variables**

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

1. **Start development server**

```bash
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173)

## Project Structure

```
src/
├── components/
│   ├── dashboard/    # Dashboard-specific components
│   ├── insights/     # Charts and visualizations
│   ├── layout/       # Sidebar, Header, Layout
│   ├── session/      # Timer, ActivityFeed, DistractionLogger
│   └── ui/           # Reusable UI components
├── context/          # React contexts (Auth, Session)
├── hooks/            # Custom hooks
├── lib/              # Utilities and Supabase client
├── pages/            # Route pages
└── types/            # TypeScript types
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Session Types

- **Deep Work** - Focused, cognitively demanding work
- **Creative** - Design, writing, brainstorming
- **Admin** - Email, scheduling, routine tasks
- **Meetings** - Collaboration and calls
- **Learning** - Research and skill development

## Quality Score

Sessions are scored 0-100 based on distraction frequency:

- Each distraction reduces the score
- Longer sessions are more tolerant of distractions
- Minimum score is 20

## License

MIT