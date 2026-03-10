"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { Moon, Sun, Monitor } from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-gray-900 dark:text-white font-bold text-2xl">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
        <h2 className="text-gray-900 dark:text-white font-semibold text-base mb-1">Appearance</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Choose how SolarConnect+ looks to you.</p>

        <div className="grid grid-cols-3 gap-3">
          {/* Light */}
          <button
            onClick={() => setTheme("light")}
            className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
              theme === "light"
                ? "border-[#E8A020] bg-[#E8A020]/5"
                : "border-gray-200 dark:border-[#30363D] hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="w-12 h-8 rounded-lg bg-[#F5F5F5] border border-gray-200 flex items-center justify-center">
              <div className="w-6 h-1 rounded bg-white border border-gray-200" />
            </div>
            <div className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#E8A020]" />
              <span className={`text-sm font-medium ${theme === "light" ? "text-[#E8A020]" : "text-gray-600 dark:text-gray-400"}`}>
                Light
              </span>
            </div>
            {theme === "light" && (
              <span className="text-[10px] text-[#E8A020] font-semibold uppercase tracking-wide">Active</span>
            )}
          </button>

          {/* Dark */}
          <button
            onClick={() => setTheme("dark")}
            className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
              theme === "dark"
                ? "border-[#E8A020] bg-[#E8A020]/5"
                : "border-gray-200 dark:border-[#30363D] hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="w-12 h-8 rounded-lg bg-[#0D1117] border border-[#30363D] flex items-center justify-center">
              <div className="w-6 h-1 rounded bg-[#161B22] border border-[#30363D]" />
            </div>
            <div className="flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-[#E8A020]" />
              <span className={`text-sm font-medium ${theme === "dark" ? "text-[#E8A020]" : "text-gray-600 dark:text-gray-400"}`}>
                Dark
              </span>
            </div>
            {theme === "dark" && (
              <span className="text-[10px] text-[#E8A020] font-semibold uppercase tracking-wide">Active</span>
            )}
          </button>

          {/* System */}
          <button
            disabled
            className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-gray-200 dark:border-[#30363D] opacity-40 cursor-not-allowed"
          >
            <div className="w-12 h-8 rounded-lg bg-gradient-to-r from-[#F5F5F5] to-[#0D1117] border border-gray-200 flex items-center justify-center" />
            <div className="flex items-center gap-1.5">
              <Monitor className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-sm font-medium text-gray-400">System</span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium">Coming soon</span>
          </button>
        </div>
      </div>

      {/* Account (placeholder) */}
      <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
        <h2 className="text-gray-900 dark:text-white font-semibold text-base mb-1">Account</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Profile settings and team management coming soon.</p>
      </div>

      {/* Integrations (placeholder) */}
      <div className="bg-white dark:bg-[#161B22] rounded-xl border border-gray-200 dark:border-[#30363D] shadow-sm p-5">
        <h2 className="text-gray-900 dark:text-white font-semibold text-base mb-1">Integrations</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Connect Google Calendar, Salesforce, and other tools — coming soon.</p>
      </div>
    </div>
  );
}
