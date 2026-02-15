import JSZip from "jszip";
import yaml from "js-yaml";

interface ProblemData {
  id: string;
  name: string;
  title: string;
  taskType: string;
  scoreMode: string;
  scoreType: string;
  timeLimit: number;
  memoryLimit: number;
  statement: string;
  statementFormat?: string;
  statementPdf?: Uint8Array | Buffer | null;
  statementTex?: string | null;
  feedbackLevel: string;
  numProcesses: number;
  subtasks: SubtaskData[];
  testcases: TestCaseData[];
  attachments: AttachmentData[];
}

interface SubtaskData {
  number: number;
  maxScore: number;
  description: string;
}

interface TestCaseData {
  number: number;
  input: string;
  output: string;
  isExample: boolean;
  generatorArgs?: string | null;
  subtask?: { number: number } | null;
}

interface AttachmentData {
  filename: string;
  type: string;
  language: string;
  content: string;
  isMain: boolean;
}

function getLanguageExtension(lang: string): string {
  const map: Record<string, string> = {
    cpp: ".cpp", c: ".c", py: ".py", java: ".java", pas: ".pas",
  };
  return map[lang] || `.${lang}`;
}

function generateTaskYaml(problem: ProblemData): string {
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

  // Score type parameters - subtask scores
  if (problem.subtasks.length > 0) {
    const scoreTypeParams = problem.subtasks
      .sort((a, b) => a.number - b.number)
      .map((st) => [st.maxScore, st.description || `Subtask ${st.number}`]);
    task.score_type_parameters = JSON.stringify(scoreTypeParams);
  }

  // Detect special files
  const checker = problem.attachments.find((a) => a.type === "checker");
  if (checker) {
    task.checker = checker.filename;
  }

  const manager = problem.attachments.find((a) => a.type === "manager");
  if (manager) {
    task.manager = manager.filename;
  }

  // Primary solution
  const mainSolution = problem.attachments.find(
    (a) => a.type === "solution" && a.isMain
  );
  if (mainSolution) {
    task.primary_solution = mainSolution.filename;
  }

  return yaml.dump(task, { lineWidth: -1 });
}

function generateGENFile(problem: ProblemData): string {
  const lines: string[] = [];
  
  // Group test cases by subtask
  const subtaskMap = new Map<number, TestCaseData[]>();
  
  for (const tc of problem.testcases.sort((a, b) => a.number - b.number)) {
    const stNum = tc.subtask?.number ?? 0;
    if (!subtaskMap.has(stNum)) subtaskMap.set(stNum, []);
    subtaskMap.get(stNum)!.push(tc);
  }

  for (const [stNum, tcs] of Array.from(subtaskMap.entries()).sort(([a], [b]) => a - b)) {
    if (stNum > 0) {
      lines.push(`# ST: ${stNum}`);
    }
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

export async function exportProblemAsZip(problem: ProblemData): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder(problem.name)!;

  // task.yaml
  root.file("task.yaml", generateTaskYaml(problem));

  // statement/
  const statementDir = root.folder("statement")!;
  if (problem.statement) {
    statementDir.file("statement.md", problem.statement);
  }
  if (problem.statementPdf) {
    statementDir.file("statement.pdf", problem.statementPdf);
  }
  if (problem.statementTex) {
    statementDir.file("statement.tex", problem.statementTex);
  }

  // gen/
  const genDir = root.folder("gen")!;
  genDir.file("GEN", generateGENFile(problem));
  
  const generator = problem.attachments.find((a) => a.type === "generator");
  if (generator) {
    genDir.file(generator.filename, generator.content);
  }

  // sol/
  const solDir = root.folder("sol")!;
  const solutions = problem.attachments.filter((a) => a.type === "solution");
  for (const sol of solutions) {
    solDir.file(sol.filename, sol.content);
  }
  const graders = problem.attachments.filter((a) => a.type === "grader");
  for (const g of graders) {
    solDir.file(g.filename, g.content);
  }

  // check/
  const checker = problem.attachments.find((a) => a.type === "checker");
  if (checker) {
    const checkDir = root.folder("check")!;
    checkDir.file(checker.filename, checker.content);
  }

  // cor/ (for communication)
  if (problem.taskType === "Communication") {
    const corDir = root.folder("cor")!;
    const manager = problem.attachments.find((a) => a.type === "manager");
    if (manager) corDir.file(manager.filename, manager.content);
    const stubs = problem.attachments.filter((a) => a.type === "stub");
    for (const s of stubs) corDir.file(s.filename, s.content);
  }

  // input/ and output/
  const inputDir = root.folder("input")!;
  const outputDir = root.folder("output")!;
  
  for (const tc of problem.testcases.sort((a, b) => a.number - b.number)) {
    inputDir.file(`input${tc.number}.txt`, tc.input);
    outputDir.file(`output${tc.number}.txt`, tc.output);
  }

  // att/ (attachment files for contestants)
  const attFiles = problem.attachments.filter(
    (a) => a.type === "attachment" || a.type === "header"
  );
  if (attFiles.length > 0) {
    const attDir = root.folder("att")!;
    for (const f of attFiles) {
      attDir.file(f.filename, f.content);
    }
  }

  return await zip.generateAsync({ type: "blob" });
}

export function exportProblemAsDirectory(problem: ProblemData): Map<string, string> {
  const files = new Map<string, string>();
  const prefix = problem.name;

  files.set(`${prefix}/task.yaml`, generateTaskYaml(problem));
  if (problem.statement) {
    files.set(`${prefix}/statement/statement.md`, problem.statement);
  }
  if (problem.statementTex) {
    files.set(`${prefix}/statement/statement.tex`, problem.statementTex);
  }
  files.set(`${prefix}/gen/GEN`, generateGENFile(problem));

  const generator = problem.attachments.find((a) => a.type === "generator");
  if (generator) files.set(`${prefix}/gen/${generator.filename}`, generator.content);

  const solutions = problem.attachments.filter((a) => a.type === "solution");
  for (const sol of solutions) files.set(`${prefix}/sol/${sol.filename}`, sol.content);

  const graders = problem.attachments.filter((a) => a.type === "grader");
  for (const g of graders) files.set(`${prefix}/sol/${g.filename}`, g.content);

  const checker = problem.attachments.find((a) => a.type === "checker");
  if (checker) files.set(`${prefix}/check/${checker.filename}`, checker.content);

  if (problem.taskType === "Communication") {
    const manager = problem.attachments.find((a) => a.type === "manager");
    if (manager) files.set(`${prefix}/cor/${manager.filename}`, manager.content);
    const stubs = problem.attachments.filter((a) => a.type === "stub");
    for (const s of stubs) files.set(`${prefix}/cor/${s.filename}`, s.content);
  }

  for (const tc of problem.testcases.sort((a, b) => a.number - b.number)) {
    files.set(`${prefix}/input/input${tc.number}.txt`, tc.input);
    files.set(`${prefix}/output/output${tc.number}.txt`, tc.output);
  }

  const attFiles = problem.attachments.filter((a) => a.type === "attachment" || a.type === "header");
  for (const f of attFiles) files.set(`${prefix}/att/${f.filename}`, f.content);

  return files;
}
