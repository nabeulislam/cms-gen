"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getExampleBySlug } from "@/lib/example-problems";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Copy,
  Clock,
  HardDrive,
  Layers,
  FlaskConical,
  FileText,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";
import { QuickNav } from "@/components/quick-nav";

const MarkdownPreview = dynamic(
  () => import("@/components/editor/markdown-preview"),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-[#5a5e73]">Loading preview...</div>
    ),
  }
);

export default function ExampleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const problem = getExampleBySlug(slug);
  const [expandedSubtask, setExpandedSubtask] = useState<number | null>(1);

  if (!problem) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-[#8b8fa3] mb-3">Example problem not found.</p>
          <Link href="/examples">
            <Button variant="outline" size="sm">
              Back to Examples
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalScore = problem.subtasks.reduce((s, st) => s + st.maxScore, 0);

  async function handleUseAsTemplate() {
    try {
      const suffix = Math.random().toString(36).slice(2, 6);
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${problem!.name}-${suffix}`,
          title: `${problem!.title} (Copy)`,
          taskType: problem!.taskType,
          timeLimit: problem!.timeLimit,
          memoryLimit: problem!.memoryLimit,
          scoreMode: problem!.scoreMode,
          scoreType: problem!.scoreType,
          feedbackLevel: problem!.feedbackLevel,
          statement: problem!.statement,
        }),
      });

      if (!res.ok) throw new Error("Failed to create problem");
      const created = await res.json();

      // Create subtasks
      for (const st of problem!.subtasks) {
        await fetch(`/api/problems/${created.id}/subtasks`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            number: st.number,
            maxScore: st.maxScore,
            description: st.description,
          }),
        });
      }

      // Get subtasks to map numbers to IDs
      const subtasksRes = await fetch(`/api/problems/${created.id}`);
      const fullProblem = await subtasksRes.json();
      const subtaskMap: Record<number, string> = {};
      for (const st of fullProblem.subtasks) {
        subtaskMap[st.number] = st.id;
      }

      // Create test cases
      for (const tc of problem!.testcases) {
        await fetch(`/api/problems/${created.id}/testcases`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: tc.input,
            output: tc.output,
            subtaskId: subtaskMap[tc.subtaskNumber] || null,
          }),
        });
      }

      toast.success("Problem created from template!");
      router.push(`/problems/${created.id}/edit`);
    } catch {
      toast.error("Failed to create from template");
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <QuickNav />
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/examples">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-[#f0f0f5] tracking-tight">
                {problem.title}
              </h1>
              <Badge>{problem.taskType}</Badge>
            </div>
            <p className="text-sm text-[#5a5e73] mt-0.5 font-mono">
              {problem.name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(problem.statement).then(
                () => toast.success("Statement copied to clipboard!"),
                () => toast.error("Failed to copy statement")
              );
            }}
          >
            <FileText className="mr-2 h-4 w-4" />
            Copy Statement
          </Button>
          <Button onClick={handleUseAsTemplate}>
            <Copy className="mr-2 h-4 w-4" />
            Use as Template
          </Button>
        </div>
      </div>

      {/* Metadata Bar */}
      <Card className="p-4 mb-6">
        <div className="flex items-center gap-6 text-sm text-[#8b8fa3]">
          {problem.timeLimit > 0 && (
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-400/60" />
              <span>
                Time: <span className="text-[#f0f0f5]">{problem.timeLimit}s</span>
              </span>
            </span>
          )}
          {problem.memoryLimit > 0 && (
            <span className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-purple-400/60" />
              <span>
                Memory: <span className="text-[#f0f0f5]">{problem.memoryLimit} MB</span>
              </span>
            </span>
          )}
          <span className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-400/60" />
            <span>
              Subtasks:{" "}
              <span className="text-[#f0f0f5]">
                {problem.subtasks.length} ({totalScore} pts)
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-emerald-400/60" />
            <span>
              Tests: <span className="text-[#f0f0f5]">{problem.testcases.length}</span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-rose-400/60" />
            <span>
              Scoring: <span className="text-[#f0f0f5]">{problem.scoreMode}</span>
            </span>
          </span>
        </div>
      </Card>

      {/* Statement */}
      <Card className="mb-6">
        <CardHeader className="py-3 px-5 border-b border-white/[0.06]">
          <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">
            Problem Statement
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 prose max-w-none">
          <MarkdownPreview content={problem.statement} />
        </CardContent>
      </Card>

      {/* Subtasks & Test Cases */}
      <Card>
        <CardHeader className="py-3 px-5 border-b border-white/[0.06]">
          <CardTitle className="text-xs uppercase tracking-wider text-[#5a5e73]">
            Subtasks &amp; Test Cases
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {problem.subtasks.map((st) => {
            const isExpanded = expandedSubtask === st.number;
            const stTestcases = problem.testcases.filter(
              (tc) => tc.subtaskNumber === st.number
            );

            return (
              <div key={st.number} className="border-b border-white/[0.04] last:border-b-0">
                {/* Subtask Header */}
                <button
                  onClick={() =>
                    setExpandedSubtask(isExpanded ? null : st.number)
                  }
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-[#5a5e73]" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#5a5e73]" />
                    )}
                    <span className="text-sm font-medium text-[#f0f0f5]">
                      Subtask {st.number}
                    </span>
                    <span className="text-xs text-[#8b8fa3]">
                      {st.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">
                      {stTestcases.length} test
                      {stTestcases.length !== 1 ? "s" : ""}
                    </Badge>
                    <Badge variant="success">{st.maxScore} pts</Badge>
                  </div>
                </button>

                {/* Test Cases */}
                {isExpanded && (
                  <div className="px-5 pb-4 space-y-3">
                    {stTestcases.map((tc, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-2 gap-3 rounded-xl bg-black/20 border border-white/[0.04] overflow-hidden"
                      >
                        <div className="p-3">
                          <div className="text-[10px] uppercase tracking-wider text-[#5a5e73] mb-1.5 font-medium">
                            Input
                          </div>
                          <pre className="text-xs font-mono text-[#f0f0f5] whitespace-pre-wrap break-all">
                            {tc.input.trim()}
                          </pre>
                        </div>
                        <div className="p-3 border-l border-white/[0.04]">
                          <div className="text-[10px] uppercase tracking-wider text-[#5a5e73] mb-1.5 font-medium">
                            Output
                          </div>
                          <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap break-all">
                            {tc.output.trim()}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
