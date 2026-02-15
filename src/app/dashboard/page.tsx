import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCode2, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  const [totalProblems, draftCount, readyCount, exportedCount] = await Promise.all([
    prisma.problem.count(),
    prisma.problem.count({ where: { status: "draft" } }),
    prisma.problem.count({ where: { status: "ready" } }),
    prisma.problem.count({ where: { status: "exported" } }),
  ]);

  const recentProblems = await prisma.problem.findMany({
    take: 5,
    orderBy: { updatedAt: "desc" },
    include: {
      author: { select: { username: true, name: true } },
      _count: { select: { testcases: true } },
    },
  });

  const stats = [
    { label: "Total Problems", value: totalProblems, icon: FileCode2, color: "text-blue-600 bg-blue-100" },
    { label: "Drafts", value: draftCount, icon: Clock, color: "text-yellow-600 bg-yellow-100" },
    { label: "Ready", value: readyCount, icon: CheckCircle2, color: "text-green-600 bg-green-100" },
    { label: "Exported", value: exportedCount, icon: AlertCircle, color: "text-purple-600 bg-purple-100" },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back, {session?.user?.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Problems</CardTitle>
        </CardHeader>
        <CardContent>
          {recentProblems.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No problems yet.{" "}
              <Link href="/problems/new" className="text-blue-600 hover:underline">
                Create your first problem
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {recentProblems.map((p) => (
                <Link
                  key={p.id}
                  href={`/problems/${p.id}/edit`}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium">{p.title}</p>
                    <p className="text-sm text-gray-500">
                      {p.name} · {p.taskType} · {p._count.testcases} tests
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                    p.status === "ready" ? "bg-green-100 text-green-700" :
                    p.status === "exported" ? "bg-purple-100 text-purple-700" :
                    "bg-yellow-100 text-yellow-700"
                  }`}>
                    {p.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
