import Link from "next/link";

const tools = [
  {
    href: "/tools/bg-remover",
    title: "Background Remover",
    desc: "Strip backgrounds from photos — passport shots, profile images, ID documents.",
    tag: "Image Processing",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="9" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M6 11a5 5 0 0 1 10 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="11" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    ),
  },
  {
    href: "/tools/pdf-editor",
    title: "PDF Editor",
    desc: "Overlay your official seal and signature onto any PDF document.",
    tag: "Document Tools",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M5 3h9l5 5v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M7 11h8M7 14.5h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/tools/clause-lookup",
    title: "Clause Lookup",
    desc: "AI-powered contract clause search — find precedent, definitions, and standard language.",
    tag: "Legal Research",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M15.5 15.5l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M7 10h6M10 7v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/tools/file-converter",
    title: "File Converter",
    desc: "Convert Word documents to PDF — clean, fast, no cloud upload required.",
    tag: "Conversion",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M4 6h8M4 11h14M4 16h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M16 3l4 3-4 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export default function DashboardPage() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="p-10 max-w-4xl">
      {/* Header */}
      <div className="mb-12">
        <p className="label text-slate-light mb-3">{dateStr} · {timeStr}</p>
        <h1 className="font-display text-5xl font-light text-ink leading-tight mb-3">
          Good day, Counsel.
        </h1>
        <p className="text-slate-light font-body text-base max-w-lg">
          Your private workbench. Everything here stays on your machine — no data leaves this browser.
        </p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-10">
        <div className="h-px flex-1 bg-parchment-dark" />
        <span className="label text-slate-light">Available Tools</span>
        <div className="h-px flex-1 bg-parchment-dark" />
      </div>

      {/* Tool Grid */}
      <div className="grid grid-cols-2 gap-5">
        {tools.map((tool) => (
          <Link key={tool.href} href={tool.href} className="tool-card block p-7 group">
            <div className="flex items-start justify-between mb-5">
              <div className="text-slate group-hover:text-gold transition-colors duration-200">
                {tool.icon}
              </div>
              <span className="label text-slate-light">{tool.tag}</span>
            </div>
            <h2 className="font-display text-xl font-medium text-ink mb-2">{tool.title}</h2>
            <p className="text-slate-light text-sm leading-relaxed font-body">{tool.desc}</p>
            <div className="mt-5 flex items-center gap-1.5 text-gold text-xs font-mono font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              Open tool
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6h7M6 2.5L9.5 6 6 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </Link>
        ))}
      </div>

      {/* Notice */}
      <div className="mt-10 border border-parchment-dark bg-parchment/40 rounded-sm px-6 py-4 flex gap-3">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gold mt-0.5 shrink-0">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
          <path d="M8 5v3.5M8 11v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        <p className="text-slate-mid text-xs font-body leading-relaxed">
          All processing is done locally in your browser. No files are uploaded to any external server. 
          The Clause Lookup tool uses AI and requires an internet connection.
        </p>
      </div>
    </div>
  );
}
