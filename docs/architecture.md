# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Keep each tier responsible for its own concerns. Preserve the existing relative `/api` client and Vite proxy; do not expose the API port or add authentication.

- Presentation tier decision: Keep route-specific rendering in React components and API access in the shared client. Each capability should render API data and expose accessible loading, empty, and error states.
- Logic tier decision: Keep HTTP parsing, validation, status codes, and response shapes in the Express API/service layer. Return deliberate 4xx responses for invalid input or unknown users rather than allowing cast errors to become 500s.
- Data tier decision: Define required fields and sensible defaults in the Mongoose schemas, including an empty default for team members. Keep seed operations idempotent and preserve unrelated records and memberships.
- Activity tracking approach: Accept `userId`, `teamId`, `type`, and positive `minutes`; validate ID shape and confirm both references exist before creating a record. Store the references, type, and minutes with computed points and an occurrence timestamp.
- Team management approach: List and create teams through the API, preserving submitted names and mascots and supporting member references. Reject a missing name with `400`.
- Leaderboard approach: Aggregate activity points by team, sort highest total first, and return `teamName`, `totalPoints`, and sequential 1-based ranks.
- Workout suggestions approach: Find the user by email, use their fitness goal and recent activity to select a matching workout, and include a reason. Return a deliberate 4xx when no user matches.

## Test plan

Run contract tests data-first, then API, then frontend; build each tier after its focused tests. A contract-test failure indicates the corresponding behavior or response shape is incomplete or incorrect. Build failures indicate type-check or production compilation errors.

- Data tier: `npm run test:data --prefix octofit-tracker/backend` — checks schema requirements/defaults and idempotent seeding. Baseline run: 4 failed, 1 passed; the failures were missing required-field validation.
- API: `npm run test:api --prefix octofit-tracker/backend` — checks activity/team validation and persistence, leaderboard aggregation, and workout recommendations. Baseline run: 4 failed; activity/team POSTs returned `501`, the leaderboard was empty, and suggestions lacked a reason.
- Frontend: `npm test --prefix octofit-tracker/frontend` — checks API-backed rendering and accessible loading, empty, and error states. Baseline run: 15 failed; capability views did not render the expected data or states, and the workouts view did not request suggestions.
- Backend build: `npm run build --prefix octofit-tracker/backend` — verifies backend TypeScript compilation and types. Not run in the baseline.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — verifies frontend type-checking and Vite production compilation. Not run in the baseline.
