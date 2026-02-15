import { type Problem, type Subtask, type TestCase } from "@/generated/prisma/client";

export interface ExampleTestCase {
  input: string;
  output: string;
  subtaskNumber: number;
}

export interface ExampleSubtask {
  number: number;
  maxScore: number;
  description: string;
}

export interface ExampleProblem {
  slug: string;
  name: string;
  title: string;
  taskType: "Batch" | "OutputOnly" | "Communication" | "TwoSteps";
  timeLimit: number;
  memoryLimit: number;
  scoreMode: string;
  scoreType: string;
  feedbackLevel: string;
  statement: string;
  subtasks: ExampleSubtask[];
  testcases: ExampleTestCase[];
}

export const exampleProblems: ExampleProblem[] = [
  {
    slug: "aplusb",
    name: "aplusb",
    title: "Sum of Two Numbers",
    taskType: "Batch",
    timeLimit: 1.0,
    memoryLimit: 256,
    scoreMode: "group_min",
    scoreType: "ScoreTypeGroup",
    feedbackLevel: "full",
    statement: `## Sum of Two Numbers

You are given two integers $A$ and $B$. Compute their sum.

### Input Format

The first line contains two space-separated integers $A$ and $B$.

### Output Format

Print a single integer — the value of $A + B$.

### Constraints

- $-10^{18} \\le A, B \\le 10^{18}$

### Subtask 1 — Small Numbers (30 points)

- $0 \\le A, B \\le 100$

### Subtask 2 — Medium Numbers (30 points)

- $-10^{6} \\le A, B \\le 10^{6}$

### Subtask 3 — Full Constraints (40 points)

- $-10^{18} \\le A, B \\le 10^{18}$

### Examples

| Input | Output |
|-------|--------|
| \`2 3\`  | \`5\`    |
| \`-1 1\` | \`0\`    |
`,
    subtasks: [
      { number: 1, maxScore: 30, description: "0 ≤ A,B ≤ 100" },
      { number: 2, maxScore: 30, description: "-10^6 ≤ A,B ≤ 10^6" },
      { number: 3, maxScore: 40, description: "Full constraints" },
    ],
    testcases: [
      // Subtask 1
      { input: "2 3\n", output: "5\n", subtaskNumber: 1 },
      { input: "0 0\n", output: "0\n", subtaskNumber: 1 },
      { input: "100 100\n", output: "200\n", subtaskNumber: 1 },
      { input: "1 99\n", output: "100\n", subtaskNumber: 1 },
      { input: "50 50\n", output: "100\n", subtaskNumber: 1 },
      // Subtask 2
      { input: "-1 1\n", output: "0\n", subtaskNumber: 2 },
      { input: "-1000000 1000000\n", output: "0\n", subtaskNumber: 2 },
      { input: "999999 1\n", output: "1000000\n", subtaskNumber: 2 },
      { input: "-500000 -500000\n", output: "-1000000\n", subtaskNumber: 2 },
      { input: "123456 654321\n", output: "777777\n", subtaskNumber: 2 },
      // Subtask 3
      { input: "1000000000000000000 0\n", output: "1000000000000000000\n", subtaskNumber: 3 },
      { input: "-1000000000000000000 1000000000000000000\n", output: "0\n", subtaskNumber: 3 },
      { input: "999999999999999999 1\n", output: "1000000000000000000\n", subtaskNumber: 3 },
      { input: "-999999999999 -1\n", output: "-1000000000000\n", subtaskNumber: 3 },
      { input: "576460752303423488 576460752303423487\n", output: "1152921504606846975\n", subtaskNumber: 3 },
    ],
  },
  {
    slug: "matrix",
    name: "matrix",
    title: "Guess the Matrix",
    taskType: "OutputOnly",
    timeLimit: 0,
    memoryLimit: 0,
    scoreMode: "group_min",
    scoreType: "ScoreTypeGroup",
    feedbackLevel: "full",
    statement: `## Guess the Matrix

You are given a series of $N \\times N$ matrices. For each test case, the input file contains a matrix of integers. Your task is to output the matrix **transposed** (rows become columns).

This is an **output-only** problem. You are given the input files in advance. For each input file \`input{i}.txt\`, submit a corresponding \`output{i}.txt\`.

### Input Format

The first line contains a single integer $N$ — the size of the matrix.

The next $N$ lines each contain $N$ space-separated integers — the matrix entries.

### Output Format

Print $N$ lines, each containing $N$ space-separated integers — the transposed matrix.

### Constraints

- $1 \\le N \\le 1000$
- $|a_{i,j}| \\le 10^9$

### Subtask 1 — Tiny (40 points)

- $N \\le 3$

### Subtask 2 — Full (60 points)

- $N \\le 1000$

### Example

**Input:**
\`\`\`
3
1 2 3
4 5 6
7 8 9
\`\`\`

**Output:**
\`\`\`
1 4 7
2 5 8
3 6 9
\`\`\`
`,
    subtasks: [
      { number: 1, maxScore: 40, description: "N ≤ 3" },
      { number: 2, maxScore: 60, description: "N ≤ 1000" },
    ],
    testcases: [
      // Subtask 1
      { input: "1\n1\n", output: "1\n", subtaskNumber: 1 },
      { input: "2\n1 2\n3 4\n", output: "1 3\n2 4\n", subtaskNumber: 1 },
      { input: "3\n1 2 3\n4 5 6\n7 8 9\n", output: "1 4 7\n2 5 8\n3 6 9\n", subtaskNumber: 1 },
      // Subtask 2
      { input: "4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16\n", output: "1 5 9 13\n2 6 10 14\n3 7 11 15\n4 8 12 16\n", subtaskNumber: 2 },
      { input: "5\n1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1\n", output: "1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1\n", subtaskNumber: 2 },
    ],
  },
  {
    slug: "fibonacci",
    name: "fibonacci",
    title: "Fibonacci Sequence",
    taskType: "Batch",
    timeLimit: 2.0,
    memoryLimit: 256,
    scoreMode: "group_min",
    scoreType: "ScoreTypeGroup",
    feedbackLevel: "full",
    statement: `## Fibonacci Sequence

Given a non-negative integer $N$, compute the $N$-th Fibonacci number modulo $10^9 + 7$.

The Fibonacci sequence is defined as:
$$F_0 = 0, \\quad F_1 = 1, \\quad F_n = F_{n-1} + F_{n-2} \\text{ for } n \\ge 2$$

### Input Format

A single line containing an integer $N$.

### Output Format

Print a single integer — $F_N \\mod (10^9 + 7)$.

### Constraints

- $0 \\le N \\le 10^{18}$

### Subtask 1 — Small (25 points)

- $0 \\le N \\le 20$

### Subtask 2 — Medium (35 points)

- $0 \\le N \\le 10^6$

### Subtask 3 — Large (40 points)

- $0 \\le N \\le 10^{18}$ (requires matrix exponentiation)

### Examples

| Input | Output |
|-------|--------|
| \`0\`   | \`0\`    |
| \`1\`   | \`1\`    |
| \`10\`  | \`55\`   |
| \`50\`  | \`586268941\` |
`,
    subtasks: [
      { number: 1, maxScore: 25, description: "N ≤ 20" },
      { number: 2, maxScore: 35, description: "N ≤ 10^6" },
      { number: 3, maxScore: 40, description: "N ≤ 10^18 (matrix exponentiation)" },
    ],
    testcases: [
      // Subtask 1
      { input: "0\n", output: "0\n", subtaskNumber: 1 },
      { input: "1\n", output: "1\n", subtaskNumber: 1 },
      { input: "10\n", output: "55\n", subtaskNumber: 1 },
      { input: "20\n", output: "6765\n", subtaskNumber: 1 },
      // Subtask 2
      { input: "100\n", output: "687995182\n", subtaskNumber: 2 },
      { input: "1000\n", output: "517691607\n", subtaskNumber: 2 },
      { input: "1000000\n", output: "918987537\n", subtaskNumber: 2 },
      // Subtask 3
      { input: "50\n", output: "586268941\n", subtaskNumber: 3 },
      { input: "1000000000000000000\n", output: "209783453\n", subtaskNumber: 3 },
    ],
  },
];

export function getExampleBySlug(slug: string): ExampleProblem | undefined {
  return exampleProblems.find((p) => p.slug === slug);
}
