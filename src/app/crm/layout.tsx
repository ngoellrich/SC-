"use client";

import HubNav, { CRM_NAV_ITEMS } from "@/components/HubNav";

export default function CRMLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5] dark:bg-[#0D1117]">
      <HubNav items={CRM_NAV_ITEMS} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
