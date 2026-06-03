# Codexa Agency 3D Application Journey 🚀

An immersive, cinematic, 90% 3D application portal built for the **Codexa Agency Free Developer Internship Program**. The portal simulates traveling forward inside a futuristic spaceship / rail pod compartment, with stations representing application checkpoints.

---

## 🎨 Immersive Design & Features

-   **90% 3D Cyber Rails**: Features a fully automated wireframe cyber-tunnel, glowing blue/red tracks, camera glides, and digital star systems (built with native WebGL optimized Three.js).
-   **Terminal Code Streams**: Real-time side screens flashing reactive compiler terminal outputs (like `system.init()`, `vibe_index.evaluate()`) reflecting user inputs.
-   **10% Clean UI Form**: Keeps dropdowns, checkboxes, and buttons fully responsive and readable so form usability remains high on both desktop and mobile screens.
-   **Gatekeeper Auth Panel**: A custom server-side checked Admin passcode console (`Ashu×Luger`) protecting candidate results with private httpOnly cookie sessions.
-   **Dual Database Setup**: Run natively with local file-backed Relational DB schemas, with fully documented migration scripts for **MySQL 8+** and **Supabase PostgreSQL**.

---

## 🛤️ Application Stations (Checkpoints)

1.  **Checkpoint 01 — Identity Module**: Full Name, DOB, Contact indexes.
2.  **Checkpoint 02 — Academic Module**: College, Semester, Degree verification, Roll Number.
3.  **Checkpoint 03 — Developer Presence**: Detection trackers for GitHub, LinkedIn, and Portfolio links.
4.  **Checkpoint 04 — Readiness Scan**: Evaluating devices, hourly slots, and commitment levels.
5.  **Checkpoint 05 — Intent Mapping**: Project experience mapping.
6.  **Checkpoint 06 — Mindset Assessment**: 10 scenario-based questions scoring integrity (+45 pts).
7.  **Checkpoint 07 — Coding Awareness Scan**: Verifying specialized core nodes (Python, Java, JS/TS, Web, Prompting, Vibe, Git) with sub-module questions (+35 pts).
8.  **Checkpoint 08 — Thought Process**: Sincere written essay responses (+10 pts).
9.  **Checkpoint 09 — Final Confirmation**: Legally binding accountability agreements.
10. **Success Station**: Immersive landing upon submission.

---

## 🦷 Integrity Scoring System & Statuses

Scores are compiled **securely on the server side** and never displayed to candidates:

-   **Mindset Subscore**: 45 max (10 scenario answers × 4.5 pts each)
-   **Coding Scan Subscore**: 35 max (7 topics × 5 pts each)
-   **Profile Complete Checklist**: 10 max (GitHub = 3, Portfolio = 3, LinkedIn = 2, Academics = 2)
-   **Written Quality Check**: 10 max (5 essays × 2 pts if characters count >= 40)
-   **Total Score (100 Max)**

### Auto Selection Matrix:
-   **85 – 100**: `Auto Selected`
-   **70 – 84**: `Strong Shortlist`
-   **55 – 69**: `Pending Review`
-   **Below 55**: `Low Priority Review`

---

## 🛠️ Local Environment Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Duplicate Env File**:
    Ensure you rename `.env.example` into `.env` (for local dev) or `.env.local`:
    ```bash
    cp .env.example .env
    ```
3.  **Define Environment Variables**:
    -   `DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE_NAME"` Learn more in the DB migration section.
    -   `ADMIN_PASSKEY` defaults to `Ashu×Luger`
    -   `ADMIN_SESSION_SECRET` can be any random cryptographic key.

4.  **Launch Dev Server**:
    ```bash
    npm run dev
    ```
    *Local preview opens instantly at `http://localhost:3000`*.

---

## 🛢️ Database Setup (MySQL)

All database actions are structured into server-side wrappers inside `src/lib/db-store.ts` using the fast, native client `mysql2`.

### 1. Migrate Schema
A raw SQL migration script is located at `/database/schema.sql`. Import this file into your MySQL 5.7+ or 8.0+ server console or a tool such as phpMyAdmin, MySQL Workbench, or table editors:
```sql
SOURCE database/schema.sql;
```

### 2. Validation Checks
If `DATABASE_URL` is omitted, the application logs a warning on the console and displays an error message on form submission ("DATABASE_URL is missing..."), preventing user progress loss by keeping the draft fully preserved.

---

## 🚀 GitHub & Vercel Deployment

### 1. GitHub Repository Push
Initialize, commit, and push your branch to GitHub:
```bash
git init
git add .
git commit -m "Initial CodeAxis apply portal"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Vercel Hosting Setup
1. Open the [Vercel Dashboard](https://vercel.com/) and click **Add New** > **Project** > Import your GitHub Repository.
2. Under **Framework Preset**, select **Other** (since this uses a high-performance Express + Vite SPA node server).
3. Set the **Build Command** to:
   ```bash
   npm run build
   ```
4. Set the **Output Directory** to:
   ```text
   dist
   ```
5. In **Environment Variables**, declare:
   - `DATABASE_URL` = `mysql://USER:PASSWORD@HOST:PORT/DATABASE_NAME`
   - `ADMIN_PASSKEY` = `Ashu×Luger`
   - `ADMIN_SESSION_SECRET` = `your-own-custom-secret-key`

### 3. GoDaddy Custom Domain Mapping
Once deployed on Vercel:
1. Go to your **Project Settings** on Vercel -> **Domains**.
2. Enter your custom domain bought from GoDaddy (e.g. `apply.codeaxis.in`).
3. Vercel will display the **CNAME Record** (e.g., `cname.vercel-dns.com.`) or the **A Record** IP address.
4. Log into your **GoDaddy DNS Zone Editor**, select your domain, and add or update the record:
   - **Type**: `CNAME`
   - **Name**: `apply` (or `@` if using the apex domain)
   - **Value**: `cname.vercel-dns.com.`
   - **TTL**: `1 Hour` (or Default)
5. Save changes in GoDaddy. Vercel will automatically obtain and renew an SSL Certificate.

---

## 📦 Production Node Build

To run the unified, standalone NodeJS production bundle locally or in an enterprise Docker container:
```bash
npm run build
npm run start
```
This bundles the Express microserver to CJS at `dist/server.cjs` and renders assets via the optimized Vite pipeline.
