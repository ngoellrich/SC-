import HubNav from "@/components/HubNav";

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5] dark:bg-[#0D1117]">
      <HubNav />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
