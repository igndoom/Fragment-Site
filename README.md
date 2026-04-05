# Fragment Website

Frontend web app for the Fragment game ecosystem.

This project is a Vue + Vite dashboard-style site for:
- account login and registration
- profile and player stats
- leaderboard views
- save file management
- basic admin-facing management views

It is built as a high school project but structured like a real production-style frontend with routed pages, stores, and service layers.

## Tech Stack

- Vue 3
- Vite (rolldown-vite)
- Vue Router
- Pinia
- Axios

## Project Structure

```text
src/
	components/      Reusable UI blocks (forms, tables, cards, layout pieces)
	services/        API clients and domain-specific service calls
	stores/          Pinia stores for auth, stats, leaderboard, admin data
	views/           Route-level pages
	assets/          Static assets used by Vue components
	App.vue          Root application shell
	main.js          App bootstrap
	router.js        Route definitions and navigation setup
	style.css        Global styling and theme variables
```

## Requirements

- Node.js 18+ (Node 20 recommended)
- npm 9+
- Backend API running (default expected at http://localhost:3000)

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:3000
VITE_USE_MOCKS=false
```

Notes:
- `VITE_API_URL` points to your backend base URL.
- `VITE_USE_MOCKS` can be enabled in development if you want frontend mock responses.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Open the local app URL shown in terminal (usually http://localhost:5173).

## Available Scripts

- `npm run dev` - start local development server
- `npm run build` - create production build
- `npm run preview` - preview production build locally

## API Expectations

This frontend expects a backend with endpoints similar to:

- `POST /auth/login`
- `POST /auth/register`
- `GET /api/stats/:userId`
- `GET /api/leaderboard`
- `GET /api/save/list`
- `POST /api/save/upload`
- `GET /api/save/download/:saveId`
- `DELETE /api/save/:saveId`

Authentication uses a bearer token stored in local storage, which is attached to API requests by Axios interceptors.

## Main Functional Areas

- Authentication flow with protected routes
- User profile with lifetime and recent game stats
- Leaderboard display and ranking
- Save upload, list, download, and delete flow
- Admin pages for user/record management

## Troubleshooting

If the app does not load data:
- confirm backend is running
- verify `VITE_API_URL` in `.env`
- check browser console and network tab for failed requests
- check whether token/session is valid if requests return 401

If stats look incorrect:
- verify backend response fields for `games_played` and related values
- refresh profile and leaderboard views to compare sources

## Build Status

Production build currently succeeds with:

```bash
npm run build
```

## License

Educational project.