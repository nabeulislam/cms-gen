import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { exportProblemAsZip } from "@/lib/cms-export";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const problem = await prisma.problem.findUnique({
    where: { id },
    include: {
      testcases: { orderBy: { number: "asc" }, include: { subtask: true } },
      subtasks: { orderBy: { number: "asc" } },
      attachments: true,
    },
  });

  if (!problem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const blob = await exportProblemAsZip(problem);
  const buffer = Buffer.from(await blob.arrayBuffer());

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${problem.name}.zip"`,
    },
  });
}
