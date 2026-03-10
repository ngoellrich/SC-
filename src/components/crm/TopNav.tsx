"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Kanban,
  Users,
  FileText,
  CalendarDays,
  ClipboardList,
  Settings,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/crm", icon: LayoutDashboard },
  { label: "Pipeline", href: "/crm/pipeline", icon: Kanban },
  { label: "Leads", href: "/crm/leads", icon: Users },
  { label: "Quotes", href: "/crm/quotes", icon: FileText },
  { label: "Calendar", href: "/crm/calendar", icon: CalendarDays },
  { label: "Tasks", href: "/crm/tasks", icon: ClipboardList },
  { label: "Settings", href: "/crm/settings", icon: Settings },
];

export default function TopNav() {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <header className="h-14 bg-white dark:bg-[#161B22] border-b border-gray-200 dark:border-[#30363D] flex items-center px-6 gap-6 shrink-0">
      {/* Logo */}
      <Link href="/crm" className="shrink-0">
        <span className="font-bold text-xl" style={{ letterSpacing: "-0.12em" }}>
          <span className="text-[#E8A020]">solar</span>
          <span className="text-[#1C1C1C] dark:text-white">connect</span>
          <span className="text-[#E8A020]">+</span>
        </span>
      </Link>

      {/* Nav links */}
      <nav className="flex items-center gap-1 flex-1">
        {NAV_ITEMS.map(({ label, href }) => {
          const active = pathname === href || (href !== "/crm" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                active
                  ? "bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C]"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#E8A020] to-[#C8960C] flex items-center justify-center text-white font-bold text-[10px]">
            JD
          </div>
          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">Jake Dawson</span>
        </div>
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
