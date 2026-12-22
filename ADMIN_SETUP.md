# Shineweb Tech Creations — Separate Admin Application

The admin console is a separate Next.js application. It shares the existing Express API and MongoDB database with the public website.

## Applications and local URLs

- Public website: `http://localhost:3000`
- Admin frontend: `http://localhost:3001`
- Express API: `http://localhost:5000`

## 1. Backend setup

```bash
cd shineweb-backend
npm install
```

Copy `.env.example` to `.env` and set a MongoDB connection string, a long random `JWT_SECRET`, and the first administrator's name, email and password. Use a unique password of at least 12 characters. Do not commit `.env` to source control.

```bash
npm run dev
```

The API bootstraps the first admin account only if the configured email does not already exist. If an account with that email already exists, it will not reset the password.

## 2. Admin frontend setup

```bash
cd shineweb-admin-front-end
npm install
```

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Run the admin application:

```bash
npm run dev
```

Open `http://localhost:3001/login`.

## 3. Separate production domains

Suggested deployment:

- Public frontend: `https://shinewebtechcreations.in`
- Admin frontend: `https://admin.shinewebtechcreations.in`
- API: `https://api.shinewebtechcreations.in`

Set `FRONTEND_URL` and `ADMIN_FRONTEND_URL` in the backend environment to the exact deployed origins (comma-separated values are supported). Set `NEXT_PUBLIC_API_URL` in the admin frontend to the API base URL. Configure the public frontend's API URL separately as it already is in that application.

## 4. Admin pages

- `/dashboard`
- `/enquiries`
- `/products`
- `/services`
- `/projects`
- `/solutions`
- `/blogs`
- `/industries`
- `/offers`
- `/partners`
- `/testimonials`
- `/users`

Each content module has a dedicated route and a shared, schema-aware create/edit/delete interface. Content is stored in the existing MongoDB models, not in a new generic collection. Solution nested sections and SEO objects are edited as JSON; array fields accept one item per line.

## 5. API additions

All `/api/admin/*` endpoints require a valid JWT and the `admin` role:

- `GET /api/admin/overview`
- `GET /api/admin/content/:resource`
- `GET /api/admin/content/:resource/:id`
- `POST /api/admin/content/:resource`
- `PATCH /api/admin/content/:resource/:id`
- `DELETE /api/admin/content/:resource/:id`
- `GET /api/admin/enquiries`
- `POST /api/admin/enquiries`
- `PATCH /api/admin/enquiries/:id`
- `DELETE /api/admin/enquiries/:id`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `PATCH /api/admin/users/:id`
- `DELETE /api/admin/users/:id`

Supported content resources: products, services, projects, solutions, blogs, industries, offers, partners, testimonials. Enquiries are managed through the existing `/api/enquiries` endpoints with admin-only list/update/delete operations.

The legacy public API write routes for products, blogs, industries, offers and solutions are also protected with administrator authentication. Existing public read routes remain public.

## 6. Security notes

- Admin frontend checks for an admin-role session before rendering protected pages.
- The API independently enforces authentication and admin authorization. Frontend checks are not treated as security controls.
- Passwords for user creation are hashed with bcrypt (12 rounds); password hashes are never returned by the user API.
- User creation and password changes require at least 12 characters.
- An administrator cannot delete their own account from the user management screen.
- For production, use HTTPS, a strong unique JWT secret, restricted database network access, backups, and a secure secrets manager. Consider moving JWT storage from localStorage to secure HttpOnly cookies as a separate hardening step.

## 7. Validation

Install dependencies and run `npm run typecheck` in the backend and `npm run typecheck` / `npm run build` in the admin frontend before deployment. Confirm all CRUD operations against a staging database first.
