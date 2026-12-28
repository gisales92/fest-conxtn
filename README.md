# Festival Conxtn

A place to find music festivals and the people going to them. Browse festivals by genre, RSVP as going or interested, and use each festival's message board to sort out rides, camps and meetups.

Wireframes, user stories, the API documentation and the original MVP feature list are in the [wiki](https://github.com/gisales92/fest-conxtn/wiki).

## Features

- Browse upcoming festivals, or filter them by genre
- Festival pages with dates, venue, a map and a link to the official site
- Sign up, log in, or look around as a demo user
- RSVP to a festival as "going" or "interested"
- Post on a festival's board, reply to posts, and edit or delete your own
- Profile pages showing a user's genres, RSVPs, posts and replies

## Built with

| Layer | Tools |
|---|---|
| Frontend | React 17, Redux, React Router 5, Leaflet |
| API | Node.js, Express 4, Sequelize 5 |
| Database | PostgreSQL |
| Auth | JWT in an httpOnly cookie, CSRF tokens on every write |
| Tests | Playwright (API and end-to-end), GitHub Actions |

## Run it locally

You need Node.js 22 and Docker.

```bash
# 1. Start Postgres
docker compose up -d

# 2. Configure the API (the defaults match docker-compose.yml)
cp .env.example .env

# 3. Install dependencies
npm install
npm install --prefix frontend

# 4. Create the tables and load the demo data
npm run db:setup

# 5. Start the API (port 5000) and, in a second terminal, the React app (port 3000)
npm run start:development
npm start --prefix frontend
```

Open http://localhost:3000 and log in with the demo user: `Demo-lition` / `password`.

On macOS, AirPlay Receiver also listens on port 5000. If the API can't start, turn AirPlay Receiver off in System Settings.

### Useful scripts

| Command | What it does |
|---|---|
| `npm run db:setup` | Runs any new migrations and seeders |
| `npm run db:reset` | Drops everything and rebuilds the database from the seeders |
| `npm test` | Runs the whole Playwright suite |
| `npm run test:api` | Runs only the API tests |
| `npm run test:e2e` | Runs only the browser tests |

### About the demo data

The seeded festivals are real festivals, but their dates are demo data. The seeder rolls each festival's original 2022 or 2023 dates forward by whole years, so the list always shows upcoming events. They are not the festivals' actual dates.

## Tests

The suite is written with [Playwright](https://playwright.dev) in TypeScript and lives in `tests/`.

| Folder | What it covers |
|---|---|
| `tests/api` | Every API area: auth, events, posts and replies, RSVPs, genre subscriptions and public profiles. Each spec checks success, validation, authorization and not-found responses. |
| `tests/e2e` | The main journeys in a real browser, written with page objects (`tests/e2e/pages`): browsing, logging in and out, signing up, RSVPing and posting. |
| `tests/support` | The API client (which handles CSRF tokens the way the app does) and test data helpers. |

To run them:

```bash
docker compose up -d
npm run db:setup
npx playwright install chromium   # first time only
npm test
```

Playwright starts the API and the React dev server itself, or reuses them if they're already running. Each test that changes data signs up its own user, so tests can run in parallel and never depend on each other. After a run, `npx playwright show-report` opens the HTML report.

Tests marked `Regression:` in a comment pin down a bug that was found and fixed in this codebase, such as a route that let a logged-in user post under another user's name.

GitHub Actions runs the suite against a fresh Postgres database on every pull request and on pushes to `main` (`.github/workflows/tests.yml`). The HTML report and failure traces are uploaded as a build artifact.

## Deploying to Render

The repository includes a [Render Blueprint](https://render.com/docs/infrastructure-as-code), `render.yaml`, that creates a free web service and a free Postgres database.

1. In the Render dashboard, choose **New > Blueprint** and connect this repository.
2. Render builds the React app, runs the migrations and seeders, and starts the server.

To set it up by hand instead, create a **Web Service** with:

| Setting | Value |
|---|---|
| Build command | `npm install && npm run build` |
| Start command | `npm run db:setup && npm start` |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `DATABASE_URL` | Your Postgres connection string |
| `JWT_SECRET` | A long random string |
| `JWT_EXPIRES_IN` | `604800` |

Two free-tier limits to know about:

- **The web service sleeps.** After 15 minutes without traffic it spins down, and the next visit takes about a minute.
- **The free database expires.** A free Render Postgres database expires 30 days after it's created. You can create a new one and point `DATABASE_URL` at it (the app re-creates and re-seeds its tables on start), or use a free Postgres host that doesn't expire and set `DATABASE_URL` to its connection string.

The app connects to the production database over TLS. If your database doesn't accept TLS connections, set `DB_SSL=false`.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for known issues and what's planned next.
