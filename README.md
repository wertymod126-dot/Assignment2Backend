# Assignment 2: Personal Portfolio Management System

**Name:** Adilbek Shangerey
**Group:** SE-2513

## Objective

A backend application built with Node.js and Express.js for managing personal portfolio profiles. The project follows the MVC architecture, uses modular routing with `express.Router()`, custom middleware for validation and logging, and centralized error handling. There is no frontend: all functionality is available through HTTP endpoints and was tested in Postman.

## Technologies

- Node.js
- Express.js 5
- Postman (testing)

## Project Structure

```
Assignment2Backend/
├── app.js                            # Server setup, middleware, 404 and error handling
├── models/
│   └── profileModel.js               # Profile data (array) and data functions
├── controllers/
│   └── profileController.js          # Request handling and HTTP responses
├── routes/
│   └── profileRoutes.js              # Profile endpoints (express.Router)
├── middleware/
│   └── validateProfile.js            # Validation of required fields
├── screenshots/                      # Postman test screenshots
├── package.json
└── README.md
```



The server starts on `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:3000/api/profiles`

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/api/profiles` | Get all profiles | 200 | — |
| GET | `/api/profiles/:id` | Get one profile | 200 | 404 |
| POST | `/api/profiles` | Create a profile | 201 | 400 |
| PUT | `/api/profiles/:id` | Update a profile | 200 | 400, 404 |
| DELETE | `/api/profiles/:id` | Delete a profile | 200 | 404 |

### Profile fields

| Field | Type | Required |
|---|---|---|
| `id` | number | Set by the server |
| `name` | string | Yes |
| `email` | string (must contain `@`) | Yes |
| `title` | string | Yes |
| `bio` | string | Yes |

### Example request body (POST / PUT)

```json
{
  "name": "Aida",
  "email": "aida@example.com",
  "title": "Designer",
  "bio": "UI designer"
}
```

### Error responses

All errors are returned as JSON:

| Status | When | Example |
|---|---|---|
| 400 | No JSON body | `{"error":"Request body is required and must be json"}` |
| 400 | Missing or empty fields | `{"error":"Request body is missing required fields","fields":["title","bio"]}` |
| 400 | Invalid email | `{"error":"Email is not valid"}` |
| 400 | Broken JSON | `{"error":"Invalid JSON in request body"}` |
| 404 | Profile does not exist | `{"error":"Profile Not Found"}` |
| 404 | Unknown route | `{"error":"Route GET /api/blabla not found"}` |
| 500 | Unexpected server error | `{"error":"Internal Server Error"}` |

---

## Steps

### Step 1. Create a Node.js project

Initialized the project with `npm init -y` and installed Express with `npm install express`. `node_modules` is excluded from Git with `.gitignore`.

![Step 1](screenshots/01-setup.png)

### Step 2. Create an Express server

Created the server in `app.js`, listening on port 3000 (or `process.env.PORT` if it is set). Added `express.json()` middleware so that JSON request bodies are parsed into `req.body`.

![Step 2](screenshots/02-server.png)

### Step 3. Implement MVC architecture

Split the application into three layers:

- **Model** (`models/profileModel.js`): stores profiles in an array and provides `findAll`, `findById`, `create`, `update` and `remove`.
- **Controller** (`controllers/profileController.js`): reads the request, calls the model, and sends the response with the correct status code.
- **Routes** (`routes/profileRoutes.js`): connects each endpoint to its controller function.

`app.js` contains no business logic; it only connects the parts.

![Step 3](screenshots/03-structure.png)

### Step 4. Implement modular routing

Created `routes/profileRoutes.js` with `express.Router()` and mounted it in `app.js` with `app.use('/api/profiles', profileRoutes)`.

### Step 5. Profile management (CRUD)

#### GET all profiles

![GET all profiles](screenshots/05-get-all.png)

#### GET profile by ID

![GET profile by ID](screenshots/06-get-by-id.png)

#### GET profile that does not exist (404)

![GET 404](screenshots/07-get-404.png)

#### POST create profile (201)

![POST create](screenshots/08-post.png)

#### PUT update profile (200)

![PUT update](screenshots/09-put.png)

#### PUT profile that does not exist (404)

![PUT 404](screenshots/10-put-404.png)

#### DELETE profile (200)

![DELETE](screenshots/11-delete.png)

#### DELETE profile that does not exist (404)

![DELETE 404](screenshots/12-delete-404.png)

### Step 6. Middleware and error handling

- **Logger middleware** prints the time, method and URL of every request.
- **Validation middleware** (`middleware/validateProfile.js`) runs before POST and PUT and returns 400 if a required field is missing, empty or not a string, or if the email is invalid.
- **404 handler** returns JSON for unknown routes.
- **Centralized error handler** in `app.js` returns 400 for broken JSON and 500 for unexpected errors.

#### POST with empty body (400)

![POST 400 empty](screenshots/13-post-400-empty.png)

#### POST with missing fields (400)

![POST 400 missing](screenshots/14-post-400-missing.png)

#### POST with invalid email (400)

![POST 400 email](screenshots/15-post-400-email.png)

#### POST with broken JSON (400)

![POST 400 JSON](screenshots/16-post-400-json.png)

#### Unknown route (404)

![Unknown route](screenshots/17-unknown-route.png)

#### Server error (500)

Tested by temporarily adding `throw new Error('Test crash')` to a controller.

![500 error](screenshots/18-server-error.png)

#### Request log in the terminal

![Logger](screenshots/19-logger.png)

### Step 7. Testing in Postman

All endpoints were tested in Postman with both valid and invalid requests. The screenshots above show the status codes and JSON responses for each case.

---

## Summary

<!-- Rewrite this in your own words before submitting. -->

I started by setting up a Node.js project with Express and configuring JSON parsing. Then I split the application into a model, a controller and a route module, and added the five CRUD endpoints one at a time, testing each in Postman. After that I added validation middleware so that invalid data returns 400, a handler for unknown routes, and a centralized error handler for 400 and 500 errors.

The main thing I learned is how MVC keeps each part of the code responsible for one job, and how the order of middleware in Express decides how a request is handled. One problem I ran into was that `req.params.id` is a string, so I had to convert it with `Number()` before comparing it with profile IDs.
