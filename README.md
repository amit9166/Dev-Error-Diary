# Dev Error Diary

Dev Error Diary is a local MERN application for recording software errors, what caused them, and how they were fixed.

## The problem it solves

Developers often solve the same issue more than once or lose the context behind a fix. Dev Error Diary keeps the error message, cause, solution, and tags together so those notes can be found again.

## Features

- Create, list, view, update, and delete error entries.
- Search entries by title or error message and filter by tag.
- Track how often an entry has been seen again.
- Validate required entry fields and show API, loading, empty, and no-results states.
- Check API and MongoDB status through a health endpoint.
- Run backend API tests against a separately guarded local test database.

## Tech stack

- **Client:** React, React Router, Vite
- **Server:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Backend tests:** Jest, Supertest

## Architecture

The React/Vite client sends `/api` requests through its development proxy to the Express API. Express is configured in `server/app.js`; `server/server.js` connects to MongoDB before listening on `127.0.0.1:8000`. Mongoose models represent stored data, while controllers implement API operations and middleware handles unknown routes and errors.

```text
Dev-Error-Diary/
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api.js
│       ├── App.jsx
│       ├── App.css
│       ├── main.jsx
│       └── pages/
│           ├── AddErrorPage.jsx
│           ├── ErrorDetailPage.jsx
│           └── ErrorListPage.jsx
└── server/
    ├── .env.example
    ├── app.js
    ├── server.js
    ├── package.json
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── errorController.js
    │   └── healthController.js
    ├── middleware/
    │   ├── errorHandler.js
    │   └── notFound.js
    ├── models/
    │   └── ErrorEntry.js
    ├── routes/
    │   ├── errorRoutes.js
    │   └── healthRoutes.js
    └── tests/
        └── errorRoutes.test.js
```

## Setup

1. Install and start MongoDB locally.
2. In the repository root, copy `server/.env.example` to `server/.env`. The example points to the local `dev-error-diary` database on port `8000`; adjust `MONGODB_URI` if your local MongoDB uses another connection URI.
3. Install dependencies from each project folder:

   ```powershell
   Set-Location server
   npm install
   Set-Location ..\client
   npm install
   ```

## Run

Start the backend from the repository root:

```powershell
Set-Location server
npm run dev
```

In another terminal, start the frontend:

```powershell
Set-Location client
npm run dev
```

Open the local URL printed by Vite. Its `/api` proxy targets `http://127.0.0.1:8000`. The API listens on loopback for local use.

## Test

The backend tests use `dev_error_diary_test` on a loopback MongoDB host. They reject other hosts or database names before running cleanup. Ensure local MongoDB is available, then run:

```powershell
Set-Location server
npm test
```

## API

Base URL: `http://127.0.0.1:8000`

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Report API and MongoDB connection status |
| `POST` | `/api/errors` | Create an error entry |
| `GET` | `/api/errors` | List entries; supports `?search=` and `?tag=` |
| `GET` | `/api/errors/:id` | Retrieve one entry |
| `PUT` | `/api/errors/:id` | Update writable entry fields |
| `PATCH` | `/api/errors/:id/seen` | Increment and return the seen count |
| `DELETE` | `/api/errors/:id` | Delete an entry |

An entry requires `title`, `errorMessage`, `cause`, and `solution`. `tags` is optional; `seenCount` is managed by the API.

## Screenshots

Add screenshots under `docs/screenshots/` and replace these placeholders:

![Error entry list](docs/screenshots/error-list.png)

![Add error entry form](docs/screenshots/add-entry.png)

![Error entry details](docs/screenshots/error-detail.png)

## Known limitations

- There is no login or user-specific access control.
- The server binds to loopback and is intended for local use only.
- The list API does not provide pagination.
- npm has reported two moderate, development-only warnings associated with the `nodemon` development dependency.

## AI development experience

The outcomes below reflect the repository history. The verification column is intentionally left blank for the developer to complete.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Project foundation | Set up server, client, database check and proxy. | Ran both apps and saw API and database connected. | Project foundation working. |
| Error-entry API | Added model, CRUD, search, tags and seen count. | Tested the APIs in PowerShell. | API working with validation. |
| Entry pages | Added list, create and detail pages. | Added and viewed entries and checked empty form. | Entries can be added and viewed. |
| Entry management | Added edit, delete, seen count and filters. | Tried them in the browser. | All actions working. |
| Tests and review fixes | Added API tests and fixed review issues. | Ran npm test (12 passed) and the client build. | Tests and build pass. |

I also used Claude to plan the steps, write prompts, check results and debug setup issues. For example, after upgrading Mongoose, the Jest tests timed out. Claude helped find the cause, and adding --experimental-vm-modules fixed it.
