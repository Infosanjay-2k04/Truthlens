# TruthLens — YouTube Thumbnail Analyzer

AI-powered app that detects whether a YouTube thumbnail is **clickbait**, **suspicious**, or **genuine**.

---

## What You Need Installed

Before starting, install these on your laptop:

1. **Node.js v18+** → https://nodejs.org (download LTS)
2. **pnpm** → open a terminal and run:
   ```
   npm install -g pnpm
   ```
3. **PostgreSQL** → https://www.postgresql.org/download
4. **VS Code** → https://code.visualstudio.com

---

## Step 1 — Open in VS Code

Unzip the folder, then in VS Code:
- Go to **File → Open Folder** and select the `workspace` folder

Or from your terminal:
```
code workspace
```

---

## Step 2 — Set Up Environment Variables

Create a file called `.env` in the **root** of the project (same level as `package.json`):

```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/truthlens
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
AI_INTEGRATIONS_OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
PORT=8080
```

> Get your OpenAI API key at https://platform.openai.com/api-keys
>
> Replace `yourpassword` with your PostgreSQL password.
> If you installed PostgreSQL with default settings, the user is `postgres`.

---

## Step 3 — Create the Database

Open a terminal (in VS Code: **Terminal → New Terminal**) and run:

```
psql -U postgres -c "CREATE DATABASE truthlens;"
```

---

## Step 4 — Install Dependencies

In the VS Code terminal, run:

```
pnpm install
```

---

## Step 5 — Set Up Database Tables

Run this once to create all the required tables:

```
pnpm --filter @workspace/db run push
```

When prompted, press **Enter** to accept creating new tables.

---

## Step 6 — Run the App

You need **two terminals open at the same time**.

**Terminal 1 — Start the backend API:**
```
pnpm --filter @workspace/api-server run dev
```
You should see: `Server listening on port 8080`

**Terminal 2 — Start the frontend:**
```
pnpm --filter @workspace/clickbite run dev
```
You should see a local URL like `http://localhost:5173`

Open that URL in your browser — the app is running!

---

## How to Use

1. Paste any YouTube video link into the input box
2. Click **Analyze**
3. Get an instant verdict: **Clickbait / Suspicious / Genuine**
4. See the confidence score, explanation, and detected signals

---

## Folder Structure

```
workspace/
├── artifacts/
│   ├── clickbite/        ← React frontend (Vite + Tailwind)
│   └── api-server/       ← Express backend API
├── lib/
│   ├── db/               ← PostgreSQL schema (Drizzle ORM)
│   ├── api-spec/         ← OpenAPI spec
│   ├── api-client-react/ ← Generated API hooks
│   └── replit-auth-web/  ← Auth helper
├── .env                  ← Your environment variables (you create this)
└── package.json
```

---

## Troubleshooting

**"Cannot connect to database"**
→ Make sure PostgreSQL is running. On Mac: `brew services start postgresql`
→ On Windows: start PostgreSQL from the Services panel or pgAdmin

**"Invalid API key"**
→ Double-check your `AI_INTEGRATIONS_OPENAI_API_KEY` in the `.env` file

**Port already in use**
→ Change `PORT=8080` to `PORT=3001` in `.env` and restart the API server
