"use client";

import { useState, useRef } from "react";
import { PDFDocument } from "pdf-lib";

type Stamp = {
  type: "seal" | "signature";
  dataUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
};

export default function PdfEditorPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const [processing, setProcessing] = useState(false);

  // Stamp config
  const [sealImage, setSealImage] = useState<string | null>(null);
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [activeStamp, setActiveStamp] = useState<"seal" | "signature">("signature");
  const [stampPage, setStampPage] = useState(1);
  const [stampX, setStampX] = useState(100);
  const [stampY, setStampY] = useState(100);
  const [stampW, setStampW] = useState(150);
  const [stampH, setStampH] = useState(80);

  const pdfRef = useRef<HTMLInputElement>(null);
  const sealRef = useRef<HTMLInputElement>(null);
  const sigRef = useRef<HTMLInputElement>(null);

  const loadPdf = async (file: File) => {
    setPdfFile(file);
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    setPdfPageCount(doc.getPageCount());
  };

  const loadImage = (file: File, type: "seal" | "signature") => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      if (type === "seal") setSealImage(url);
      else setSignatureImage(url);
    };
    reader.readAsDataURL(file);
  };

  const addStamp = () => {
    const img = activeStamp === "seal" ? sealImage : signatureImage;
    if (!img) { alert(`Please upload a ${activeStamp} image first.`); return; }
    setStamps((prev) => [
      ...prev,
      { type: activeStamp, dataUrl: img, x: stampX, y: stampY, width: stampW, height: stampH, page: stampPage },
    ]);
  };

  const removeStamp = (i: number) => setStamps((prev) => prev.filter((_, idx) => idx !== i));

  const applyAndDownload = async () => {
    if (!pdfFile || stamps.length === 0) return;
    setProcessing(true);
    try {
      const bytes = await pdfFile.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pages = doc.getPages();

      for (const stamp of stamps) {
        const page = pages[stamp.page - 1];
        if (!page) continue;
        const { height: pageH } = page.getSize();

        // Convert dataURL to bytes
        const res = await fetch(stamp.dataUrl);
        const imgBytes = await res.arrayBuffer();

        let embedded;
        if (stamp.dataUrl.includes("image/png")) {
          embedded = await doc.embedPng(imgBytes);
        } else {
          embedded = await doc.embedJpg(imgBytes);
        }

        // PDF coords: bottom-left origin, so flip Y
        const pdfY = pageH - stamp.y - stamp.height;

        page.drawImage(embedded, {
          x: stamp.x,
          y: pdfY,
          width: stamp.width,
          height: stamp.height,
        });
      }

      const output = await doc.save();
      const blob = new Blob([output], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stamped_${pdfFile.name}`;
      a.click();
    } catch (err) {
      alert("Failed to process PDF.");
      console.error(err);
    }
    setProcessing(false);
  };

  return (
    <div className="p-10 max-w-4xl">
      <div className="mb-8">
        <p className="label text-slate-light mb-2">Document Tools</p>
        <h1 className="section-title mb-2">PDF Editor</h1>
        <p className="text-slate-light text-sm font-body">
          Overlay your official seal and signature onto PDF documents — locally, no upload.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* PDF Upload */}
        <div className="tool-card p-6">
          <p className="label text-slate-light mb-4">Source Document</p>
          <div
            className="upload-zone flex flex-col items-center justify-center min-h-36 cursor-pointer"
            onClick={() => pdfRef.current?.click()}
          >
            {pdfFile ? (
              <div className="text-center">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-gold mx-auto mb-2">
                  <path d="M5 3h11l7 7v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.3"/>
                  <path d="M16 3v7h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                <p className="text-sm font-medium text-ink">{pdfFile.name}</p>
                <p className="text-xs text-slate-light mt-1">{pdfPageCount} page{pdfPageCount !== 1 ? "s" : ""}</p>
              </div>
            ) : (
              <>
                <p className="text-slate-light text-sm">Drop PDF or click to browse</p>
              </>
            )}
          </div>
          <input ref={pdfRef} type="file" accept=".pdf" className="hidden"
            onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} />
        </div>

        {/* Seal & Signature Upload */}
        <div className="tool-card p-6 space-y-4">
          <p className="label text-slate-light mb-4">Stamp Images</p>
          <div>
            <p className="text-xs font-medium text-ink mb-2">Official Seal (PNG recommended)</p>
            <div className="flex items-center gap-3">
              <div
                className="w-16 h-16 border border-parchment-dark rounded-sm flex items-center justify-center cursor-pointer hover:border-gold transition-colors"
                onClick={() => sealRef.current?.click()}
              >
                {sealImage
                  ? <img src={sealImage} className="w-full h-full object-contain p-1" alt="Seal" />
                  : <span className="text-slate-light text-xs">Upload</span>}
              </div>
              <div>
                {sealImage
                  ? <p className="text-xs text-green-600 font-medium">✓ Seal loaded</p>
                  : <p className="text-xs text-slate-light">No seal uploaded</p>}
                <button onClick={() => sealRef.current?.click()} className="text-xs text-gold mt-1 hover:underline">
                  {sealImage ? "Replace" : "Upload seal"}
                </button>
              </div>
            </div>
            <input ref={sealRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => e.target.files?.[0] && loadImage(e.target.files[0], "seal")} />
          </div>

          <div>
            <p className="text-xs font-medium text-ink mb-2">Signature (PNG recommended)</p>
            <div className="flex items-center gap-3">
              <div
                className="w-16 h-16 border border-parchment-dark rounded-sm flex items-center justify-center cursor-pointer hover:border-gold transition-colors"
                onClick={() => sigRef.current?.click()}
              >
                {signatureImage
                  ? <img src={signatureImage} className="w-full h-full object-contain p-1" alt="Signature" />
                  : <span className="text-slate-light text-xs">Upload</span>}
              </div>
              <div>
                {signatureImage
                  ? <p className="text-xs text-green-600 font-medium">✓ Signature loaded</p>
                  : <p className="text-xs text-slate-light">No signature uploaded</p>}
                <button onClick={() => sigRef.current?.click()} className="text-xs text-gold mt-1 hover:underline">
                  {signatureImage ? "Replace" : "Upload signature"}
                </button>
              </div>
            </div>
            <input ref={sigRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => e.target.files?.[0] && loadImage(e.target.files[0], "signature")} />
          </div>
        </div>
      </div>

      {/* Stamp Configurator */}
      {pdfFile && (
        <div className="tool-card p-6 mb-6">
          <p className="label text-slate-light mb-5">Configure Stamp Position</p>
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div>
              <label className="label text-slate-light block mb-1.5">Type</label>
              <select
                value={activeStamp}
                onChange={(e) => setActiveStamp(e.target.value as "seal" | "signature")}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm bg-white focus:outline-none focus:border-slate-mid"
              >
                <option value="signature">Signature</option>
                <option value="seal">Seal</option>
              </select>
            </div>
            <div>
              <label className="label text-slate-light block mb-1.5">Page</label>
              <input
                type="number" min={1} max={pdfPageCount || 1} value={stampPage}
                onChange={(e) => setStampPage(Number(e.target.value))}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid"
              />
            </div>
            <div>
              <label className="label text-slate-light block mb-1.5">X Position (pt)</label>
              <input type="number" value={stampX} onChange={(e) => setStampX(Number(e.target.value))}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid" />
            </div>
            <div>
              <label className="label text-slate-light block mb-1.5">Y Position (pt)</label>
              <input type="number" value={stampY} onChange={(e) => setStampY(Number(e.target.value))}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid" />
            </div>
            <div>
              <label className="label text-slate-light block mb-1.5">Width (pt)</label>
              <input type="number" value={stampW} onChange={(e) => setStampW(Number(e.target.value))}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid" />
            </div>
            <div>
              <label className="label text-slate-light block mb-1.5">Height (pt)</label>
              <input type="number" value={stampH} onChange={(e) => setStampH(Number(e.target.value))}
                className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid" />
            </div>
          </div>
          <p className="text-xs text-slate-light mb-4 font-mono">
            Note: PDF points ≈ pixels at 72 DPI. A4 page is 595 × 842 pt.
          </p>
          <button onClick={addStamp} className="btn-primary">Add Stamp to Queue</button>
        </div>
      )}

      {/* Stamp Queue */}
      {stamps.length > 0 && (
        <div className="tool-card p-6 mb-6">
          <p className="label text-slate-light mb-4">Stamp Queue ({stamps.length})</p>
          <div className="space-y-2">
            {stamps.map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-parchment/80 last:border-0">
                <div className="flex items-center gap-3">
                  <img src={s.dataUrl} className="w-10 h-8 object-contain border border-parchment-dark rounded" alt="" />
                  <div>
                    <p className="text-sm font-medium capitalize text-ink">{s.type}</p>
                    <p className="text-xs text-slate-light font-mono">
                      Page {s.page} · x:{s.x} y:{s.y} · {s.width}×{s.height}pt
                    </p>
                  </div>
                </div>
                <button onClick={() => removeStamp(i)} className="text-xs text-red-400 hover:text-red-600">Remove</button>
              </div>
            ))}
          </div>
          <button
            onClick={applyAndDownload}
            disabled={processing}
            className="btn-primary w-full mt-5"
          >
            {processing ? "Generating PDF…" : "Apply Stamps & Download PDF"}
          </button>
        </div>
      )}

      {!pdfFile && (
        <div className="border border-parchment-dark bg-parchment/30 rounded-sm px-6 py-4 text-sm text-slate-light font-body">
          Upload a PDF document above to begin.
        </div>
      )}
    </div>
  );
}
