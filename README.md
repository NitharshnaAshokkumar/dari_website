# Dari AI 

A modern full-stack web application for uploading, discovering, and sharing AI Agents.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS v4, Zustand, React Router
- **Backend**: Cloudflare Workers, Hono
- **Database**: Cloudflare D1
- **Storage**: Cloudflare R2
- **Authentication**: Google OAuth with JWT

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- Cloudflare Wrangler CLI (`npm install -g wrangler`)
- A Cloudflare account
- A Google Cloud Console project (for OAuth)

### 2. Backend Setup (`/worker`)
1. Navigate to the `worker` directory:
   ```bash
   cd worker
   npm install
   ```
2. **Set up Google OAuth**:
   - Go to Google Cloud Console.
   - Create a project and configure the OAuth consent screen.
   - Create OAuth 2.0 Client IDs. Add `http://localhost:8787/auth/callback` to Authorized redirect URIs.
   - Copy the Client ID and Client Secret.
3. **Configure Environment**:
   - Open `worker/wrangler.toml`
   - Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` with your credentials.
   - Keep `JWT_SECRET` as a secure random string.
4. **Initialize D1 Database**:
   ```bash
   npm run db:init
   ```
   *Note: This creates a local SQLite file in `.wrangler/state`. For production, use `db:init:remote` and configure your D1 ID in `wrangler.toml`.*
5. **Start the Worker**:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:8787`.

### 3. Frontend Setup (`/pager`)
1. Navigate to the `pager` directory:
   ```bash
   cd pager
   npm install
   ```
2. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`.

### 4. Deployment
- **Frontend**: Can be deployed to Cloudflare Pages.
  ```bash
  cd pager
  npm run build
  npx wrangler pages deploy dist
  ```
- **Backend**: Deployed to Cloudflare Workers.
  ```bash
  cd worker
  npm run deploy
  ```
- Make sure to update the `FRONTEND_URL` in your worker environment variables and Google OAuth Authorized redirect URIs to point to the production frontend URL.
