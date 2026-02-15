"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { exampleProblems, type ExampleProblem } from "@/lib/example-problems";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  BookOpen,
  Clock,
  HardDrive,
  Layers,
  FlaskConical,
  ArrowRight,
  Search,
  Terminal,
  FileOutput,
  MessageSquare,
  ShieldCheck,
  Cog,
} from "lucide-react";
import { QuickNav } from "@/components/quick-nav";

type Category = "all" | "batch" | "outputonly" | "communication" | "checker" | "grader";

const categories: { key: Category; label: string }[] = [
  { key: "all", label: "All" },
  { key: "batch", label: "Batch" },
  { key: "outputonly", label: "Output Only" },
  { key: "communication", label: "Communication" },
  { key: "checker", label: "With Checker" },
  { key: "grader", label: "With Grader" },
];

const taskTypeDescriptions: Record<string, string> = {
  Batch: "Standard problem: read from stdin, write to stdout within time/memory limits.",
  OutputOnly: "No time/memory limit. Solve offline and submit output files directly.",
  Communication: "Interactive problem: your program communicates with a judge process.",
  TwoSteps: "Two-phase problem: first program produces data, second program uses it.",
};

function matchesCategory(prob: ExampleProblem, cat: Category): boolean {
  if (cat === "all") return true;
  if (cat === "batch") return prob.taskType === "Batch";
  if (cat === "outputonly") return prob.taskType === "OutputOnly";
  if (cat === "communication") return prob.taskType === "Communication";
  if (cat === "checker") return !!prob.hasChecker;
  if (cat === "grader") return !!prob.hasGrader;
  return true;
}

function getTaskTypeIcon(prob: ExampleProblem) {
  if (prob.taskType === "Communication")
    return <MessageSquare className="h-4 w-4 text-cyan-400" />;
  if (prob.taskType === "OutputOnly")
    return <FileOutput className="h-4 w-4 text-amber-400" />;
  if (prob.hasGrader)
    return <Cog className="h-4 w-4 text-purple-400" />;
  if (prob.hasChecker)
    return <ShieldCheck className="h-4 w-4 text-emerald-400" />;
  return <Terminal className="h-4 w-4 text-indigo-400" />;
}

export default function ExamplesPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return exampleProblems.filter((p) => {
      if (!matchesCategory(p, activeCategory)) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.title.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [activeCategory, search]);

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <QuickNav />
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/20">
            <BookOpen className="h-5 w-5 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">
            Example Problems
          </h1>
        </div>
        <p className="text-[#8b8fa3] mt-1 ml-[52px]">
          Browse reference problems with full statements, subtasks, and test
          cases. Use them as templates to quickly create your own.
        </p>
      </div>

      {/* Search + Category Filters */}
      <div className="mb-6 space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5a5e73]" />
          <Input
            placeholder="Search by name or title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 border ${
                activeCategory === cat.key
                  ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/20 shadow-sm"
                  : "text-[#8b8fa3] hover:text-[#f0f0f5] hover:bg-white/[0.04] border-transparent"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Problem Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-[#5a5e73]">
            No examples match your filters.
          </div>
        ) : (
          filtered.map((prob) => (
            <ExampleCard key={prob.slug} problem={prob} />
          ))
        )}
      </div>
    </div>
  );
}

function ExampleCard({ problem }: { problem: ExampleProblem }) {
  const totalScore = problem.subtasks.reduce((s, st) => s + st.maxScore, 0);

  return (
    <Link href={`/examples/${problem.slug}`}>
      <Card className="p-5 group hover:border-white/[0.12] transition-all duration-200 cursor-pointer">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 mb-2 flex-wrap">
              {getTaskTypeIcon(problem)}
              <h2 className="text-lg font-semibold text-[#f0f0f5] group-hover:text-indigo-300 transition-colors">
                {problem.title}
              </h2>
              <div className="relative group/badge">
                <Badge>{problem.taskType}</Badge>
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover/badge:block z-50 pointer-events-none">
                  <div className="bg-[#1a1b26] border border-white/[0.1] rounded-lg px-3 py-2 text-xs text-[#8b8fa3] w-56 shadow-xl">
                    {taskTypeDescriptions[problem.taskType] ?? problem.taskType}
                  </div>
                </div>
              </div>
              {problem.hasChecker && (
                <Badge variant="success">Checker</Badge>
              )}
              {problem.hasGrader && (
                <Badge variant="warning">Grader</Badge>
              )}
            </div>
            <p className="text-sm text-[#5a5e73] font-mono mb-3">
              {problem.name}
            </p>
            <div className="flex items-center gap-5 text-xs text-[#8b8fa3]">
              {problem.timeLimit > 0 && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-indigo-400/60" />
                  {problem.timeLimit}s
                </span>
              )}
              {problem.memoryLimit > 0 && (
                <span className="flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5 text-purple-400/60" />
                  {problem.memoryLimit} MB
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-amber-400/60" />
                {problem.subtasks.length} subtask
                {problem.subtasks.length !== 1 ? "s" : ""} · {totalScore} pts
              </span>
              <span className="flex items-center gap-1.5">
                <FlaskConical className="h-3.5 w-3.5 text-emerald-400/60" />
                {problem.testcases.length} test case
                {problem.testcases.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-[#5a5e73] group-hover:text-indigo-400 transition-colors shrink-0 mt-1" />
        </div>
      </Card>
    </Link>
  );
}
