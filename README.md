# Campus Complaint Management System

A web application built for a campus administrator and students. Students can submit complaints and check their current status using a unique UUID, with required field validation on both the frontend and backend.

## Technologies 
- Next.js 
- MYSQL
- Knex.js

## Access & Authentication

- **Student / Public Flow:** Students can submit complaints and track existing ones by UUID without needing a student account.
- **Admin Protection (`/admin`):** Unauthenticated users visiting `/admin` are redirected to `/admin-error` (`403 Forbidden`), prompting them to log in first.
- **Admin Login (`/admin/login`):** A default admin account is seeded into the database. Submitting a valid username and password on `/admin/login` sets an authentication cookie in the browser and logs the admin in.

## How to Run the App

### Prerequisites

- **Node.js** and **npm** installed on your machine
- **MySQL** running locally or on the cloud, with a database created named `complaints`

### Setup & Commands

1. Navigate to the app folder and create your `.env` file from the example:

   ```bash
   cd next-app
   cp .env.example .env
   ```

2. Open `.env` and fill in your MySQL database connection details (pointing to the `complaints` database).

3. Verify Node.js and npm are installed:

   ```bash
   node -v
   npm -v
   ```

4. Install dependencies, run database migrations and seeds, then build and start the production server (from `next-app`):

   ```bash
   npm install
   npx knex migrate:latest
   npx knex seed:run
   npm run build
   npm run start
   ```

5. Open `http://localhost:3000` in your browser.

## App Pages

- **`/`** — Home page (submit complaints and look up status by UUID)
- **`/admin`** — Admin dashboard (protected)
- **`/admin/login`** — Admin login page
- **`/admin-error`** — Unauthorized access page (`403`)
