# Assignment 3: API and Database Integration with PostgreSQL

**Name:** Adilbek Shangerey
**Group:** SE-2513

## Objective

This project extends the Personal Portfolio Management API from Assignment 2. The in-memory array was replaced with a PostgreSQL table called `profiles`. Every request from Postman goes through Express to a parameterized SQL query, and saved profiles survive a server restart.WWW

## Project structure

```
Assignment2Backend/
├── app.js                          # Express setup, database check, 404 and error handling
├── config/
│   └── db.js                       # Loads .env and creates one shared pg.Pool
├── database/
│   ├── schema.sql                  # Creates the profiles table
│   └── seed.sql                    # Inserts three sample profiles
├── models/
│   └── profileModel.js             # All SQL queries (pool.query with $1, $2, ...)
├── controllers/
│   └── profileController.js        # Reads the request, sends the response
├── routes/
│   └── profileRoutes.js            # Endpoints with express.Router()
├── middleware/
│   ├── validateProfile.js          # Required fields, email format, length limits
│   └── validateId.js               # ID must be a positive integer
├── screenshots/                    # Screenshots for this report
├── .env.example                    # Database settings with placeholders
├── package.json
└── package-lock.json
```

## Setup

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/wertymod126-dot/Assignment2Backend.git
   cd Assignment2Backend
   npm install
   ```

2. Create the database in pgAdmin (right-click **Databases → Create → Database…**) or in psql:

   ```sql
   CREATE DATABASE portfolio_db;
   ```

3. Copy `.env.example` to `.env` and put in your own PostgreSQL password:

   ```
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=portfolio_db
   PGUSER=postgres
   PGPASSWORD=your_password_here
   ```

4. Run the SQL scripts in `portfolio_db`, **schema first, then seed**. In psql:

   ```
   \c portfolio_db
   \i 'C:/path/to/project/database/schema.sql'
   \i 'C:/path/to/project/database/seed.sql'
   ```

   In pgAdmin: open the Query Tool on `portfolio_db`, open each file and press F5.

5. Start the server:

   ```bash
   node app.js
   ```

   Expected output:

   ```
   Connected to database: portfolio_db
   Server started on port 3000
   ```

---

## Step 1. Configure the project

Installed `pg` and `dotenv` with `npm install pg dotenv`. The database settings are in `.env`, which is listed in `.gitignore` together with `node_modules/`, so no credentials are committed. `.env.example` shows the same keys with a placeholder password.

![package.json with pg and dotenv](screenshots/01-setup-packages.png)

![.env.example](screenshots/01-setup-env.png)

## Step 2. Connect Node.js to PostgreSQL

`config/db.js` loads dotenv and creates **one shared `pg.Pool`** that the whole app uses. Before Express starts, `app.js` runs `SELECT current_database() AS db` through the pool and checks that the result is `portfolio_db`. If the connection fails, or the database name is wrong, startup stops with a short message that contains only the error code and no credentials.

![Server connected to portfolio_db](screenshots/02-connection.png)

## Step 3. Create and populate the profiles table

`database/schema.sql` creates the table:

| Column | Data type | Constraint or default |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(150) | UNIQUE NOT NULL |
| professional_title | VARCHAR(100) | NOT NULL |
| bio | TEXT | Optional |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

![schema.sql](screenshots/03-schema.png)

`database/seed.sql` inserts three fictional profiles with the titles Backend Developer, Frontend Developer and Data Analyst. Verified with `SELECT * FROM profiles ORDER BY id`:

![Three seed rows in pgAdmin](screenshots/03-seed-select.png)

## Step 4. MVC structure

- **Routes** (`routes/profileRoutes.js`) map each URL and method to a controller function and add the validation middleware.
- **Controller** (`controllers/profileController.js`) reads `req.params`, `req.query` and `req.body`, calls the model, and chooses the status code.
- **Model** (`models/profileModel.js`) contains all SQL. Every function is `async` and uses `pool.query()` with placeholders (`$1`, `$2`, …). The values are passed in a separate array, so user input is never inserted into the SQL text, which prevents SQL injection.

![Model with parameterized queries](screenshots/04-mvc-model.png)

## Step 5. Profile routes

Base URL: `http://localhost:3000`

| Method | Endpoint | SQL | Success |
|---|---|---|---|
| GET | `/api/profiles` | `SELECT` all, ordered by id | 200 with an array |
| GET | `/api/profiles?title=developer` | `SELECT … WHERE professional_title ILIKE $1` | 200 with matching profiles, or `[]` |
| GET | `/api/profiles/:id` | `SELECT … WHERE id = $1` | 200 with one profile |
| POST | `/api/profiles` | `INSERT … RETURNING *` | 201 with the new profile and its id |
| PUT | `/api/profiles/:id` | `UPDATE … WHERE id = $5 RETURNING *` | 200 with the updated profile |
| DELETE | `/api/profiles/:id` | `DELETE … WHERE id = $1` | 204 with an empty body |

The title filter is case-insensitive and matches part of the title, so `developer` returns both developer profiles. PostgreSQL generates `id` and `created_at`, and PUT does not change either of them.

Example body for POST and PUT (`bio` is optional):

```json
{
  "name": "Dana",
  "email": "dana@example.com",
  "professional_title": "Designer"
}
```

## Step 6. Validation and error handling

| Status | When | Example response |
|---|---|---|
| 400 | Missing or blank `name`, `email` or `professional_title` | `{"error":"Request body is missing required fields","fields":["name"]}` |
| 400 | Invalid email format | `{"error":"Email is not valid"}` |
| 400 | ID is not a positive integer (`abc`, `0`, `-5`, `1.5`) | `{"error":"Invalid ID"}` |
| 400 | Field longer than its column allows | `{"error":"Some fields are too long","fields":["name"]}` |
| 400 | Broken JSON | `{"error":"Invalid JSON in request body"}` |
| 404 | Profile does not exist | `{"error":"Profile not found"}` |
| 404 | Unknown route | `{"error":"Route GET /api/blabla not found"}` |
| 409 | Email already used by another profile | `{"error":"A profile with this email already exists"}` |
| 500 | Unexpected failure | `{"error":"Internal Server Error"}` |

Validation runs in middleware before the controller. Duplicate emails are caught by the database's `UNIQUE` constraint: PostgreSQL returns error code `23505`, and the centralized error handler in `app.js` turns it into 409. Any other unexpected error is logged on the server and answered with a generic 500 message, so no database details reach the client.

**Invalid ID → 400**

![Invalid ID](screenshots/x1-invalid-id-400.png)

**Invalid email → 400**

![Invalid email](screenshots/x3-invalid-email-400.png)

**Unknown route → 404**

![Unknown route](screenshots/x2-unknown-route-404.png)

**Request log in the server console**

![Request log](screenshots/x4-request-log.png)

## Step 7. Testing in Postman

All tests were run against the real `portfolio_db` database, in the order required by the assignment.

| # | Test | Expected | Actual |
|---|---|---|---|
| 1 | GET `/api/profiles` | 200, three seed profiles | 200, three profiles (ids 1–3) ✅ |
| 2 | GET `/api/profiles?title=developer` | 200, both developer profiles | 200, Backend Developer and Frontend Developer ✅ |
| 3 | GET `/api/profiles?title=Designer` | 200, `[]` | 200, `[]` ✅ |
| 4 | POST Dana | 201, new profile with an id | 201, id **4** ✅ |
| 5 | Restart Node.js (SQL scripts not run again), GET `/api/profiles/4` | 200, same id and email | 200, id 4, `dana@example.com` ✅ |
| 6 | Check id 4 in pgAdmin | Same row in PostgreSQL | Row found, same id and email ✅ |
| 7 | PUT `/api/profiles/4` with title Data Engineer | 200, title changed | 200, `Data Engineer`, same id and `created_at` ✅ |
| 8 | Check id 4 in pgAdmin | Title is Data Engineer | Title is Data Engineer ✅ |
| 9 | Repeat the original POST | 409 | 409 Conflict ✅ |
| 10 | POST without name | 400 | 400, `fields: ["name"]` ✅ |
| 11 | DELETE `/api/profiles/4` | 204, empty body | 204 No Content ✅ |
| 12 | GET `/api/profiles/4` again | 404 | 404 Not Found ✅ |
| 13 | GET `/api/profiles` | The three original profiles remain | 200, ids 1–3 ✅ |

### 1. List all profiles

![Test 1](screenshots/t01-get-all.png)

### 2. Filter by title "developer"

![Test 2](screenshots/t02-filter-developer.png)

### 3. Filter with no matches

![Test 3](screenshots/t03-filter-no-match.png)

### 4. Create Dana

![Test 4](screenshots/t04-post-dana.png)

### 5. Restart the server and get Dana

The server was restarted from WebStorm without running `schema.sql` or `seed.sql` again:

![Server restart](screenshots/t05a-restart.png)

![Test 5](screenshots/t05-get-after-restart.png)

### 6. Dana in PostgreSQL

![Test 6](screenshots/t06-pgadmin-dana.png)

### 7. Update the title to Data Engineer

![Test 7](screenshots/t07-put-data-engineer.png)

### 8. Updated row in PostgreSQL

![Test 8](screenshots/t08-pgadmin-updated.png)

### 9. Duplicate email

![Test 9](screenshots/t09-post-duplicate-409.png)

### 10. Missing name

![Test 10](screenshots/t10-post-no-name-400.png)

### 11. Delete Dana

![Test 11](screenshots/t11-delete-204.png)

### 12. Get the deleted profile

![Test 12](screenshots/t12-get-deleted-404.png)

### 13. The three original profiles remain

![Test 13](screenshots/t13-get-all-final.png)

---

## Reflection

<!-- Draft: rewrite this in your own words before submitting. -->

**Persistence.** In Assignment 2 the profiles lived in a JavaScript array, so every restart reset the data. Now the data is stored in PostgreSQL, a separate program that writes it to disk. Node.js only sends queries through the pool, so stopping and starting the server doesn't affect the data. Test 5 shows this: Dana, created before the restart, was still there afterwards with the same id. The pool also means the app doesn't open a new database connection for every request; it reuses a few open connections.

**An issue I resolved.** When I first connected, the server printed `Could not connect to database: code undefined`. A real connection error would have a code like `28P01`, so the problem had to be in my JavaScript. `config/db.js` exported the pool as `module.exports = {pool}`, which wraps it in an object, while `app.js` imported it as `const pool = require('./config/db')`. So `pool.query` didn't exist and threw a `TypeError`, which has no `code`. Changing the export to `module.exports = pool` fixed it. Since then the error message prints `error.code || error.message`, so a JavaScript error shows its message instead of `undefined`.
