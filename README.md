# Sweety - Personal Glucose Tracker

A full-stack web application for recording,
managing and monitoring personal glucose readings.

## Features

- User registration and login
- JWT-based authentication
- Add, view, edit and delete glucose readings
- Maximum four readings per day
- Duplicate reading prevention
- Daily, month-to-date and previous-month reports
- Glucose trend visualization
- User-specific data isolation
- Responsive dashboard
- Automated API tests

## Technology Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Authentication: JWT
- Testing: Node.js Test Runner

## Project Structure

- client/ - React frontend
- server/ - Express backend
- server/routes/ - API routes
- server/middleware/ - Authentication middleware
- server/seed.js - Sample data script
- server/api.test.js - Automated API tests

## Backend Setup

Create a PostgreSQL database named sweety_db.

Open pgAdmin Query Tool, select the sweety_db
database, and execute the SQL script provided
in server/schema.sql to initialize the required
tables, constraints and indexes.

Create a server/.env file with:

PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=sweety_db
JWT_SECRET=your_secure_secret

Run:

```bash
cd server
npm install
node index.js
```

## Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

## API Endpoints

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| GET | /api/glucose |
| POST | /api/glucose |
| PUT | /api/glucose/:id |
| DELETE | /api/glucose/:id |
| GET | /api/reports/daily |
| GET | /api/reports/month-to-date |
| GET | /api/reports/previous-month |

## Testing

With the backend running, register the test
accounts and prepare the required test readings.

```bash
cd server
node seed.js
node --test api.test.js
```
## Notes

- Glucose readings are limited to four predefined
  time slots per day.
- Future improvements include Docker support,
  additional automated tests and deployment.

Local test results: 8 passed, 0 failed.

## Author

Kanchari Uday Vinay Maharana