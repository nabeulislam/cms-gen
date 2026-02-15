"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { slugify } from "@/lib/utils";
import toast from "react-hot-toast";
import { QuickNav } from "@/components/quick-nav";

const tokenModes = [
  { value: "infinite", label: "Infinite" },
  { value: "finite", label: "Finite" },
  { value: "disabled", label: "Disabled" },
];

export default function NewContestPage() {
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
      description: formData.get("description") || "",
      tokenMode: formData.get("tokenMode"),
    };

    const res = await fetch("/api/contests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const contest = await res.json();
      toast.success("Contest created!");
      router.push(`/contests/${contest.id}/edit`);
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to create contest");
      setLoading(false);
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <QuickNav />
      <div className="flex items-center gap-3 mb-6">
        <Link href="/contests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-[#f0f0f5] tracking-tight">Create New Contest</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="National Olympiad 2025"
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
                placeholder="national-olympiad-2025"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setAutoName(false);
                }}
              />
              <p className="text-xs text-[#5a5e73]">Lowercase, no spaces. Used as the contest directory name.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Contest description..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tokenMode">Token Mode</Label>
              <Select id="tokenMode" name="tokenMode" options={tokenModes} />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Contest"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
