"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileCode2,
  BookOpen,
  Trophy,
  LogOut,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/problems", label: "Problems", icon: FileCode2 },
  { href: "/contests", label: "Contests", icon: Trophy },
  { href: "/examples", label: "Examples", icon: BookOpen },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-white/[0.06] bg-white/[0.02] backdrop-blur-xl">
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-white/[0.06] px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <FileCode2 className="h-4 w-4 text-indigo-400" />
          </div>
          <span className="font-bold text-[#f0f0f5] text-lg tracking-tight">
            CMS <span className="text-indigo-400">Gen</span>
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-indigo-500/12 text-indigo-300 border border-indigo-500/15 shadow-sm shadow-indigo-500/5"
                  : "text-[#8b8fa3] hover:bg-white/[0.04] hover:text-[#f0f0f5] border border-transparent"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive ? "text-indigo-400" : "")} />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4">
          <Link href="/problems/new">
            <Button className="w-full" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              New Problem
            </Button>
          </Link>
        </div>
      </nav>

      {/* User */}
      <div className="border-t border-white/[0.06] p-3">
        <div className="flex items-center justify-between rounded-xl p-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 border border-purple-500/20 text-sm font-medium text-purple-300">
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#f0f0f5] truncate">{session?.user?.name}</p>
              <p className="text-xs text-[#5a5e73] truncate">{session?.user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-lg p-2 text-[#5a5e73] hover:bg-white/[0.06] hover:text-red-400 transition-all duration-200"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
