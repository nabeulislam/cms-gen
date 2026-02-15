"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileCode2,
  Trophy,
  BookOpen,
  Plus,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/problems", label: "Problems", icon: FileCode2 },
  { href: "/contests", label: "Contests", icon: Trophy },
  { href: "/examples", label: "Examples", icon: BookOpen },
];

export function QuickNav() {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1.5 mb-6 pb-4 border-b border-white/[0.06] overflow-x-auto">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive =
          pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 whitespace-nowrap",
              isActive
                ? "bg-indigo-500/12 text-indigo-300 border border-indigo-500/15"
                : "text-[#5a5e73] hover:text-[#8b8fa3] hover:bg-white/[0.03] border border-transparent"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {link.label}
          </Link>
        );
      })}
      <div className="ml-auto flex items-center gap-1.5">
        <Link
          href="/problems/new"
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-indigo-400 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/15 transition-all duration-200 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Problem
        </Link>
        <Link
          href="/contests/new"
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-purple-400 hover:bg-purple-500/10 border border-transparent hover:border-purple-500/15 transition-all duration-200 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Contest
        </Link>
      </div>
    </div>
  );
}
