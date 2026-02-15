# Deploying CMS Gen — Vercel + Turso (Step-by-Step)

A complete guide to deploy CMS Gen for **free** using Vercel (app hosting) and Turso (cloud SQLite database).

**Total cost: $0/month** on free tiers.

---

## Prerequisites

- A [GitHub](https://github.com) account (you already have this)
- A [Vercel](https://vercel.com) account (sign up with GitHub — free)
- A [Turso](https://turso.tech) account (sign up — free)
- A terminal with `curl` installed

---

## Part 1: Set Up Turso Database

Turso is a cloud-hosted SQLite database. It's compatible with the LibSQL driver already built into CMS Gen.

### 1.1 Install the Turso CLI

```bash
# macOS / Linux
curl -sSfL https://get.tur.so/install.sh | bash

# Windows (PowerShell)
iwr https://get.tur.so/install.ps1 -useb | iex
```

After installation, restart your terminal or run:
```bash
source ~/.bashrc   # or ~/.zshrc on macOS
```

Verify it works:
```bash
turso --version
```

### 1.2 Sign up / Log in

```bash
turso auth signup
```

This opens your browser. Sign up with GitHub or email. Once done, the CLI is authenticated.

If you already have an account:
```bash
turso auth login
```

### 1.3 Create a database

```bash
turso db create cms-gen
```

Output:
```
Created database cms-gen at group default.
```

### 1.4 Get your database URL

```bash
turso db show cms-gen --url
```

Output (save this!):
```
libsql://cms-gen-yourname.turso.io
```

### 1.5 Create an auth token

```bash
turso db tokens create cms-gen
```

Output (save this!):
```
eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **Save both the URL and token somewhere safe.** You'll need them in the next steps.

---

## Part 2: Push Schema and Seed Data to Turso

You need to create the database tables and seed the sample problems/contest.

### 2.1 Clone the repo (if you haven't already)

```bash
git clone https://github.com/nabeulislam/cms-gen.git
cd cms-gen
npm install
```

### 2.2 Set environment variables

```bash
export TURSO_DATABASE_URL="libsql://cms-gen-yourname.turso.io"
export TURSO_AUTH_TOKEN="your-token-here"
```

Replace `cms-gen-yourname.turso.io` and `your-token-here` with your actual values from Part 1.

### 2.3 Generate Prisma client

```bash
npx prisma generate
```

### 2.4 Push the database schema

```bash
npx prisma db push
```

Output:
```
🚀  Your database is now in sync with your Prisma schema. Done in XXms
```

### 2.5 Seed sample data

```bash
node prisma/seed.js
```

Output:
```
  Seeded problem: aplusb (8 tests, 3 subtasks)
  Seeded problem: matrix (3 tests, 2 subtasks)
  Seeded problem: fibonacci (7 tests, 3 subtasks)
  Seeded contest: sample-contest (3 problems, 3 users)

Sign up at /signup to create your account (first user = admin).
```

### 2.6 Verify (optional)

```bash
turso db shell cms-gen "SELECT name, title FROM Problem;"
```

You should see your 3 sample problems.

---

## Part 3: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Easiest)

#### 3A.1 Go to Vercel

1. Open [vercel.com](https://vercel.com)
2. Click **"Sign Up"** → choose **"Continue with GitHub"**
3. Authorize Vercel to access your GitHub

#### 3A.2 Import your repository

1. Click **"Add New..."** → **"Project"**
2. Find **`cms-gen`** in the repository list
3. Click **"Import"**

#### 3A.3 Configure the project

On the configuration page:

- **Framework Preset**: Next.js (should auto-detect)
- **Root Directory**: `.` (leave default)
- **Build Command**: leave default (`npm run build`)
- **Output Directory**: leave default

#### 3A.4 Add environment variables

Click **"Environment Variables"** and add these 4 variables:

| Name | Value |
|------|-------|
| `TURSO_DATABASE_URL` | `libsql://cms-gen-yourname.turso.io` |
| `TURSO_AUTH_TOKEN` | `eyJhbGciOi...` (your token) |
| `NEXTAUTH_SECRET` | Generate one — see below |
| `NEXTAUTH_URL` | Leave empty for now (update after first deploy) |

**To generate NEXTAUTH_SECRET**, run this in your terminal:
```bash
openssl rand -base64 32
```
Copy the output and paste it as the value.

#### 3A.5 Deploy

Click **"Deploy"** and wait. It takes about 1-2 minutes.

#### 3A.6 Update NEXTAUTH_URL

After the first deploy, Vercel gives you a URL like `https://cms-gen-abc123.vercel.app`.

1. Go to your project **Settings** → **Environment Variables**
2. Add/update `NEXTAUTH_URL` with your Vercel URL (e.g., `https://cms-gen.vercel.app`)
3. Go to **Deployments** → click the **⋮** menu on latest → **Redeploy**

---

### Option B: Deploy via Vercel CLI

#### 3B.1 Install Vercel CLI

```bash
npm install -g vercel
```

#### 3B.2 Login

```bash
vercel login
```

Follow the prompts to authenticate with GitHub.

#### 3B.3 Deploy

```bash
cd cms-gen
vercel
```

Answer the prompts:
- **Set up and deploy?** → `Y`
- **Which scope?** → select your account
- **Link to existing project?** → `N`
- **Project name?** → `cms-gen` (or whatever you want)
- **Directory?** → `./` (press Enter)

#### 3B.4 Set environment variables

```bash
# Set each variable (it will prompt for the value)
vercel env add TURSO_DATABASE_URL
vercel env add TURSO_AUTH_TOKEN
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
```

For each one, select **Production**, **Preview**, and **Development** when asked which environments.

Enter the values:
- `TURSO_DATABASE_URL` → your Turso URL
- `TURSO_AUTH_TOKEN` → your Turso token
- `NEXTAUTH_SECRET` → output of `openssl rand -base64 32`
- `NEXTAUTH_URL` → your Vercel URL (e.g., `https://cms-gen.vercel.app`)

#### 3B.5 Redeploy to production

```bash
vercel --prod
```

---

## Part 4: First Login

1. Open your Vercel URL (e.g., `https://cms-gen.vercel.app`)
2. You'll see the **Sign In** page
3. Click **"Sign up"** to create your account
4. Enter a username (3+ chars), password (6+ chars), and display name
5. Click **"Create Account"**

> 🎉 **The first user to sign up automatically gets admin role!**

6. You'll be redirected to Sign In — log in with your new credentials
7. You should see the **Dashboard** with 3 sample problems and 1 sample contest

---

## Part 5: Custom Domain (Optional)

### 5.1 Add domain in Vercel

1. Go to your project **Settings** → **Domains**
2. Type your domain (e.g., `cms.yourdomain.com`) and click **Add**

### 5.2 Update DNS

Vercel will show you DNS records to add. Go to your domain registrar and add:

- **Type**: CNAME
- **Name**: `cms` (or `@` for root domain)
- **Value**: `cname.vercel-dns.com`

### 5.3 Update NEXTAUTH_URL

Go to **Settings** → **Environment Variables** and update `NEXTAUTH_URL` to your custom domain:
```
https://cms.yourdomain.com
```

Redeploy for the change to take effect.

---

## Troubleshooting

### Build fails with Prisma error

Make sure your `package.json` has the `postinstall` script:
```json
"postinstall": "npx prisma generate"
```

This is already included in the repo.

### "Invalid credentials" on login

- Make sure you **signed up** first (not just trying to sign in)
- Check that `NEXTAUTH_SECRET` is set in Vercel env vars
- Check that `NEXTAUTH_URL` matches your actual deployment URL

### Database connection error

- Verify `TURSO_DATABASE_URL` starts with `libsql://`
- Verify `TURSO_AUTH_TOKEN` is correct (try regenerating: `turso db tokens create cms-gen`)
- Check the Turso dashboard at [turso.tech/app](https://turso.tech/app) to see if your DB exists

### No sample data showing

Run the seed script again with Turso env vars:
```bash
export TURSO_DATABASE_URL="libsql://cms-gen-yourname.turso.io"
export TURSO_AUTH_TOKEN="your-token"
node prisma/seed.js
```

### Changes not showing after redeploy

Vercel caches aggressively. Try:
1. **Settings** → **Deployments** → **Redeploy** (not just push)
2. Hard refresh in browser: `Ctrl+Shift+R`

---

## Environment Variables Summary

| Variable | Required | Example | Where to get it |
|----------|----------|---------|-----------------|
| `TURSO_DATABASE_URL` | ✅ | `libsql://cms-gen-you.turso.io` | `turso db show cms-gen --url` |
| `TURSO_AUTH_TOKEN` | ✅ | `eyJhbGciOi...` | `turso db tokens create cms-gen` |
| `NEXTAUTH_SECRET` | ✅ | `K7gN2x...` (random) | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | ✅ | `https://cms-gen.vercel.app` | Your Vercel project URL |

---

## Free Tier Limits

| Service | What You Get (Free) |
|---------|-------------------|
| **Vercel** | 100 GB bandwidth/mo, unlimited deploys, serverless functions, automatic HTTPS, custom domains |
| **Turso** | 500 databases, 9 GB total storage, 25 million row reads/mo, 3 locations |

For a CMS problem generator used by a small team, you will **never** hit these limits.

---

## Updating Your Deployment

After making changes locally:

```bash
git add -A
git commit -m "Your changes"
git push
```

Vercel automatically redeploys on every push to `master`. No manual action needed.

To update the database schema:
```bash
export TURSO_DATABASE_URL="libsql://cms-gen-yourname.turso.io"
export TURSO_AUTH_TOKEN="your-token"
npx prisma db push
```

---

## Backup Your Turso Database

```bash
# Export a full dump
turso db shell cms-gen ".dump" > backup.sql

# Or create a snapshot
turso db replicate cms-gen cms-gen-backup
```
