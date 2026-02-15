"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import toast from "react-hot-toast";
import { QuickNav } from "@/components/quick-nav";
import { slugify } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const taskTypes = [
  { value: "Batch", label: "Batch (Standard I/O)" },
  { value: "OutputOnly", label: "Output Only" },
  { value: "Communication", label: "Communication (Interactive)" },
  { value: "TwoSteps", label: "Two Steps" },
];

const scoreTypes = [
  { value: "ScoreTypeGroup", label: "Group Min (ScoreTypeGroup)" },
  { value: "ScoreTypeGroupMul", label: "Group Multiply (ScoreTypeGroupMul)" },
  { value: "ScoreTypeGroupThreshold", label: "Group Threshold" },
  { value: "ScoreTypeSum", label: "Sum (ScoreTypeSum)" },
];

export default function NewProblemPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [autoName, setAutoName] = useState(true);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (autoName) {
      setName(slugify(value));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      title: formData.get("title"),
      taskType: formData.get("taskType"),
      scoreType: formData.get("scoreType"),
      timeLimit: parseFloat(formData.get("timeLimit") as string),
      memoryLimit: parseInt(formData.get("memoryLimit") as string),
      feedbackLevel: formData.get("feedbackLevel"),
      numProcesses: parseInt(formData.get("numProcesses") as string) || 1,
    };

    const res = await fetch("/api/problems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const problem = await res.json();
      toast.success("Problem created!");
      router.push(`/problems/${problem.id}/edit`);
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to create problem");
      setLoading(false);
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <QuickNav />
      <div className="flex items-center gap-3 mb-6">
        <Link href="/problems">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">Create New Problem</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="A Plus B"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Short Name (used in CMS)</Label>
              <Input
                id="name"
                name="name"
                placeholder="aplusb"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setAutoName(false);
                }}
              />
              <p className="text-xs text-[#5a5e73]">Lowercase, no spaces. Used as the problem directory name.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taskType">Task Type</Label>
                <Select id="taskType" name="taskType" options={taskTypes} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scoreType">Score Type</Label>
                <Select id="scoreType" name="scoreType" options={scoreTypes} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="timeLimit">Time Limit (seconds)</Label>
                <Input id="timeLimit" name="timeLimit" type="number" step="0.1" defaultValue="1.0" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="memoryLimit">Memory Limit (MB)</Label>
                <Input id="memoryLimit" name="memoryLimit" type="number" defaultValue="256" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="feedbackLevel">Feedback Level</Label>
                <Select
                  id="feedbackLevel"
                  name="feedbackLevel"
                  options={[
                    { value: "full", label: "Full" },
                    { value: "partial", label: "Partial" },
                    { value: "restricted", label: "Restricted" },
                  ]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="numProcesses">Num Processes</Label>
                <Input id="numProcesses" name="numProcesses" type="number" defaultValue="1" min="1" />
                <p className="text-xs text-[#5a5e73]">For Communication tasks</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Problem"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
