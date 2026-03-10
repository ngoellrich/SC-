"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useState, useEffect, useCallback } from "react";
import {
  ChevronRight,
  Calendar,
  DollarSign,
  ExternalLink,
  Megaphone,
  Newspaper,
  Users,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { SEED_COMMISSIONS, SEED_REFERRALS, INIT_ANNOUNCEMENTS } from "@/lib/hub/mock-data";
import { fmt$ } from "@/lib/hub/format";

const QUICK_ACTIONS = [
  { label: "CRM", href: "/crm", image: "/images/hub/crm.jpg" },
  { label: "New Quote", href: "/hub/calculator", image: "/images/hub/quote.jpg" },
  { label: "My Referrals", href: "/hub/affiliates", image: "/images/hub/referrals.jpg" },
  { label: "Team", href: "/hub/org-chart", image: "/images/hub/team.jpg" },
  { label: "Resources", href: "/hub/knowledge-base", image: "/images/hub/resources.jpg" },
];

interface NewsArticle {
  title: string;
  source: string;
  url: string;
  published?: string;
}

const NEWS_CACHE_KEY = "solarconnect_news_cache";
const FOUR_HOURS = 4 * 60 * 60 * 1000;

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  Contacted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  Qualified: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  Sold: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  Paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  Cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
};

function parseRSS(xml: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match: RegExpExecArray | null;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1") ?? "";
    const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "#";
    const source = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1]?.replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1") ?? "";
    const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
    items.push({ title, source, url: link, published: pubDate });
  }
  return items;
}

function useNewsArticles() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastFetched, setLastFetched] = useState<number | null>(null);

  const fetchNews = useCallback(async (force = false) => {
    // Check cache
    if (!force) {
      try {
        const cached = sessionStorage.getItem(NEWS_CACHE_KEY);
        if (cached) {
          const { articles: cachedArticles, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < FOUR_HOURS) {
            setArticles(cachedArticles);
            setLastFetched(timestamp);
            setLoading(false);
            return;
          }
        }
      } catch { /* ignore */ }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error("Failed to fetch");
      const xml = await res.text();
      const parsed = parseRSS(xml).slice(0, 8);
      const now = Date.now();
      setArticles(parsed);
      setLastFetched(now);
      try {
        sessionStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({ articles: parsed, timestamp: now }));
      } catch { /* ignore */ }
    } catch {
      // Fallback to static data
      setArticles([
        { title: "Solar energy news loading...", source: "Refresh to try again", url: "#" },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNews(); }, [fetchNews]);

  return { articles, loading, lastFetched, refresh: () => fetchNews(true) };
}

export default function HubPage() {
  const { user } = useUser();
  const { articles: newsArticles, loading: newsLoading, lastFetched, refresh: refreshNews } = useNewsArticles();
  const now = new Date();
  const lastUpdated = lastFetched
    ? new Date(lastFetched).toLocaleString("en-US", {
        month: "numeric", day: "numeric", year: "numeric",
        hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
      })
    : now.toLocaleString("en-US", {
        month: "numeric", day: "numeric", year: "numeric",
        hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
      });

  // Compute stats from mock data
  const quotesThisMonth = SEED_COMMISSIONS.filter((c) => {
    const d = new Date(c.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const activeReferrals = SEED_REFERRALS.filter(
    (r) => r.status !== "Paid" && r.status !== "Cancelled"
  ).length;

  const commissionYTD = SEED_COMMISSIONS.reduce((sum, c) => sum + c.total_commission, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#2C3E50] to-[#3A5068] h-40 flex items-center px-8">
        <div className="relative z-10">
          <h1 className="text-white font-bold text-3xl font-[family-name:var(--font-heading)]">Hub</h1>
          <p className="text-white/70 text-sm mt-1">Your solar command center</p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-80 opacity-30">
          <div className="w-full h-full bg-gradient-to-l from-transparent to-[#2C3E50]" />
        </div>
      </div>

      {/* Stats + Announcements row */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 grid grid-cols-3 gap-4">
          <StatCard value={String(quotesThisMonth)} label="Quotes This Month" color="text-[#FFB300]" />
          <StatCard value={String(activeReferrals)} label="Active Referrals" color="text-[#FFB300]" />
          <StatCard value={fmt$(commissionYTD)} label="Commission YTD" color="text-[#FFB300]" />
        </div>

        {/* Announcements */}
        <div className="col-span-4 bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-5">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-gray-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Announcements</h2>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {INIT_ANNOUNCEMENTS.filter((a) => a.is_active).map((a) => (
              <div key={a.id} className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FFB300]/10 flex items-center justify-center shrink-0">
                  <Megaphone className="w-4 h-4 text-[#FFB300]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-gray-700 dark:text-gray-300 font-medium truncate">{a.title}</p>
                  <p className="text-xs text-gray-400 truncate">{a.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white text-base mb-4">Quick Actions</h2>
        <div className="flex gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="relative group rounded-2xl overflow-hidden h-28 flex-1 bg-gray-200 dark:bg-gray-700"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10 z-10" />
              <span className="absolute bottom-3 left-3 z-20 text-white text-sm font-semibold">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-6">
          {/* Weekly Schedule */}
          <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-4 h-4 text-gray-500" />
              <h2 className="font-semibold text-gray-900 dark:text-white text-base">Weekly Schedule</h2>
            </div>
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
              <Calendar className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
              <p className="text-sm font-medium">No calendar linked</p>
              <p className="text-xs mt-1">Contact admin to connect your Google Calendar</p>
            </div>
          </div>

          {/* Active Referrals */}
          <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <h2 className="font-semibold text-gray-900 dark:text-white text-base">Active Referrals</h2>
              </div>
              <Link href="/hub/affiliates" className="text-[#FFB300] text-sm font-medium hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#30363D]">
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Customer</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Address</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Status</th>
                  <th className="text-right pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Payout</th>
                </tr>
              </thead>
              <tbody>
                {SEED_REFERRALS.slice(0, 4).map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 dark:border-[#30363D]/30">
                    <td className="py-2.5 text-gray-900 dark:text-white font-medium">
                      {r.customer_first_name} {r.customer_last_name}
                    </td>
                    <td className="py-2.5 text-gray-500 dark:text-gray-400 text-xs">{r.customer_address}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_COLORS[r.status] || ""}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-gray-900 dark:text-white">{fmt$(r.payout_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* My Commissions */}
          <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-gray-500" />
                <h2 className="font-semibold text-gray-900 dark:text-white text-base">My Commissions</h2>
              </div>
              <Link href="/hub/commissions" className="text-[#FFB300] text-sm font-medium hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-[#30363D]">
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">ID</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Customer</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Installer</th>
                  <th className="text-right pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Commission</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Status</th>
                  <th className="text-left pb-2 text-gray-500 dark:text-gray-400 font-semibold text-xs">Date</th>
                </tr>
              </thead>
              <tbody>
                {SEED_COMMISSIONS.slice(0, 5).map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 dark:border-[#30363D]/30">
                    <td className="py-2.5 text-gray-500 font-mono text-xs">{c.display_id}</td>
                    <td className="py-2.5 text-gray-900 dark:text-white font-medium">{c.customer_name}</td>
                    <td className="py-2.5 text-gray-500 dark:text-gray-400">{c.installer}</td>
                    <td className="py-2.5 text-right font-mono text-[#2E7D32] font-semibold">{fmt$(c.total_commission)}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_COLORS[c.status] || ""}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-500 text-xs">{c.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column — Solar News */}
        <div className="col-span-4 bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-[#FFB300]" />
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Solar News</h2>
            </div>
            <button
              onClick={refreshNews}
              disabled={newsLoading}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors disabled:opacity-40"
              title="Refresh news"
            >
              {newsLoading ? (
                <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
              )}
            </button>
          </div>
          <p className="text-gray-400 text-xs mb-4 flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
            Last updated: {lastUpdated}
          </p>
          <div className="space-y-1">
            {newsLoading && newsArticles.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
              </div>
            ) : (
              newsArticles.slice(0, 5).map((article, i) => (
                <a
                  key={i}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-2 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors border border-gray-100 dark:border-[#30363D]"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 dark:text-gray-200 font-medium leading-snug">{article.title}</p>
                    <p className="text-xs text-gray-400 mt-1">{article.source || article.published}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-1" />
                </a>
              ))
            )}
          </div>
          <button
            onClick={refreshNews}
            className="w-full mt-4 text-center text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 flex items-center justify-center gap-1"
          >
            Refresh Articles <RefreshCw className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-5 flex flex-col items-center justify-center text-center">
      <p className={`font-mono text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-gray-500 text-sm mt-1">{label}</p>
    </div>
  );
}
