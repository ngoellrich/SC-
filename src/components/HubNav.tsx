"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedLogo from "@/components/AnimatedLogo";
import {
  Home,
  LayoutGrid,
  Calculator,
  BookOpen,
  Network,
  Users,
  ShieldCheck,
  LogOut,
  Contact,
  MapPin,
  Briefcase,
  FolderKanban,
  ClipboardList,
  Settings,
  UserCircle,
  ChevronDown,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const HUB_NAV_ITEMS: NavItem[] = [
  { label: "Hub", href: "/hub", icon: Home },
  { label: "CRM", href: "/crm", icon: LayoutGrid },
  { label: "Calculator", href: "/hub/calculator", icon: Calculator },
  { label: "Knowledge Base", href: "/hub/knowledge-base", icon: BookOpen },
  { label: "Org Chart", href: "/hub/org-chart", icon: Network },
  { label: "Affiliates", href: "/hub/affiliates", icon: Users },
  { label: "Territories", href: "/hub/territories", icon: MapPin },
  { label: "Admin", href: "/hub/admin", icon: ShieldCheck },
];

export const CRM_NAV_ITEMS: NavItem[] = [
  { label: "Hub", href: "/hub", icon: Home },
  { label: "Dashboard", href: "/crm", icon: LayoutGrid },
  { label: "Leads", href: "/crm/leads", icon: Contact },
  { label: "Opportunities", href: "/crm/pipeline", icon: Briefcase },
  { label: "Projects", href: "/crm/projects", icon: FolderKanban },
  { label: "Tasks", href: "/crm/tasks", icon: ClipboardList },
];

export default function HubNav({ items }: { items?: NavItem[] }) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName = user?.fullName || user?.firstName || "User";
  const navItems = items || HUB_NAV_ITEMS;

  // Derive a stable key for the nav set so AnimatePresence knows when items changed
  const navKey = navItems.map((i) => i.href).join(",");

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-white dark:bg-[#161B22] border-b border-gray-200 dark:border-[#30363D] flex items-center px-6 gap-6 shrink-0">
      {/* Logo */}
      <Link href="/hub" className="shrink-0">
        <AnimatedLogo />
      </Link>

      {/* Nav links */}
      <nav className="flex items-center gap-1 flex-1 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={navKey}
            className="flex items-center gap-1"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {navItems.map(({ label, href, icon: Icon }) => {
              let isActive: boolean;
              if (href === "/hub" || href === "/crm") {
                isActive = pathname === href;
              } else {
                isActive = pathname === href || pathname.startsWith(href + "/");
              }

              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C]"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </nav>

      {/* User menu */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-all"
        >
          {displayName}
          <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${menuOpen ? "rotate-180" : ""}`} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-[#1C2128] border border-gray-200 dark:border-[#30363D] rounded-xl shadow-lg overflow-hidden z-50">
            <Link
              href="/crm/settings"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4 text-gray-400" />
              Settings
            </Link>
            <Link
              href="/crm/settings?tab=account"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
            >
              <UserCircle className="w-4 h-4 text-gray-400" />
              Account
            </Link>
            <div className="border-t border-gray-100 dark:border-white/8 my-1" />
            <button
              onClick={() => signOut({ redirectUrl: "/" })}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors w-full text-left"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
