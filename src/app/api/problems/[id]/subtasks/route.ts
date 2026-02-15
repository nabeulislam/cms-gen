import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const maxSt = await prisma.subtask.findFirst({
    where: { problemId: id },
    orderBy: { number: "desc" },
  });
  const nextNumber = (maxSt?.number ?? 0) + 1;

  const subtask = await prisma.subtask.create({
    data: {
      number: nextNumber,
      maxScore: body.maxScore || 0,
      description: body.description || "",
      problemId: id,
    },
  });

  return NextResponse.json(subtask, { status: 201 });
}
