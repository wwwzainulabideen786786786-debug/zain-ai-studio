"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Clapperboard,
  FileText,
  FolderKanban,
  Hash,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Settings,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStudio } from "@/context/StudioProvider";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  mobilePrimary?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", shortLabel: "Home", icon: LayoutDashboard, mobilePrimary: true },
  { href: "/ideas", label: "Content Ideas", shortLabel: "Ideas", icon: Lightbulb, mobilePrimary: true },
  { href: "/scripts", label: "Script Generator", shortLabel: "Scripts", icon: FileText, mobilePrimary: true },
  { href: "/storyboard", label: "Storyboard", shortLabel: "Scenes", icon: Clapperboard, mobilePrimary: true },
  { href: "/captions", label: "Captions & Tags", shortLabel: "Captions", icon: Hash },
  { href: "/projects", label: "Video Projects", shortLabel: "Projects", icon: FolderKanban, mobilePrimary: true },
  { href: "/queue", label: "Publishing Queue", shortLabel: "Queue", icon: CalendarClock },
  { href: "/analytics", label: "Analytics (Demo)", shortLabel: "Stats", icon: BarChart3 },
  { href: "/settings", label: "Settings", shortLabel: "Settings", icon: Settings },
];

const MOBILE_PRIMARY = NAV_ITEMS.filter((item) => item.mobilePrimary);

function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 focus:outline-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 border border-teal-400/25">
        <Clapperboard className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold leading-tight tracking-tight text-white">
          Zain AI Studio
        </p>
        <p className="text-[10px] font-medium uppercase tracking-wider text-amber-300/90">
          MVP · Demo Mode
        </p>
      </div>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { storageError, dismissStorageError, toasts, dismissToast, state } = useStudio();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen bg-[#080b0f] text-[#f3f5f8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-white/[0.08] lg:bg-[#0c1016] lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center border-b border-white/[0.08] px-5">
          <BrandMark />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Studio navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-10 items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-teal-500/12 text-teal-300 border border-teal-400/20"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className={cn("h-4 w-4 shrink-0", active ? "text-teal-400" : "text-slate-500")} />
                  <span>{item.label}</span>
                </span>
                {item.href === "/projects" && state.projects.length > 0 && (
                  <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                    {state.projects.length}
                  </span>
                )}
                {item.href === "/queue" && state.queue.length > 0 && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                    {state.queue.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-4">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
            <p className="text-[11px] font-semibold text-slate-200">Zero-Budget Local Build</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Templates run locally with browser storage. No API keys or paid services active.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0c1016]/95 px-4 backdrop-blur-md lg:hidden">
          <BrandMark />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        {/* Mobile Slide-Over Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button
              type="button"
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-white/10 bg-[#0d1219] shadow-2xl">
              <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4">
                <span className="font-display text-sm font-semibold text-white">Studio Menu</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-teal-500/12 text-teal-300 border border-teal-400/20"
                          : "border border-transparent text-slate-300 hover:bg-white/[0.06]"
                      )}
                    >
                      <Icon className={cn("h-4 w-4", active ? "text-teal-400" : "text-slate-500")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t border-white/[0.08] p-4 text-[11px] text-slate-400">
                All data persists locally in this browser. Publishing & AI generation run in local demo mode.
              </div>
            </div>
          </div>
        )}

        {/* Storage warning if any */}
        {storageError && (
          <div className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100 lg:mx-8">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={dismissStorageError}
              className="rounded p-1 text-amber-200 hover:bg-amber-500/20"
              aria-label="Dismiss storage notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#0c1016]/95 backdrop-blur-md lg:hidden"
        >
          <div className="grid grid-cols-5">
            {MOBILE_PRIMARY.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                    active ? "text-teal-300" : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  <Icon className={cn("h-5 w-5", active ? "text-teal-400" : "text-slate-500")} />
                  <span>{item.shortLabel}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Toast Stack */}
      <div
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-5"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs shadow-2xl backdrop-blur-md",
              toast.tone === "success" && "border-emerald-400/30 bg-[#0d1d1a]/95 text-emerald-100",
              toast.tone === "warning" && "border-amber-400/30 bg-[#1f180b]/95 text-amber-100",
              toast.tone === "error" && "border-rose-400/30 bg-[#200e14]/95 text-rose-100",
              toast.tone === "info" && "border-white/15 bg-[#121821]/95 text-slate-100"
            )}
          >
            <div className="flex items-start gap-2.5">
              {toast.tone === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
              {toast.tone === "warning" && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />}
              {toast.tone === "error" && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />}
              {toast.tone === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />}
              <div>
                <p className="font-semibold">{toast.title}</p>
                {toast.description && <p className="mt-0.5 opacity-80">{toast.description}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
