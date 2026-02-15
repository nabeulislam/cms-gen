"use client";

import Link from "next/link";
import { exampleProblems, type ExampleProblem } from "@/lib/example-problems";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BookOpen,
  Clock,
  HardDrive,
  Layers,
  FlaskConical,
  ArrowRight,
} from "lucide-react";

export default function ExamplesPage() {
  return (
    <div className="p-6 lg:p-8 max-w-5xl">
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

      {/* Problem Cards */}
      <div className="space-y-4">
        {exampleProblems.map((prob) => (
          <ExampleCard key={prob.slug} problem={prob} />
        ))}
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
              <h2 className="text-lg font-semibold text-[#f0f0f5] group-hover:text-indigo-300 transition-colors">
                {problem.title}
              </h2>
              <Badge>{problem.taskType}</Badge>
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
