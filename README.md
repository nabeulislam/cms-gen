# CMS Problem Generator

A web UI for creating and exporting problems for [CMS (Contest Management System)](https://github.com/cms-dev/cms) — the Italian contest management system used for IOI-style competitive programming contests.

## Features

- **Problem Editor** — Tabbed interface for metadata, statement, test cases, and code files
- **Contest Builder** — Combine problems into contests, manage contestant accounts, export full contest packages
- **All CMS Task Types** — Batch, OutputOnly, Communication, TwoSteps
- **Multi-format Statements** — Markdown + LaTeX with live preview, PDF upload, or TeX upload/write
- **PDF Export** — OI-style problem PDFs for contestants
- **Code Editor** — Monaco editor (VS Code engine) for solutions, generators, checkers, graders
- **Test Case Manager** — Manual input/output, generator args, subtask organization
- **CMS Export** — One-click ZIP export in CMS Italian format, ready for `cmsImportTask` / `cmsImportContest`
- **Example Problems** — 7 built-in examples covering all CMS task types
- **User Authentication** — Sign up / sign in (first user gets admin role)

## Quick Start

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
# Install dependencies
npm install

# Generate Prisma client and set up the database
npx prisma generate
npx prisma db push

# Seed sample problems and contest
node prisma/seed.js

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → click **Sign up** to create your account.  
The first user registered automatically gets **admin** role.

### Docker (Local)

```bash
docker compose up -d
```

App available at [http://localhost:3000](http://localhost:3000).

---

## 🚀 Live Deployment Guide

### Option 1: Vercel + Turso (Recommended — Free)

The easiest and cheapest way. Vercel hosts the app, Turso hosts the SQLite database in the cloud.

#### Step 1: Create a Turso database (free)

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Sign up / login
turso auth signup    # or: turso auth login

# Create a database
turso db create cms-gen

# Get your database URL
turso db show cms-gen --url
# → libsql://cms-gen-yourname.turso.io

# Create an auth token
turso db tokens create cms-gen
# → eyJhbG...  (save this!)
```

#### Step 2: Push schema and seed data to Turso

```bash
# In your project directory, set env vars temporarily
export TURSO_DATABASE_URL="libsql://cms-gen-yourname.turso.io"
export TURSO_AUTH_TOKEN="your-token-here"

# Push schema to Turso
npx prisma db push

# Seed sample data
node prisma/seed.js
```

#### Step 3: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add TURSO_DATABASE_URL    # paste: libsql://cms-gen-yourname.turso.io
vercel env add TURSO_AUTH_TOKEN      # paste: your token
vercel env add NEXTAUTH_SECRET       # paste: run `openssl rand -base64 32` to generate
vercel env add NEXTAUTH_URL          # paste: https://your-project.vercel.app

# Redeploy with env vars
vercel --prod
```

**Or use the Vercel dashboard:**
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → **Import** your repo
3. Add environment variables in **Settings → Environment Variables**:

| Variable | Value |
|----------|-------|
| `TURSO_DATABASE_URL` | `libsql://cms-gen-yourname.turso.io` |
| `TURSO_AUTH_TOKEN` | Your Turso token |
| `NEXTAUTH_SECRET` | Random string (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | `https://your-project.vercel.app` |

4. Click **Deploy** ✅

#### Free tier limits

| Service | Free Tier |
|---------|-----------|
| **Vercel** | 100GB bandwidth, serverless functions, custom domains |
| **Turso** | 500 databases, 9GB storage, 25M row reads/mo |

That's more than enough for a CMS problem generator.

---

### Option 2: VPS / Cloud Server

Works on any Linux VPS (DigitalOcean, Hetzner, Linode, AWS EC2, Oracle Cloud, etc.).

#### Step 1: Set up the server

```bash
# SSH into your server
ssh user@your-server-ip

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install git
sudo apt install -y git
```

#### Step 2: Clone and build

```bash
git clone https://github.com/YOUR_USERNAME/cms-gen.git
cd cms-gen

# Install dependencies
npm ci --production=false

# Create environment file
cat > .env << 'EOF'
DATABASE_URL="file:./data/cms-gen.db"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="https://your-domain.com"
EOF

# Generate a real secret
sed -i "s|NEXTAUTH_SECRET=.*|NEXTAUTH_SECRET=\"$(openssl rand -base64 32)\"|" .env

# Create data directory
mkdir -p data

# Generate Prisma client, push schema, seed, and build
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run build
```

#### Step 3: Run with PM2 (process manager)

```bash
# Install PM2
sudo npm install -g pm2

# Start the app
pm2 start npm --name "cms-gen" -- start

# Auto-restart on reboot
pm2 startup
pm2 save
```

#### Step 4: Reverse proxy with Nginx + SSL

```bash
sudo apt install -y nginx certbot python3-certbot-nginx

# Create Nginx config
sudo tee /etc/nginx/sites-available/cms-gen << 'EOF'
server {
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 50M;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/cms-gen /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Get free SSL certificate
sudo certbot --nginx -d your-domain.com
```

Your app is now live at `https://your-domain.com`!

---

### Option 2: Docker on VPS

```bash
# On your server
git clone https://github.com/YOUR_USERNAME/cms-gen.git
cd cms-gen

# Edit docker-compose.yml — change NEXTAUTH_SECRET and NEXTAUTH_URL
nano docker-compose.yml
```

Update `docker-compose.yml`:

```yaml
services:
  cms-gen:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:/app/data/cms-gen.db
      - NEXTAUTH_SECRET=your-random-secret-here-use-openssl-rand-base64-32
      - NEXTAUTH_URL=https://your-domain.com
    volumes:
      - cms-data:/app/data
    restart: unless-stopped

volumes:
  cms-data:
```

```bash
# Build and run
docker compose up -d

# Then set up Nginx + SSL same as Option 1, Step 4
```

---

### Option 3: Railway (one-click cloud)

1. Push your code to GitHub
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
3. Select your `cms-gen` repo
4. Add environment variables:
   - `NEXTAUTH_SECRET` = generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` = your Railway URL (e.g., `https://cms-gen-production.up.railway.app`)
   - `DATABASE_URL` = `file:./data/cms-gen.db`
5. Set build command: `npx prisma generate && npm run build`
6. Set start command: `npx prisma db push --skip-generate && node prisma/seed.js && npm start`
7. Railway provides a free domain or you can add a custom domain

---

### Option 4: Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch (creates fly.toml)
fly launch --name cms-gen

# Set secrets
fly secrets set NEXTAUTH_SECRET="$(openssl rand -base64 32)"
fly secrets set NEXTAUTH_URL="https://cms-gen.fly.dev"

# Create persistent volume for SQLite
fly volumes create cms_data --size 1

# Deploy
fly deploy
```

Add to `fly.toml`:
```toml
[mounts]
  source = "cms_data"
  destination = "/app/data"

[env]
  DATABASE_URL = "file:/app/data/cms-gen.db"
```

---

### Important Notes for All Deployments

| Setting | Value | Notes |
|---------|-------|-------|
| `NEXTAUTH_SECRET` | Random 32+ char string | **MUST** change from default. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Your full domain URL | Must match your actual domain, including `https://` |
| `DATABASE_URL` | `file:./data/cms-gen.db` | Use a persistent volume/directory for Docker/Fly |
| Port | `3000` | Default Next.js port |

### Post-Deployment Checklist

- [ ] Visit your domain and **Sign Up** to create the first account (gets admin role)
- [ ] Sample problems and a contest are pre-loaded — check the Problems and Contests pages
- [ ] Test **Export ZIP** on a problem to verify CMS format output
- [ ] Test **Export Contest** to download a full contest package
- [ ] Set up daily backups of your SQLite database file

### Backup

```bash
# Simple backup (cron this daily)
cp /path/to/data/cms-gen.db /path/to/backups/cms-gen-$(date +%Y%m%d).db
```

---

## Usage

### Creating a Problem

1. Click **"New Problem"** from the nav bar or dashboard
2. Fill in metadata (name, title, time/memory limits, task type, scoring)
3. Write the statement in Markdown + LaTeX, upload a PDF, or write TeX
4. Add test cases with input/output, organize by subtasks
5. Add code files (solutions, generators, checkers) via Monaco editor or upload

### Creating a Contest

1. Go to **Contests** → **New Contest**
2. Add problems from your library
3. Add contestant usernames and passwords
4. Click **Export** to download a CMS-ready ZIP with `contest.yaml`

### Exporting for CMS

```bash
# Import a single problem
cmsImportTask --update-task problem-name/

# Import a full contest
cmsImportContest contest-directory/
```

## Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `TURSO_DATABASE_URL` | _(none)_ | Turso database URL (for cloud deployment) |
| `TURSO_AUTH_TOKEN` | _(none)_ | Turso auth token (for cloud deployment) |
| `DATABASE_URL` | `file:./dev.db` | SQLite path (local development only, used by Prisma CLI) |
| `NEXTAUTH_SECRET` | (set in .env) | Secret for session encryption |
| `NEXTAUTH_URL` | `http://localhost:3000` | App URL for NextAuth |

## Tech Stack

- **Next.js 16** (App Router) — Full-stack React framework
- **Prisma 7** + SQLite — Database ORM
- **NextAuth.js** — Authentication
- **Monaco Editor** — Code editing (VS Code engine)
- **KaTeX** — LaTeX math rendering
- **Tailwind CSS v4** — Dark glassmorphism theme
- **JSZip** — Client-side ZIP generation
- **html2pdf.js** — OI-style PDF export

## Development

```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run seed         # Seed sample data
npm run db:studio    # Open Prisma Studio (DB browser)
```

## License

MIT
