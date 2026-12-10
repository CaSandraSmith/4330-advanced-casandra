# Hobby Tracker

Log progress on your own hobby projects. Each project has a unit and a goal, and you add sessions to track how far along you are.

## Live URLs

- Client: https://hobby-app-4330.vercel.app/
- Server: https://four330-advanced-casandra.onrender.com/graphql

## Test account

- Username: `demo`
- Password: `password123`

## Completed features

- Register, login, logout, and `me`
- All mutations require login; ownership rule: only the owner can view a project or add sessions to it
- Mongoose models (`User`, `Project`) with validation; sessions embedded in projects
- Cursor-based pagination on projects: 10 per page in the UI with a "Load more" button
- Optimistic mutation when adding a session; UI updates without refresh on every mutation
- Loading and error states; logged-out users are redirected to login

## Run locally

**Server**

```bash
cd server
npm install
```

Create `server/.env`:

```
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=any-long-random-string
```

```bash
node seed.js   # optional, run once: creates the demo user and sample projects
npm run dev    # http://localhost:4000/graphql
```

**Client**

```bash
cd client
npm install
```

Create `client/.env`:

```
VITE_GRAPHQL_HTTP=http://localhost:4000/graphql
```

```bash
npm run dev    # http://localhost:5173
```