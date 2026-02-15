import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const search = url.searchParams.get("search") || "";
  const taskType = url.searchParams.get("taskType") || "";
  const status = url.searchParams.get("status") || "";

  const where: any = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { title: { contains: search } },
    ];
  }
  if (taskType) where.taskType = taskType;
  if (status) where.status = status;

  const problems = await prisma.problem.findMany({
    where,
    include: {
      author: { select: { id: true, username: true, name: true } },
      _count: { select: { testcases: true, subtasks: true, attachments: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(problems);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, title, taskType, scoreMode, scoreType, timeLimit, memoryLimit, feedbackLevel, numProcesses, statement, statementFormat } = body;

  if (!name || !title) {
    return NextResponse.json({ error: "Name and title are required" }, { status: 400 });
  }

  // Check unique name
  const existing = await prisma.problem.findUnique({ where: { name } });
  if (existing) {
    return NextResponse.json({ error: "Problem with this name already exists" }, { status: 409 });
  }

  const problem = await prisma.problem.create({
    data: {
      name,
      title,
      taskType: taskType || "Batch",
      scoreMode: scoreMode || "group_min",
      scoreType: scoreType || "ScoreTypeGroup",
      timeLimit: timeLimit || 1.0,
      memoryLimit: memoryLimit || 256,
      feedbackLevel: feedbackLevel || "full",
      numProcesses: numProcesses || 1,
      statement: statement || "",
      statementFormat: statementFormat || "markdown",
      authorId: session.user.id,
    },
  });

  return NextResponse.json(problem, { status: 201 });
}
