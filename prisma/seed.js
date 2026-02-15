// Seed script — works with both local SQLite (better-sqlite3) and Turso cloud (@libsql/client)
const path = require("path");
const crypto = require("crypto");

const uuid = () => crypto.randomUUID();

// DB abstraction: returns { execute(sql, args), close() }
async function openDb() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;

  if (tursoUrl && !tursoUrl.startsWith("file:")) {
    // Turso cloud
    const { createClient } = require("@libsql/client");
    const client = createClient({ url: tursoUrl, authToken: tursoToken });
    return {
      async execute(sql, args = []) {
        return client.execute({ sql, args });
      },
      async query(sql, args = []) {
        const result = await client.execute({ sql, args });
        return result.rows;
      },
      close() { client.close(); },
    };
  } else {
    // Local SQLite
    const Database = require("better-sqlite3");
    const dbPath = path.join(__dirname, "..", "dev.db");
    const db = new Database(dbPath);
    return {
      async execute(sql, args = []) {
        return db.prepare(sql).run(...args);
      },
      async query(sql, args = []) {
        return db.prepare(sql).all(...args);
      },
      close() { db.close(); },
    };
  }
}

async function main() {
  const db = await openDb();

  const problems = [
    {
      name: "aplusb",
      title: "Sum of Two Numbers",
      taskType: "Batch",
      timeLimit: 1.0,
      memoryLimit: 256,
      statement: "## Sum of Two Numbers\n\nYou are given two integers $A$ and $B$. Compute their sum.\n\n### Input Format\n\nThe first line contains two space-separated integers $A$ and $B$.\n\n### Output Format\n\nPrint a single integer — the value of $A + B$.\n\n### Constraints\n\n- $-10^{18} \\le A, B \\le 10^{18}$\n\n### Examples\n\n| Input | Output |\n|-------|--------|\n| `2 3`  | `5`    |\n| `-1 1` | `0`    |",
      subtasks: [
        { number: 1, maxScore: 30, description: "0 ≤ A,B ≤ 100" },
        { number: 2, maxScore: 30, description: "-10^6 ≤ A,B ≤ 10^6" },
        { number: 3, maxScore: 40, description: "Full constraints" },
      ],
      testcases: [
        { input: "2 3\n", output: "5\n", st: 1 },
        { input: "0 0\n", output: "0\n", st: 1 },
        { input: "100 100\n", output: "200\n", st: 1 },
        { input: "-1 1\n", output: "0\n", st: 2 },
        { input: "-1000000 1000000\n", output: "0\n", st: 2 },
        { input: "999999 1\n", output: "1000000\n", st: 2 },
        { input: "1000000000000000000 0\n", output: "1000000000000000000\n", st: 3 },
        { input: "-1000000000000000000 1000000000000000000\n", output: "0\n", st: 3 },
      ],
    },
    {
      name: "matrix",
      title: "Guess the Matrix",
      taskType: "OutputOnly",
      timeLimit: 0,
      memoryLimit: 0,
      statement: "## Guess the Matrix\n\nYou are given $N \\times N$ matrices. Output each matrix **transposed**.\n\nThis is an **output-only** problem.\n\n### Input Format\n\nFirst line: integer $N$. Next $N$ lines: $N$ space-separated integers.\n\n### Output Format\n\nPrint the transposed matrix.\n\n### Constraints\n\n- $1 \\le N \\le 1000$",
      subtasks: [
        { number: 1, maxScore: 40, description: "N ≤ 3" },
        { number: 2, maxScore: 60, description: "N ≤ 1000" },
      ],
      testcases: [
        { input: "2\n1 2\n3 4\n", output: "1 3\n2 4\n", st: 1 },
        { input: "3\n1 2 3\n4 5 6\n7 8 9\n", output: "1 4 7\n2 5 8\n3 6 9\n", st: 1 },
        { input: "4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16\n", output: "1 5 9 13\n2 6 10 14\n3 7 11 15\n4 8 12 16\n", st: 2 },
      ],
    },
    {
      name: "fibonacci",
      title: "Fibonacci Sequence",
      taskType: "Batch",
      timeLimit: 2.0,
      memoryLimit: 256,
      statement: "## Fibonacci Sequence\n\nGiven $N$, compute $F_N \\mod (10^9 + 7)$.\n\n$$F_0 = 0, \\quad F_1 = 1, \\quad F_n = F_{n-1} + F_{n-2}$$\n\n### Input Format\n\nA single integer $N$.\n\n### Output Format\n\nPrint $F_N \\mod (10^9 + 7)$.\n\n### Constraints\n\n- $0 \\le N \\le 10^{18}$",
      subtasks: [
        { number: 1, maxScore: 25, description: "N ≤ 20" },
        { number: 2, maxScore: 35, description: "N ≤ 10^6" },
        { number: 3, maxScore: 40, description: "N ≤ 10^18" },
      ],
      testcases: [
        { input: "0\n", output: "0\n", st: 1 },
        { input: "1\n", output: "1\n", st: 1 },
        { input: "10\n", output: "55\n", st: 1 },
        { input: "20\n", output: "6765\n", st: 1 },
        { input: "1000\n", output: "517691607\n", st: 2 },
        { input: "1000000\n", output: "918987537\n", st: 2 },
        { input: "1000000000000000000\n", output: "209783453\n", st: 3 },
      ],
    },
  ];

  const rows = await db.query("SELECT id FROM Problem WHERE name = ?", ["aplusb"]);
  if (rows.length > 0) {
    console.log("Sample data already exists, skipping");
    db.close();
    return;
  }

  const problemIds = [];
  const now = new Date().toISOString();

  for (const p of problems) {
    const pid = uuid();
    problemIds.push(pid);
    await db.execute(
      `INSERT INTO Problem (id, name, title, taskType, scoreMode, scoreType, timeLimit, memoryLimit, statement, statementFormat, feedbackLevel, numProcesses, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'group_min', 'ScoreTypeGroup', ?, ?, ?, 'markdown', 'full', 1, 'ready', ?, ?)`,
      [pid, p.name, p.title, p.taskType, p.timeLimit, p.memoryLimit, p.statement, now, now]
    );

    const subtaskIds = {};
    for (const st of p.subtasks) {
      const sid = uuid();
      subtaskIds[st.number] = sid;
      await db.execute(
        "INSERT INTO Subtask (id, number, maxScore, description, problemId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [sid, st.number, st.maxScore, st.description, pid, now, now]
      );
    }

    for (let i = 0; i < p.testcases.length; i++) {
      const tc = p.testcases[i];
      await db.execute(
        "INSERT INTO TestCase (id, number, input, output, isExample, problemId, subtaskId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [uuid(), i, tc.input, tc.output, i < 2 ? 1 : 0, pid, subtaskIds[tc.st], now, now]
      );
    }

    console.log(`  Seeded problem: ${p.name} (${p.testcases.length} tests, ${p.subtasks.length} subtasks)`);
  }

  const contestId = uuid();
  await db.execute(
    `INSERT INTO Contest (id, name, title, description, tokenMode, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [contestId, "sample-contest", "Sample OI Contest", "A sample contest with 3 problems demonstrating Batch and Output-Only task types.", "infinite", now, now]
  );

  for (let i = 0; i < problemIds.length; i++) {
    await db.execute(
      "INSERT INTO ContestProblem (id, [order], contestId, problemId) VALUES (?, ?, ?, ?)",
      [uuid(), i, contestId, problemIds[i]]
    );
  }

  const users = [
    { username: "contestant1", password: "pass1", first: "Alice", last: "Smith" },
    { username: "contestant2", password: "pass2", first: "Bob", last: "Jones" },
    { username: "contestant3", password: "pass3", first: "Charlie", last: "Lee" },
  ];
  for (const u of users) {
    await db.execute(
      "INSERT INTO ContestUser (id, username, password, firstName, lastName, contestId) VALUES (?, ?, ?, ?, ?, ?)",
      [uuid(), u.username, u.password, u.first, u.last, contestId]
    );
  }

  console.log(`  Seeded contest: sample-contest (${problemIds.length} problems, ${users.length} users)`);
  console.log("\nSign up at /signup to create your account (first user = admin).");

  db.close();
}

main().catch(console.error);
