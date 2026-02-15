"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save } from "lucide-react";
import toast from "react-hot-toast";

interface MetadataTabProps {
  problem: any;
  onUpdate: () => void;
}

export function MetadataTab({ problem, onUpdate }: MetadataTabProps) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title"),
      name: formData.get("name"),
      taskType: formData.get("taskType"),
      scoreType: formData.get("scoreType"),
      timeLimit: parseFloat(formData.get("timeLimit") as string),
      memoryLimit: parseInt(formData.get("memoryLimit") as string),
      feedbackLevel: formData.get("feedbackLevel"),
      numProcesses: parseInt(formData.get("numProcesses") as string) || 1,
      status: formData.get("status"),
    };

    const res = await fetch(`/api/problems/${problem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success("Metadata saved");
      onUpdate();
    } else {
      toast.error("Failed to save");
    }
    setSaving(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Problem Metadata</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={problem.title} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Short Name</Label>
              <Input id="name" name="name" defaultValue={problem.name} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taskType">Task Type</Label>
              <Select
                id="taskType"
                name="taskType"
                defaultValue={problem.taskType}
                options={[
                  { value: "Batch", label: "Batch" },
                  { value: "OutputOnly", label: "Output Only" },
                  { value: "Communication", label: "Communication" },
                  { value: "TwoSteps", label: "Two Steps" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scoreType">Score Type</Label>
              <Select
                id="scoreType"
                name="scoreType"
                defaultValue={problem.scoreType}
                options={[
                  { value: "ScoreTypeGroup", label: "Group Min" },
                  { value: "ScoreTypeGroupMul", label: "Group Multiply" },
                  { value: "ScoreTypeGroupThreshold", label: "Group Threshold" },
                  { value: "ScoreTypeSum", label: "Sum" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeLimit">Time Limit (s)</Label>
              <Input id="timeLimit" name="timeLimit" type="number" step="0.1" defaultValue={problem.timeLimit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memoryLimit">Memory Limit (MB)</Label>
              <Input id="memoryLimit" name="memoryLimit" type="number" defaultValue={problem.memoryLimit} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numProcesses">Num Processes</Label>
              <Input id="numProcesses" name="numProcesses" type="number" defaultValue={problem.numProcesses} min="1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="feedbackLevel">Feedback Level</Label>
              <Select
                id="feedbackLevel"
                name="feedbackLevel"
                defaultValue={problem.feedbackLevel}
                options={[
                  { value: "full", label: "Full" },
                  { value: "partial", label: "Partial" },
                  { value: "restricted", label: "Restricted" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                id="status"
                name="status"
                defaultValue={problem.status}
                options={[
                  { value: "draft", label: "Draft" },
                  { value: "ready", label: "Ready" },
                  { value: "exported", label: "Exported" },
                ]}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving..." : "Save Metadata"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
