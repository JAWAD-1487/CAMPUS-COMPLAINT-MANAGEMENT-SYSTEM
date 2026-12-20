# Campus Complaint Management System

## User Orianted Documentation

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

## Developer Oriented Documentation

### Architecture

The application is a Next.js 16 App Router project using React 19 and TypeScript. MySQL is accessed through a shared Knex instance.

```text
next-app/
├── app/                 # Pages and API route handlers
├── components/          # Complaint form and search UI
├── db/
│   ├── knex.ts          # Shared Knex instance
│   ├── migrations/      # Database schema migrations
│   └── seeds/           # Seed data
├── utility/             # Session and UUID helpers
├── knexfile.ts          # Development and production database config
└── proxy.ts             # Admin route protection
```

### Development Environment

Install dependencies from the application directory:

```bash
cd next-app
npm install
```

Copy the environment template and configure MySQL and admin credentials:

```bash
cp .env.example .env
```

Required environment variables:

| Variable | Purpose |
| --- | --- |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | MySQL database name |
| `ADMIN_USERNAME` | Seeded administrator username |
| `ADMIN_HASH` | Administrator password hash in `salt:keyHex` format |
| `ADMIN_SESSION_SECRET` | HMAC secret used to sign admin session cookies |

Generate an admin password hash with Node.js:

```bash
node -e "const c=require('node:crypto'); const p=process.argv[1]; const s=c.randomBytes(16).toString('hex'); c.scrypt(p,s,64,(e,k)=>{if(e)throw e; console.log(s+':'+k.toString('hex'))})" "your-admin-password"
```

Set up the database and start the development server:

```bash
npx knex migrate:latest
npx knex seed:run
npm run dev
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production build |
| `npm run lint` | Run Biome checks |
| `npm run format` | Format files with Biome |

Database commands:

```bash
npx knex migrate:latest
npx knex migrate:rollback
npx knex migrate:status
npx knex seed:run
```

### Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Submit complaints and search by UUID |
| `/admin/login` | Public | Admin sign-in |
| `/admin` | Protected | Complaint dashboard |
| `/admin-error` | Public rewrite target | 403 access page |

The matcher in `proxy.ts` protects `/admin/:path*` and `/api/admin/:path*`. Valid admin sessions pass through; unauthenticated requests are rewritten to `/admin-error` with status `403`.

### Authentication

Passwords in the `admin` table use Node.js `crypto.scryptSync` and are stored as `salt:keyHex`. Login verification uses a timing-safe comparison.

A successful login creates an HMAC-signed token containing:

- Admin ID
- Username
- Expiration time

The token is stored for 12 hours in the HTTP-only `campus_admin_session` cookie. The cookie uses `sameSite=lax` and is marked `secure` in production.

### Public Complaint API

Submit a complaint:

```http
POST /api/complaint
Content-Type: application/json

{
  "complaint": {
    "catagory": "Facilities",
    "description": "The library reading room light is not working."
  }
}
```

Successful submissions return HTTP `200` with a generated UUID:

```json
{
  "message": "Complaint submitted successfully",
  "compCode": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending"
}
```

Look up a complaint:

```http
GET /api/complaint?comp-code=<uuid>
```

The endpoint returns `400` for a missing code, `404` for an unknown code, and `500` for server failures.

### Admin Complaint API

These routes require an authenticated admin session.

List or filter complaints:

```http
GET /api/admin/complaint?page=1&status=all
```

- `page` defaults to `1` and must be positive.
- `status` may be `all`, `pending`, `in progress`, or `complete`.
- Pages contain 10 complaints.

Fetch one complaint:

```http
GET /api/admin/complaint?code=<uuid>
```

Update one complaint status:

```http
PATCH /api/admin/complaint/<uuid>
Content-Type: application/json

{
  "status": "in progress"
}
```

Allowed status values are `pending`, `in progress`, and `complete`.

### Database Schema

#### `admin`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | Increments | Primary key |
| `username` | String | Required |
| `password` | String | Required; `salt:keyHex` format |

#### `Complaint`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | Increments | Primary key |
| `comp-code` | String | Public UUID |
| `catagory` | String | Category; the existing API spelling is retained |
| `description` | Text | Required |
| `status` | String | Defaults to `pending` |
| `created_at` | Timestamp | Automatically populated |
| `updated_at` | Timestamp | Automatically populated |

The database instance is exported from `db/knex.ts`. It uses the `development` or `production` entry in `knexfile.ts` based on `NODE_ENV`.

### Production

Configure the environment, migrate and seed the database, then build and start:

```bash
cd next-app
npm install
npx knex migrate:latest
npx knex seed:run
npm run build
npm run start
```

Use a strong, different `ADMIN_SESSION_SECRET` for each deployment.

### Troubleshooting

- **Database connection fails:** Verify MySQL is running and that all `DB_*` variables are correct.
- **Admin login fails:** Re-run the seed after configuring `ADMIN_USERNAME` and `ADMIN_HASH`, and ensure `ADMIN_SESSION_SECRET` is set.
- **Admin routes return 403:** Sign in at `/admin/login`; confirm cookies are enabled and the session is less than 12 hours old.
- **Lookup returns 404:** Verify that the UUID exactly matches `comp-code` in the database.
