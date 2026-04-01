"use client";

import { useState } from "react";

type Result = {
  clauseType: string;
  summary: string;
  standardLanguage: string;
  legalNotes: string;
  nigerianContext: string;
};

const QUICK_SEARCHES = [
  "Force majeure clause",
  "Indemnification clause",
  "Non-disclosure agreement",
  "Arbitration clause",
  "Limitation of liability",
  "Governing law clause",
  "Termination for convenience",
  "Intellectual property ownership",
];

export default function ClauseLookupPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const search = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;
    if (!apiKey) { setShowKeyInput(true); return; }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-opus-4-5",
          max_tokens: 1024,
          system: `You are a Nigerian legal research assistant. When given a contract clause type or legal query, respond with ONLY a JSON object (no markdown, no backticks) with these exact keys:
- clauseType: string (formal name of the clause)
- summary: string (1-2 sentence plain English explanation)
- standardLanguage: string (typical standard contract language for this clause, 3-6 sentences)
- legalNotes: string (important legal considerations, enforceability notes, 2-3 sentences)
- nigerianContext: string (how this clause applies under Nigerian law, CAMA, or local practice, 2-3 sentences)`,
          messages: [{ role: "user", content: q }],
        }),
      });

      const data = await response.json();
      const text = data.content?.[0]?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed: Result = JSON.parse(clean);
      setResult(parsed);
      setHistory((prev) => [q, ...prev.filter((h) => h !== q)].slice(0, 8));
      if (!searchQuery) setQuery("");
    } catch (err) {
      alert("Search failed. Check your API key or try again.");
    }
    setLoading(false);
  };

  return (
    <div className="p-10 max-w-4xl">
      <div className="mb-8">
        <p className="label text-slate-light mb-2">Legal Research</p>
        <h1 className="section-title mb-2">Clause Lookup</h1>
        <p className="text-slate-light text-sm font-body">
          Search contract clauses, get standard language and Nigerian legal context.
        </p>
      </div>

      {/* API Key Banner */}
      {(showKeyInput || !apiKey) && (
        <div className="tool-card p-5 mb-6 border-l-2 border-l-gold">
          <p className="text-sm font-medium text-ink mb-1">Anthropic API Key Required</p>
          <p className="text-xs text-slate-light mb-3">This tool uses Claude AI. Your key is never stored.</p>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="sk-ant-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="flex-1 border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid"
            />
            <button
              onClick={() => { if (apiKey) setShowKeyInput(false); }}
              className="btn-primary"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="tool-card p-6 mb-6">
        <p className="label text-slate-light mb-3">Search Clause or Legal Term</p>
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="e.g. Force majeure, non-compete, arbitration..."
            className="flex-1 border border-parchment-dark rounded-sm px-4 py-2.5 text-sm bg-white focus:outline-none focus:border-slate-mid font-body"
          />
          <button onClick={() => search()} disabled={loading || !query.trim()} className="btn-primary px-7">
            {loading ? "Searching…" : "Search"}
          </button>
        </div>

        {/* Quick searches */}
        <div className="mt-4">
          <p className="label text-slate-light mb-2">Quick Searches</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_SEARCHES.map((q) => (
              <button
                key={q}
                onClick={() => search(q)}
                disabled={loading}
                className="text-xs font-body px-3 py-1.5 border border-parchment-dark rounded-sm bg-parchment/30 hover:bg-parchment hover:border-slate-light text-slate-mid transition-colors duration-150"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="tool-card p-8 flex items-center gap-4">
          <div className="w-5 h-5 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-mid text-sm font-body">Researching clause…</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4">
          <div className="tool-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-medium text-ink">{result.clauseType}</h2>
              <span className="label text-gold">Clause Reference</span>
            </div>
            <p className="text-slate-mid text-sm leading-relaxed font-body">{result.summary}</p>
          </div>

          <div className="tool-card p-6">
            <p className="label text-slate-light mb-3">Standard Contract Language</p>
            <div className="bg-parchment/40 border border-parchment-dark rounded-sm p-4">
              <p className="text-sm leading-relaxed font-body text-ink italic">"{result.standardLanguage}"</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="tool-card p-5">
              <p className="label text-slate-light mb-3">Legal Considerations</p>
              <p className="text-sm text-slate-mid leading-relaxed font-body">{result.legalNotes}</p>
            </div>
            <div className="tool-card p-5 border-l-2 border-l-gold">
              <p className="label text-gold mb-3">Nigerian Context</p>
              <p className="text-sm text-slate-mid leading-relaxed font-body">{result.nigerianContext}</p>
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="mt-8">
          <p className="label text-slate-light mb-3">Recent Searches</p>
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <button
                key={h}
                onClick={() => search(h)}
                className="text-xs font-mono px-3 py-1.5 bg-slate text-white/60 rounded-sm hover:text-white transition-colors"
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
