"use client";

import { useState, useRef, useCallback } from "react";

type ConvertedFile = {
  name: string;
  dataUrl: string;
  size: string;
};

export default function FileConverterPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [converted, setConverted] = useState<ConvertedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<Record<string, "pending" | "done" | "error">>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming).filter(
      (f) => f.name.endsWith(".docx") || f.name.endsWith(".doc") || f.name.endsWith(".txt")
    );
    setFiles((prev) => [...prev, ...arr]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, []);

  const removeFile = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const convertAll = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setConverted([]);

    const results: ConvertedFile[] = [];

    for (const file of files) {
      setProgress((p) => ({ ...p, [file.name]: "pending" }));
      try {
        let html = "";

        if (file.name.endsWith(".docx") || file.name.endsWith(".doc")) {
          const mammoth = (await import("mammoth")).default;
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          html = result.value;
        } else if (file.name.endsWith(".txt")) {
          const text = await file.text();
          html = text.split("\n").map((line) => `<p>${line}</p>`).join("");
        }

        // Build a printable HTML page and open print dialog 
        // We use a blob URL + hidden iframe approach for clean PDF
        const pdfHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital@0;1&family=DM+Sans&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Crimson Text', Georgia, serif;
      font-size: 12pt;
      line-height: 1.7;
      color: #0f0f0f;
      padding: 2.5cm 3cm;
      max-width: 21cm;
      margin: 0 auto;
    }
    h1, h2, h3 { font-family: 'Crimson Text', serif; margin: 1em 0 0.5em; }
    p { margin-bottom: 0.8em; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; }
    td, th { border: 1px solid #ccc; padding: 6px 10px; }
    @media print {
      body { padding: 0; }
      @page { margin: 2.5cm 3cm; }
    }
  </style>
  <title>${file.name.replace(/\.(docx?|txt)$/, "")}</title>
</head>
<body>${html}</body>
</html>`;

        const blob = new Blob([pdfHtml], { type: "text/html" });
        const url = URL.createObjectURL(blob);

        results.push({
          name: file.name.replace(/\.(docx?|txt)$/, ".pdf"),
          dataUrl: url,
          size: `${(file.size / 1024).toFixed(1)} KB`,
        });

        setProgress((p) => ({ ...p, [file.name]: "done" }));
      } catch (err) {
        setProgress((p) => ({ ...p, [file.name]: "error" }));
      }
    }

    setConverted(results);
    setProcessing(false);
  };

  const printFile = (file: ConvertedFile) => {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = file.dataUrl;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => document.body.removeChild(iframe), 2000);
    };
  };

  const downloadHtml = (file: ConvertedFile) => {
    const a = document.createElement("a");
    a.href = file.dataUrl;
    a.download = file.name.replace(".pdf", ".html");
    a.click();
  };

  const formatSize = (f: File) => `${(f.size / 1024).toFixed(1)} KB`;

  return (
    <div className="p-10 max-w-4xl">
      <div className="mb-8">
        <p className="label text-slate-light mb-2">Conversion</p>
        <h1 className="section-title mb-2">File Converter</h1>
        <p className="text-slate-light text-sm font-body">
          Convert Word documents (.docx) and text files to PDF. Processed entirely in the browser.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        className={`upload-zone mb-6 flex flex-col items-center justify-center min-h-44 ${dragging ? "active" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
      >
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="text-slate-light mb-3">
          <path d="M18 6v16M10 14l8-8 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M6 28h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M10 32h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <p className="text-slate-light text-sm font-body">Drop files here or click to browse</p>
        <p className="text-slate-light/60 text-xs mt-1">.docx, .doc, .txt supported</p>
        <input
          ref={fileRef} type="file" className="hidden" multiple
          accept=".docx,.doc,.txt"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="tool-card p-5 mb-5">
          <p className="label text-slate-light mb-4">Queue ({files.length} file{files.length !== 1 ? "s" : ""})</p>
          <div className="space-y-2 mb-5">
            {files.map((f, i) => {
              const status = progress[f.name];
              return (
                <div key={i} className="flex items-center justify-between py-2.5 border-b border-parchment/60 last:border-0">
                  <div className="flex items-center gap-3">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-slate-light shrink-0">
                      <path d="M4 2h8l5 5v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.2"/>
                      <path d="M12 2v5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-ink">{f.name}</p>
                      <p className="text-xs text-slate-light font-mono">{formatSize(f)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {status === "pending" && (
                      <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                    )}
                    {status === "done" && <span className="text-xs text-green-600 font-medium">✓ Done</span>}
                    {status === "error" && <span className="text-xs text-red-500 font-medium">✗ Error</span>}
                    {!status && (
                      <button onClick={() => removeFile(i)} className="text-xs text-slate-light hover:text-red-500 transition-colors">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            onClick={convertAll}
            disabled={processing}
            className="btn-primary"
          >
            {processing ? "Converting…" : `Convert ${files.length} file${files.length !== 1 ? "s" : ""} to PDF`}
          </button>
        </div>
      )}

      {/* Results */}
      {converted.length > 0 && (
        <div className="tool-card p-5">
          <p className="label text-slate-light mb-4">Converted Files</p>
          <div className="space-y-2">
            {converted.map((cf, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-parchment/60 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-50 border border-red-100 rounded-sm flex items-center justify-center">
                    <span className="text-red-500 text-xs font-mono font-bold">PDF</span>
                  </div>
                  <p className="text-sm font-medium text-ink">{cf.name}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => printFile(cf)} className="btn-primary text-xs px-4 py-2">
                    Print / Save as PDF
                  </button>
                  <button onClick={() => downloadHtml(cf)} className="btn-ghost text-xs px-4 py-2">
                    Download HTML
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-light mt-4 font-body">
            Tip: Use "Print → Save as PDF" in the print dialog for a proper PDF file.
          </p>
        </div>
      )}

      {/* Info */}
      <div className="mt-6 border border-parchment-dark bg-parchment/30 rounded-sm px-5 py-4">
        <p className="text-xs text-slate-light font-body leading-relaxed">
          <strong className="text-slate-mid">How it works:</strong> Documents are extracted to clean HTML in the browser, 
          then formatted for print. Use your browser's native "Print → Save as PDF" to get a PDF file. 
          No file ever leaves your device.
        </p>
      </div>
    </div>
  );
}
