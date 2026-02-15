import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import JSZip from "jszip";
import yaml from "js-yaml";

function generateTaskYaml(problem: any): string {
  const task: Record<string, any> = {
    name: problem.name,
    title: problem.title,
    time_limit: problem.timeLimit,
    memory_limit: problem.memoryLimit,
    task_type: problem.taskType,
    score_type: problem.scoreType,
    feedback_level: problem.feedbackLevel,
    n_input: problem.testcases.length,
  };

  if (problem.taskType === "Communication") {
    task.num_processes = problem.numProcesses;
  }

  if (problem.subtasks.length > 0) {
    const scoreTypeParams = problem.subtasks
      .sort((a: any, b: any) => a.number - b.number)
      .map((st: any) => [st.maxScore, st.description || `Subtask ${st.number}`]);
    task.score_type_parameters = JSON.stringify(scoreTypeParams);
  }

  const checker = problem.attachments.find((a: any) => a.type === "checker");
  if (checker) task.checker = checker.filename;

  const manager = problem.attachments.find((a: any) => a.type === "manager");
  if (manager) task.manager = manager.filename;

  const mainSolution = problem.attachments.find(
    (a: any) => a.type === "solution" && a.isMain
  );
  if (mainSolution) task.primary_solution = mainSolution.filename;

  return yaml.dump(task, { lineWidth: -1 });
}

function generateGENFile(problem: any): string {
  const lines: string[] = [];
  const subtaskMap = new Map<number, any[]>();

  for (const tc of problem.testcases.sort((a: any, b: any) => a.number - b.number)) {
    const stNum = tc.subtask?.number ?? 0;
    if (!subtaskMap.has(stNum)) subtaskMap.set(stNum, []);
    subtaskMap.get(stNum)!.push(tc);
  }

  for (const [stNum, tcs] of Array.from(subtaskMap.entries()).sort(([a], [b]) => a - b)) {
    if (stNum > 0) lines.push(`# ST: ${stNum}`);
    for (const tc of tcs) {
      if (tc.generatorArgs) {
        lines.push(tc.generatorArgs);
      } else {
        lines.push(`# manual test case ${tc.number}`);
      }
    }
  }

  return lines.join("\n") + "\n";
}

function addProblemToZip(folder: JSZip, problem: any) {
  const root = folder.folder(problem.name)!;

  // task.yaml
  root.file("task.yaml", generateTaskYaml(problem));

  // statement/
  const statementDir = root.folder("statement")!;
  if (problem.statementPdf) {
    const pdfBuffer = Buffer.isBuffer(problem.statementPdf)
      ? problem.statementPdf
      : Buffer.from(problem.statementPdf);
    statementDir.file("statement.pdf", pdfBuffer);
  }
  if (problem.statement) {
    statementDir.file("statement.md", problem.statement);
  }
  if (problem.statementTex) {
    statementDir.file("statement.tex", problem.statementTex);
  }

  // gen/
  const genDir = root.folder("gen")!;
  genDir.file("GEN", generateGENFile(problem));
  const generator = problem.attachments.find((a: any) => a.type === "generator");
  if (generator) genDir.file(generator.filename, generator.content);

  // sol/
  const solDir = root.folder("sol")!;
  const solutions = problem.attachments.filter((a: any) => a.type === "solution");
  for (const sol of solutions) solDir.file(sol.filename, sol.content);
  const graders = problem.attachments.filter((a: any) => a.type === "grader");
  for (const g of graders) solDir.file(g.filename, g.content);

  // check/
  const checker = problem.attachments.find((a: any) => a.type === "checker");
  if (checker) {
    const checkDir = root.folder("check")!;
    checkDir.file(checker.filename, checker.content);
  }

  // cor/ (communication tasks)
  if (problem.taskType === "Communication") {
    const corDir = root.folder("cor")!;
    const mgr = problem.attachments.find((a: any) => a.type === "manager");
    if (mgr) corDir.file(mgr.filename, mgr.content);
    const stubs = problem.attachments.filter((a: any) => a.type === "stub");
    for (const s of stubs) corDir.file(s.filename, s.content);
  }

  // input/ and output/
  const inputDir = root.folder("input")!;
  const outputDir = root.folder("output")!;
  for (const tc of problem.testcases.sort((a: any, b: any) => a.number - b.number)) {
    inputDir.file(`input${tc.number}.txt`, tc.input);
    outputDir.file(`output${tc.number}.txt`, tc.output);
  }

  // att/
  const attFiles = problem.attachments.filter(
    (a: any) => a.type === "attachment" || a.type === "header"
  );
  if (attFiles.length > 0) {
    const attDir = root.folder("att")!;
    for (const f of attFiles) attDir.file(f.filename, f.content);
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const contest = await prisma.contest.findUnique({
    where: { id },
    include: {
      problems: {
        orderBy: { order: "asc" },
        include: {
          problem: {
            include: {
              testcases: { orderBy: { number: "asc" }, include: { subtask: true } },
              subtasks: { orderBy: { number: "asc" } },
              attachments: { orderBy: { filename: "asc" } },
            },
          },
        },
      },
      users: true,
    },
  });

  if (!contest) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const zip = new JSZip();
  const root = zip.folder(contest.name)!;

  // contest.yaml
  const contestYaml: Record<string, any> = {
    name: contest.name,
    title: contest.title,
    description: contest.description,
    token_mode: contest.tokenMode,
    tasks: contest.problems.map((cp) => cp.problem.name),
    users: contest.users.map((u) => ({
      username: u.username,
      password: u.password,
    })),
  };
  if (contest.startTime) contestYaml.start_time = contest.startTime.toISOString();
  if (contest.endTime) contestYaml.end_time = contest.endTime.toISOString();

  root.file("contest.yaml", yaml.dump(contestYaml, { lineWidth: -1 }));

  // Add each problem directory
  for (const cp of contest.problems) {
    addProblemToZip(root, cp.problem);
  }

  const buffer = await zip.generateAsync({ type: "uint8array" });

  return new NextResponse(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${contest.name}.zip"`,
    },
  });
}
