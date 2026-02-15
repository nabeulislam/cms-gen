# CMS Problem Generator

A web UI for creating and exporting problems for [CMS (Contest Management System)](https://github.com/cms-dev/cms) — the Italian contest management system used for IOI-style competitive programming contests.

## Features

- **Problem Editor** — Create problems with a step-by-step tabbed interface (metadata, statement, test cases, code files)
- **All CMS Task Types** — Batch, OutputOnly, Communication, TwoSteps
- **Markdown + LaTeX** — Write problem statements with live preview and KaTeX math rendering
- **Code Editor** — Integrated Monaco editor (same as VS Code) for writing solutions, generators, checkers, and graders
- **File Upload** — Upload code files or write them inline
- **Test Case Manager** — Add test cases manually or with generator arguments, organize by subtasks
- **Subtask Support** — Configure subtasks with point allocations and scoring modes
- **CMS Export** — Export problems as ZIP files ready for `cmsImportTask`
- **Multi-user Auth** — Simple username/password authentication
- **Dashboard** — Overview of all problems with search and filtering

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

# Seed the admin user (username: admin, password: admin)
node prisma/seed.js

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with:
- **Username:** `admin`
- **Password:** `admin`

### Docker

```bash
docker compose up -d
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Usage

### Creating a Problem

1. Click **"New Problem"** from the sidebar or dashboard
2. Fill in the problem metadata (name, title, time/memory limits, task type, scoring)
3. Switch to the **Statement** tab to write the problem statement in Markdown + LaTeX
4. Add **Test Cases** — manually enter input/output or specify generator arguments
5. Configure **Subtasks** with point allocations
6. Add **Code Files** — solutions, generators, checkers, graders using the Monaco editor or file upload

### Exporting for CMS

Click the **"Export ZIP"** button on any problem to download a ZIP file with the CMS Italian format:

```
problem-name/
├── task.yaml            # Problem metadata
├── statement/
│   └── statement.md     # Problem statement
├── gen/
│   ├── GEN              # Test case generation script
│   └── generator.cpp    # Generator (if added)
├── sol/
│   ├── solution.cpp     # Official solution
│   └── grader.cpp       # Grader (if needed)
├── check/
│   └── checker.cpp      # Custom checker (if added)
├── cor/
│   └── manager.cpp      # Manager (Communication tasks)
├── input/
│   ├── input0.txt ... inputN.txt
├── output/
│   ├── output0.txt ... outputN.txt
└── att/
    └── (contestant files)
```

Import into CMS with:
```bash
cmsImportTask --update-task problem-name/
```

## Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite database path |
| `NEXTAUTH_SECRET` | (set in .env) | Secret for session encryption |
| `NEXTAUTH_URL` | `http://localhost:3000` | App URL for NextAuth |

## Tech Stack

- **Next.js 16** (App Router) — Full-stack React framework
- **Prisma 7** + SQLite — Database ORM
- **NextAuth.js** — Authentication
- **Monaco Editor** — Code editing (VS Code engine)
- **KaTeX** — LaTeX math rendering
- **Tailwind CSS** — Styling
- **JSZip** — Client-side ZIP generation

## Development

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run seed         # Seed admin user
npm run db:studio    # Open Prisma Studio (DB browser)
```

## License

MIT

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
