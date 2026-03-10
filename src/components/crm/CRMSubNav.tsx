"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const CRM_NAV_ITEMS = [
  { label: "Dashboard", href: "/crm" },
  { label: "Pipeline", href: "/crm/pipeline" },
  { label: "Leads", href: "/crm/leads" },
  { label: "Quotes", href: "/crm/quotes" },
  { label: "Calendar", href: "/crm/calendar" },
  { label: "Tasks", href: "/crm/tasks" },
  { label: "Settings", href: "/crm/settings" },
];

export default function CRMSubNav() {
  const pathname = usePathname();

  return (
    <div className="h-10 bg-white dark:bg-[#161B22] border-b border-gray-200 dark:border-[#30363D] flex items-center px-6 gap-1 shrink-0">
      {CRM_NAV_ITEMS.map(({ label, href }) => {
        const active = pathname === href || (href !== "/crm" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              active
                ? "bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
