"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Kanban,
  Users,
  FileText,
  ClipboardList,
  Settings,
  Zap,
  ChevronRight,
  LogOut,
  CalendarDays,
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

export default function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useClerk();

  return (
    <aside className="w-[220px] shrink-0 flex flex-col bg-[#0D1117] border-r border-white/[0.06] min-h-screen">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-[#2E7D32] flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div>
          <span className="font-heading text-white font-bold text-sm tracking-tight">SolarConnect</span>
          <span className="text-[#FFB300] font-bold text-sm">+</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/crm" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                active
                  ? "bg-[#2E7D32]/15 text-[#2E7D32]"
                  : "text-[#9E9E9E] hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-4 py-4 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center text-white font-bold text-xs">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">Jake Dawson</p>
            <p className="text-[#616161] text-[11px] truncate">Sales Rep</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#616161] hover:text-[#D32F2F] hover:bg-[#D32F2F]/10 transition-all text-xs font-medium"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
