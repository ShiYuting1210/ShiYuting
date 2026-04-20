# 心屿 · 智能精神陪伴系统

A warm, empathetic AI mental wellness companion app built with React + Express + PostgreSQL.

## Project Structure

```
.
├── backend/
│   ├── config/
│   │   ├── constants.ts       # JWT, server config
│   │   └── passport.ts        # JWT + local auth strategies
│   ├── db/
│   │   ├── index.ts           # Drizzle DB connection
│   │   ├── schema.ts          # All table definitions + Zod schemas
│   │   └── migrations/        # SQL migration files
│   ├── middleware/
│   │   ├── auth.ts            # authenticateJWT, authenticateLocal
│   │   └── errorHandler.ts    # Global error handler
│   ├── repositories/
│   │   ├── users.ts           # User CRUD
│   │   └── conversations.ts   # Conversations, Messages, EmotionLogs, TreeHole, CareSettings
│   ├── routes/
│   │   ├── auth.ts            # POST /api/auth/signup|login, GET /api/auth/me
│   │   ├── chat.ts            # GET/POST /api/chat/conversations, streaming messages
│   │   ├── emotions.ts        # GET/POST /api/emotions, GET /api/emotions/weekly
│   │   ├── treehole.ts        # GET/POST /api/tree-hole, PATCH /:id/read
│   │   ├── caresettings.ts    # GET/PUT /api/care-settings
│   │   └── speech.ts          # Speech processing
│   ├── services/
│   │   ├── aiService.ts       # AI chat completion (streaming + non-streaming)
│   │   └── emailService.ts    # Email service
│   └── server.ts              # Express app entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── ui/            # shadcn/ui components (DO NOT MODIFY)
│       │   └── custom/
│       │       ├── Login.tsx          # Login page
│       │       ├── Signup.tsx         # Signup page
│       │       ├── LandingPage.tsx    # Marketing landing page
│       │       ├── ChatView.tsx       # AI conversation interface with streaming
│       │       ├── EmotionView.tsx    # Emotion diary + weekly chart
│       │       ├── TreeHoleView.tsx   # Tree hole mailbox feature
│       │       ├── HealingToolsView.tsx # Breathing exercises + meditation
│       │       ├── SettingsView.tsx   # Care settings + privacy + logout
│       │       └── OmniflowBadge.tsx  # Branding badge
│       ├── contexts/
│       │   └── AuthContext.tsx        # JWT auth state management
│       ├── lib/
│       │   └── api.ts                 # All API service methods
│       ├── types/
│       │   └── index.ts               # All TypeScript types
│       ├── config/
│       │   └── constants.ts           # API_BASE_URL
│       ├── pages/
│       │   └── Index.tsx              # Main app shell with sidebar nav
│       ├── App.tsx                    # HashRouter + AuthProvider + routes
│       └── index.css                  # Tailwind v4 + 心屿 dark theme tokens
```

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, shadcn/ui, React Router DOM (HashRouter)
- **Backend**: Express.js, TypeScript, Drizzle ORM, Passport.js JWT
- **Database**: PostgreSQL
- **AI**: Streaming chat via aiService (OpenAI-compatible)
- **Fonts**: Noto Serif SC (headings), Noto Sans SC (body), JetBrains Mono

## Key Features

1. **AI Chat** - Streaming conversation with emotion detection, conversation history
2. **Emotion Diary** - Weekly emotion chart, manual emotion logging, trend analysis
3. **Tree Hole Mailbox** - Write unspeakable feelings, receive AI empathetic reply
4. **Healing Tools** - Guided breathing exercises (4-7-8, box, calm), meditation audio
5. **Care Settings** - Morning/evening greetings, medication reminders, voice style selection
6. **Authentication** - JWT-based login/signup with protected routes
7. **Privacy** - One-click clear all data, end-to-end encryption notice

## Design System

- **Theme**: Dark purple/lavender (心屿 · 温愈星云)
- **Background**: `#0F0D1A` (deep dark)
- **Surface**: `rgba(28,24,48,0.8)` with glassmorphism
- **Primary**: `#7C6FCD` (lavender purple)
- **Secondary**: `#C084A8` (rose)
- **Accent**: `#F4A261` (warm orange)
- **Success**: `#5BBFA3` (teal)
- **Text**: `#EDE9F6` / `#9B93C4` (muted)

## API Routes

- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login, returns JWT
- `GET /api/auth/me` - Get current user
- `GET /api/chat/conversations` - List conversations
- `POST /api/chat/conversations` - Create conversation
- `POST /api/chat/conversations/:id/messages` - Send message (SSE streaming)
- `GET /api/emotions/weekly` - Weekly emotion logs
- `POST /api/emotions` - Log emotion manually
- `GET /api/tree-hole` - List tree hole letters
- `POST /api/tree-hole` - Submit letter (AI reply async)
- `GET /api/care-settings` - Get care settings
- `PUT /api/care-settings` - Update care settings

## Code Generation Guidelines

- All new tables go in `backend/db/schema.ts` with Zod schemas
- Repositories in `backend/repositories/` accept `z.infer<typeof insertXSchema>` types
- Routes validate with Zod, pass directly to repositories
- Frontend API calls in `frontend/src/lib/api.ts`
- All types in `frontend/src/types/index.ts`
- Navigation state managed in `frontend/src/pages/Index.tsx`
- Auth state from `useAuth()` hook (AuthContext)
