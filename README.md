# TeamMMA Backend API Activity

Express.js backend with:
- Signup (with schema validation and email verification sending)
- Verify Email
- Login (JWT access + refresh token)
- Auth middleware for protected routes
- User-linked CRUD (`Notes`)

## Setup

1. Copy `.env.example` to `.env` and fill your values.
2. Create your database.
3. Run:

```bash
npm install
npm run prisma:generate
npm run prisma:push
npm run dev
```

## API Endpoints

### Auth
- `POST /api/auth/signup`
- `GET /api/auth/verify-email?token=...`
- `POST /api/auth/login`
- `POST /api/auth/refresh`

### Notes (Protected with Bearer access token)
- `POST /api/notes`
- `GET /api/notes`
- `GET /api/notes/:id`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`
