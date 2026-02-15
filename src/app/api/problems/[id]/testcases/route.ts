import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const testcases = await prisma.testCase.findMany({
    where: { problemId: id },
    include: { subtask: true },
    orderBy: { number: "asc" },
  });

  return NextResponse.json(testcases);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // Auto-assign test case number
  const maxTc = await prisma.testCase.findFirst({
    where: { problemId: id },
    orderBy: { number: "desc" },
  });
  const nextNumber = (maxTc?.number ?? -1) + 1;

  const testcase = await prisma.testCase.create({
    data: {
      number: nextNumber,
      input: body.input || "",
      output: body.output || "",
      isExample: body.isExample || false,
      generatorArgs: body.generatorArgs || null,
      problemId: id,
      subtaskId: body.subtaskId || null,
    },
  });

  return NextResponse.json(testcase, { status: 201 });
}
