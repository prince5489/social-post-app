# MiniSocial

[Public repository](https://github.com/prince5489/social-post-app) · [Vercel feed](https://social-post-app-555c.vercel.app) · [Render API target](https://social-post-app-938t.onrender.com/api/posts)

A React and Material UI feed with Express, Mongoose and MongoDB Atlas. Anyone can read. Signed-in members can publish text, attach an image, like or unlike, and comment. The feed includes previews, loading skeletons, retry and empty states, dark mode and a Load more button.

## Local setup

Use Node 22.12+ or Node 24. Run each folder in a separate terminal. For a fresh clone run the following from the repository root.

```sh
cd backend
npm ci
cp .env.example .env
openssl rand -hex 32
```

Put the generated value in JWT_SECRET. Set MONGO_URI to your private Atlas connection string with a database name or start MongoDB locally at the example address. Set CLIENT_ORIGIN to the exact browser origin without a trailing slash. Start with `npm run dev` on port 5002.

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:5173. The frontend example uses VITE_API_URL=http://localhost:5002/api and VITE_BACKEND_URL=http://localhost:5002. Browser settings are public. Keep all credentials in backend environment variables.

## How to explain the implementation

1. **Identity.** Signup hashes the password with bcrypt. Login compares the password and issues a one-day JWT. React sends it as a Bearer token. Express takes the author from the verified token. Logout clears local storage. An already copied token remains valid until expiry.
2. **Storage.** Only users and posts are collections. A post embeds likes and comments with user IDs and usernames. Sharp decodes uploads and stores a resized WebP inside the post. A separate HTTP endpoint serves the bytes so feed JSON stays small. Animated GIFs become still images. Legacy uploads need migration from the old filesystem.
3. **Pagination.** The client sends the last visible ID. MongoDB reads smaller IDs in descending order, fetching one extra to detect another page. A newly published post can appear at the top without shifting the next page.
4. **Interactions.** React changes the heart immediately and rolls back on failure. MongoDB checks the user ID and inserts the like in one operation. A repeated like has the same result. Comments appear from the saved response without a reload. Other browsers refresh to see changes.

## HTTP API

All paths begin with /api. Send JSON except for file uploads.

| Method and path | Body or query | Access |
| --- | --- | --- |
| POST /auth/signup | username, email, password | Public |
| POST /auth/login | email, password | Public |
| GET /posts | limit 1–20, optional before ID | Public |
| GET /posts/:id/image | WebP response | Public |
| POST /posts | text up to 4000 characters, multipart image up to 5 MB and 25 MP, or both | Member |
| DELETE /posts/:id | No body. Returns 204 on deletion and 403 for another author | Author only |
| POST /posts/:id/like | liked boolean | Member |
| POST /posts/:id/comment | comment up to 1000 characters | Member |

Successful creation returns 201. Check 400 for invalid input, 401 for authentication, 404 for missing posts and 409 for duplicate accounts.

## Test and demonstrate

Run `npm test` in backend with local MongoDB running. TEST_MONGO_URI can point at a separate test server. The suite creates and drops a randomly named test database. Run `npm run lint && npm run build` in frontend.

1. Open a private browser window and check public reading. Sign up in another window, publish text, image and a captioned image. Try whitespace alone.
2. Sign in as a second user, like and comment. Reload both windows and compare usernames and counts. Unlike once and check the count again.
3. Add enough posts for a second page. Check Load more at phone width. Simulate offline mode and retry after reconnecting.
4. Check that only the author sees the trash icon. Cancel once, then confirm deletion and refresh to verify the post and its embedded reactions are gone.
5. Repeat on the hosted URLs after deployment. Check an image after restarting the backend.

## Deployment

Rotate previously committed credentials before use. Removing a file from the latest commit leaves earlier revisions accessible.

- Atlas — create a database user scoped to the application database and allow the Render service outbound addresses.
- Render — use the repository root, build with `npm install` and start with `node server.js`. Set ATLAS_URI and SESSION_SECRET to fresh private values. The root launcher maps them to MONGO_URI and JWT_SECRET. Set CLIENT_ORIGIN to the Vercel origin. Check that the API link returns JSON.
- Vercel — use frontend as the Vite project root with `npm run build` and output dist. For a repository-root project the root vercel.json builds frontend/dist. Set VITE_API_URL=https://social-post-app-938t.onrender.com/api and VITE_BACKEND_URL=https://social-post-app-938t.onrender.com. Redeploy after environment changes.
