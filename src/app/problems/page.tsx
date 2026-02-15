"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Download, Trash2, Edit, FileCode2 } from "lucide-react";
import { QuickNav } from "@/components/quick-nav";
import toast from "react-hot-toast";

interface Problem {
  id: string;
  name: string;
  title: string;
  taskType: string;
  status: string;
  timeLimit: number;
  memoryLimit: number;
  updatedAt: string;
  author: { username: string; name: string | null };
  _count: { testcases: number; subtasks: number; attachments: number };
}

const taskTypeColors: Record<string, "default" | "secondary" | "success" | "warning"> = {
  Batch: "default",
  OutputOnly: "secondary",
  Communication: "warning",
  TwoSteps: "success",
};

const statusColors: Record<string, "default" | "success" | "warning" | "secondary"> = {
  draft: "warning",
  ready: "success",
  exported: "secondary",
};

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProblems();
  }, [search]);

  async function fetchProblems() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/problems?${params}`);
    if (res.ok) {
      setProblems(await res.json());
    }
    setLoading(false);
  }

  async function deleteProblem(id: string) {
    if (!confirm("Are you sure you want to delete this problem?")) return;
    const res = await fetch(`/api/problems/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Problem deleted");
      fetchProblems();
    } else {
      toast.error("Failed to delete problem");
    }
  }

  async function exportProblem(id: string, name: string) {
    const res = await fetch(`/api/problems/${id}/export`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Problem exported");
    } else {
      toast.error("Failed to export");
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <QuickNav />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">Problems</h1>
          <p className="text-[#5a5e73] mt-1">Manage your CMS problems</p>
        </div>
        <Link href="/problems/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Problem
          </Button>
        </Link>
      </div>

      <div className="mb-5">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a5e73]" />
          <Input
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400 mx-auto mb-3" />
          <p className="text-[#5a5e73] text-sm">Loading...</p>
        </div>
      ) : problems.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileCode2 className="mx-auto h-12 w-12 text-[#5a5e73]/40 mb-4" />
            <p className="text-[#5a5e73] mb-4">No problems found</p>
            <Link href="/problems/new">
              <Button>Create your first problem</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {problems.map((problem) => (
            <Card key={problem.id} className="hover:border-white/[0.12] transition-all duration-200 group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <Link
                        href={`/problems/${problem.id}/edit`}
                        className="font-semibold text-[#f0f0f5] hover:text-indigo-300 transition-colors truncate"
                      >
                        {problem.title}
                      </Link>
                      <Badge variant={taskTypeColors[problem.taskType]}>
                        {problem.taskType}
                      </Badge>
                      <Badge variant={statusColors[problem.status]}>
                        {problem.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#5a5e73]">
                      {problem.name} · {problem.timeLimit}s / {problem.memoryLimit}MB ·{" "}
                      {problem._count.testcases} tests · {problem._count.subtasks} subtasks ·{" "}
                      by {problem.author.name || problem.author.username}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 ml-4 opacity-60 group-hover:opacity-100 transition-opacity">
                    <Link href={`/problems/${problem.id}/edit`}>
                      <Button variant="ghost" size="icon" title="Edit">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Export as ZIP"
                      onClick={() => exportProblem(problem.id, problem.name)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete"
                      onClick={() => deleteProblem(problem.id)}
                      className="hover:!text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
