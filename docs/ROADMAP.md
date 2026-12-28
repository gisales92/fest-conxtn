# Roadmap

## First run checklist

The revival work on this branch (bug fixes, Render setup, the Playwright suite and the CI workflow) was written from a read-through of the code, in an environment where the app's dependencies couldn't be installed. The JavaScript was syntax-checked and the tests were type-checked, but nothing has been run against a live server yet. On the first real run, expect to fix a few things:

- [ ] `npm install` at the root, then commit the updated `package-lock.json`. `package.json` gained `@playwright/test` and `@types/node`, and the lockfile doesn't know about them yet.
- [ ] Run `npm run db:setup` and start the app locally. Confirm login, RSVP and posting work in development now that `/api/csrf/restore` exists.
- [ ] Run `npm run test:api`. These tests were written from the route code, so failures here most likely point at a real difference in behaviour.
- [ ] Run `npm run test:e2e`. These were written from the component markup, so a failing selector is the most likely kind of failure.
- [ ] Confirm the app runs on Node 22. Its dependencies date from 2020 to 2023.
- [ ] Deploy to Render and confirm the database connection. If it fails on TLS, set `DB_SSL=false`.

## Fixed on this branch

| Area | Fix |
|---|---|
| Posts and replies | The author is taken from the session. Before, a `userId` in the request body was trusted, so a logged-in user could post as anyone. |
| Validation | `handleValidationErrors` called `next()` twice on a failed validation. |
| Dependencies | `cookie-parser` was required but not declared. It was only installed because an unused package depends on it. |
| Genre subscriptions | An unknown genre sent a 404 and then carried on. An undeclared `userGenres` variable was shared between requests. |
| Not-found handling | Event and user routes used `try/catch` to turn every error into a 404. They now check for a missing record, and real errors surface as 500s. |
| Event list | The genre-filtered list wasn't sorted by date. |
| Auth | The JWT is no longer returned in response bodies. Logout is POST only. CORS is off in production, where the API and the app share an origin. |
| Development setup | Nothing issued a CSRF token outside production, so every write failed in development. `/api/csrf/restore` fixes that. |
| Login and sign-up forms | A rejected login or sign-up threw an unhandled error, so the form's error message never showed. |
| Config | Production reads a standard `DATABASE_URL`. `.env` is loaded automatically in development. |
| Demo data | Seed dates roll forward so the festival list isn't stuck in 2023. |

## Known issues

- **A genre with no festivals returns 404.** `GET /api/events?genreId=` answers "Unable to find a Genre with that ID" for an existing genre that has no events. Returning an empty list is the right fix, but `GenreEventList` refetches whenever its list is empty, so the frontend needs changing at the same time.
- **Most thunks don't handle error responses.** `csrfFetch` throws on any 4xx or 5xx. Only the session thunks catch that.
- **Form labels aren't linked to their inputs.** The `htmlFor` values have no matching `id`, which hurts accessibility. It's also why the tests locate inputs by `name`.
- **About 26 click handlers sit on `div` and `span` elements** instead of buttons or links.
- **`GET /api/my/events` and `GET /api/users/:id/events` return two shapes.** "Going" events are trimmed to selected fields, "interested" events are returned whole.
- **Unused packages:** `express-bearer-token` and `uuid`. The frontend has both `package-lock.json` and `yarn.lock`.
- **Direct messages** have API routes and a Redux store but no UI.
- **The layout isn't responsive.** The CSS has no media queries.

## Next

### Modernize the stack

- Frontend: move from Create React App (deprecated in 2025) to Vite, and to current React and React Router, in TypeScript.
- Data fetching: replace the hand-written Redux (about 1,200 lines) with TanStack Query.
- API: Express 5, current `helmet` and `jsonwebtoken`, and a maintained replacement for the deprecated `csurf`. Upgrade Sequelize in place.
- Add ESLint and Prettier.

### Finish and polish

- Merge `components/profile` and `components/user`, which are near-copies, into one set.
- Make the layout responsive and fix the accessibility issues above.
- Finish direct messages, or remove the unused API and store.
- Stretch: pull festivals from a real data source instead of hand-written seeds.
