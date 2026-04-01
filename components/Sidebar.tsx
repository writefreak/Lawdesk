"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const tools = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1" y="1" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="9" y="1" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="1" y="9" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.2"/>
        <rect x="9" y="9" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.2"/>
      </svg>
    ),
  },
  {
    href: "/tools/bg-remover",
    label: "BG Remover",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M4 8a4 4 0 0 1 8 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
      </svg>
    ),
  },
  {
    href: "/tools/pdf-editor",
    label: "PDF Editor",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M10 2v3h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5 8h6M5 10.5h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/tools/clause-lookup",
    label: "Clause Lookup",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M5 7h4M7 5v4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/tools/file-converter",
    label: "File Converter",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 4h6M3 8h10M3 12h8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <path d="M11 2l3 2-3 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate flex flex-col z-20">
      {/* Header */}
      <div className="px-6 py-7 border-b border-white/10">
        <div className="flex items-center gap-2.5 mb-0.5">
          <div className="w-7 h-7 bg-gold rounded-sm flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L2 4v3c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V4L7 1z" stroke="white" strokeWidth="1.2" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-display text-xl text-white font-light tracking-wide">LexDesk</span>
        </div>
        <p className="text-white/30 text-xs font-mono ml-9">Counsel's Toolkit</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-0.5">
        <p className="label text-white/30 px-3 mb-3">Tools</p>
        {tools.map((tool) => {
          const active = pathname === tool.href;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-body font-medium transition-all duration-150",
                active
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              )}
            >
              <span className={clsx(active ? "text-gold" : "")}>{tool.icon}</span>
              {tool.label}
              {active && (
                <span className="ml-auto w-1 h-4 bg-gold rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-white/10">
        <p className="text-white/20 text-xs font-mono">Private · Secure · Local</p>
      </div>
    </aside>
  );
}
