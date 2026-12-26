# ReviseLoop

ReviseLoop is an interview revision app that adapts to you. Save the questions you struggle with and rate each attempt: weak ones come back sooner, strong ones later.

**Problem:** while preparing for interviews it is hard to know what to revise next, so easy questions get repeated and weak ones get forgotten.

## Features

- Sign up, log in and log out; each user sees only their own questions
- Add, edit, delete and search questions, and filter by topic, box or due status
- Five-box spaced repetition with review intervals of 1, 2, 4, 8 and 16 days
- Confidence check before seeing an answer
- Mock interview: up to 5 weakest questions with a 2 minute timer
- Interview date that pulls later reviews before the interview
- Dashboard with revision streak, accuracy, weak topics and activity charts
- Light and dark mode

**Workflow:** sign up → add questions → practise the due ones → rate yourself → check weak topics → take a mock interview.

## Technologies

React (Vite), Node.js, Express, MongoDB (Mongoose), JSON Web Tokens, bcryptjs, Node test runner, Supertest, mongodb-memory-server.

## Architecture

```mermaid
flowchart LR
  A[React app] -->|JSON + Bearer token| B[Express routes]
  B --> C[Auth middleware]
  C --> D[Controllers]
  D --> E[Scheduler service]
  D --> F[Mongoose models]
  F --> G[(MongoDB)]
```

```
client/src    components, API helper, dashboard calculations
server/src    routes, controllers, middleware, models, services
```

## Setup

You need Node.js (a current LTS version) and a MongoDB database, such as a free Atlas cluster.

```bash
cd server
npm install

cd ../client
npm install
```

Create `server/.env`:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=a_long_random_string
```

## Running the app

In two terminals:

```bash
cd server && npm run dev
cd client && npm run dev
```

Open http://localhost:5173.

## Testing

Run `npm test` inside `server` and inside `client`. The tests cover scheduling rules, the dashboard calculations, question APIs and access control between users.

## Screenshots

![Dashboard](img/dashboard.png)
![Dark mode](img/dark.png)
![Mock interview](img/mock.png)
![Login](img/login.png)

## AI experience

I used **Code0** (with Copilot as the AI provider) to understand the code and to review scheduling, APIs, database handling and tests.
Code0 could not edit my files because it did not recognise the folder as a repository it could write to, so changes were applied by hand.

### Code0 tasks

Prompts and detailed notes: [code0.md](code0.md)

**1. Understanding the architecture**
- How it helped: explained the frontend, backend, models, routes and middleware, and how a question moves through them.
- Verification: Claude checked the code: question routes require login and question queries filter by the user's ID.
- Outcome: a clear map of the layers and request flow.

**2. Reviewing the scheduling logic**
- How it helped: found that with an interview less than an hour away, a review could be scheduled after the interview.
- Verification: Claude checked scheduler.js: the intervals are 1, 2, 4, 8 and 16 days, and the old cutoff could fall after an interview less than an hour away.
- Outcome: Code0 could not apply the fix, so the cutoff was capped at the interview time by hand, using code from Claude, and a test was added.

**3. Reviewing the question APIs**
- How it helped: reviewed validation and status codes, and claimed a `null` request body would return 500.
- Verification: Claude sent a null body and received 400, not 500, so Code0's claim was incorrect. No code change.
- Outcome: the claim was rejected.

**4. Reviewing the MongoDB integration**
- How it helped: pointed out that two simultaneous signups with one email could return 500 instead of 409, and other concurrency risks.
- Verification: Claude checked the code: signup looks up the email before creating the user, and duplicate-key errors are not yet handled.
- Outcome: listed as a limitation.

**5. Reviewing test coverage**
- How it helped: listed missing tests for authentication, question management and scheduling.
- Verification: Claude checked api.test.js: signup is used to set up tests, but invalid signup and wrong-password cases are not tested.
- Outcome: listed as future work.

## Known limitations

- Email addresses are not verified, and there is no password reset
- No limit on login attempts
- The login token is kept in browser storage
- The interview date is saved per browser, and clearing it does not restore earlier review dates
- Two reviews of the same question at the same moment may conflict
- Review history is stored inside each question and grows without limit
- Assigning old ownerless questions to the first user is not a single safe transaction
- Two simultaneous signups with one email can return 500 instead of 409
- Some cases, such as signup validation, have no automated tests

## Future improvements

Password reset, email verification, rate limiting and more API tests.