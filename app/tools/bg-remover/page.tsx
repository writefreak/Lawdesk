"use client";

import { useState, useRef, useCallback } from "react";

export default function BgRemoverPage() {
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [tolerance, setTolerance] = useState(30);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginal(e.target?.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) loadFile(file);
  }, []);

  // Local canvas-based flood fill BG removal (no API needed)
  const removeBackgroundLocal = async () => {
    if (!original) return;
    setProcessing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const h = canvas.height;

      // Sample corners to determine bg color
      const corners = [
        [0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1],
      ];
      let rSum = 0, gSum = 0, bSum = 0;
      corners.forEach(([x, y]) => {
        const i = (y * w + x) * 4;
        rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2];
      });
      const bgR = rSum / 4, bgG = gSum / 4, bgB = bSum / 4;

      // BFS flood fill from corners
      const visited = new Uint8Array(w * h);
      const queue: number[] = [];

      corners.forEach(([x, y]) => {
        const idx = y * w + x;
        if (!visited[idx]) { visited[idx] = 1; queue.push(idx); }
      });

      while (queue.length > 0) {
        const idx = queue.pop()!;
        const x = idx % w;
        const y = Math.floor(idx / w);
        const pi = idx * 4;

        const dr = data[pi] - bgR;
        const dg = data[pi + 1] - bgG;
        const db = data[pi + 2] - bgB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);

        if (dist > tolerance) continue;

        data[pi + 3] = 0; // transparent

        const neighbors = [
          x > 0 ? idx - 1 : -1,
          x < w - 1 ? idx + 1 : -1,
          y > 0 ? idx - w : -1,
          y < h - 1 ? idx + w : -1,
        ];
        for (const n of neighbors) {
          if (n >= 0 && !visited[n]) { visited[n] = 1; queue.push(n); }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setResult(canvas.toDataURL("image/png"));
      setProcessing(false);
    };
    img.src = original;
  };

  // remove.bg API approach
  const removeBackgroundAPI = async () => {
    if (!original || !apiKey) return;
    setProcessing(true);
    try {
      const blob = await fetch(original).then((r) => r.blob());
      const formData = new FormData();
      formData.append("image_file", blob, "image.png");
      formData.append("size", "auto");

      const res = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: { "X-Api-Key": apiKey },
        body: formData,
      });

      if (!res.ok) throw new Error("remove.bg API error");
      const resultBlob = await res.blob();
      setResult(URL.createObjectURL(resultBlob));
    } catch (err) {
      alert("API error. Check your API key or use the local method.");
    }
    setProcessing(false);
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result;
    a.download = "image-no-bg.png";
    a.click();
  };

  return (
    <div className="p-10 max-w-5xl">
      <div className="mb-8">
        <p className="label text-slate-light mb-2">Image Processing</p>
        <h1 className="section-title mb-2">Background Remover</h1>
        <p className="text-slate-light text-sm font-body">
          Remove backgrounds from passport photos, profile images, and ID photos.
        </p>
      </div>

      {/* Method selector */}
      <div className="tool-card p-6 mb-6">
        <p className="label text-slate-light mb-4">Removal Method</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-parchment-dark rounded-sm p-4 bg-parchment/20">
            <p className="font-body font-medium text-ink text-sm mb-1">Local (Fast, Private)</p>
            <p className="text-xs text-slate-light">Canvas flood-fill. Works offline. Best for solid backgrounds.</p>
            <div className="mt-3">
              <label className="label text-slate-light block mb-1.5">Tolerance: {tolerance}</label>
              <input
                type="range" min="5" max="100" value={tolerance}
                onChange={(e) => setTolerance(Number(e.target.value))}
                className="w-full accent-gold"
              />
            </div>
          </div>
          <div className="border border-parchment-dark rounded-sm p-4 bg-parchment/20">
            <p className="font-body font-medium text-ink text-sm mb-1">remove.bg API (Precise)</p>
            <p className="text-xs text-slate-light mb-3">AI-powered. Get a free key at remove.bg</p>
            <input
              type="password"
              placeholder="Your API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full border border-parchment-dark rounded-sm px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-slate-mid"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Upload */}
        <div>
          <p className="label text-slate-light mb-3">Original Image</p>
          <div
            className={`upload-zone ${dragging ? "active" : ""} min-h-64 flex flex-col items-center justify-center`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            {original ? (
              <img src={original} alt="Original" className="max-h-64 object-contain rounded" />
            ) : (
              <>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-slate-light mb-3">
                  <path d="M16 4v16M8 12l8-8 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4 24h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M8 28h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <p className="text-slate-light text-sm font-body">Drop image here or click to browse</p>
                <p className="text-slate-light/60 text-xs mt-1">PNG, JPG, WEBP</p>
              </>
            )}
          </div>
          <input
            ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])}
          />
          {original && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={removeBackgroundLocal}
                disabled={processing}
                className="btn-primary flex-1"
              >
                {processing ? "Processing…" : "Remove (Local)"}
              </button>
              <button
                onClick={removeBackgroundAPI}
                disabled={processing || !apiKey}
                className="btn-ghost flex-1"
              >
                Use API
              </button>
            </div>
          )}
        </div>

        {/* Result */}
        <div>
          <p className="label text-slate-light mb-3">Result</p>
          <div
            className="min-h-64 border border-parchment-dark rounded-sm flex items-center justify-center"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='10' height='10' fill='%23e2ddd4'/%3E%3Crect x='10' y='10' width='10' height='10' fill='%23e2ddd4'/%3E%3C/svg%3E\")" }}
          >
            {result ? (
              <img src={result} alt="Result" className="max-h-64 object-contain" />
            ) : (
              <p className="text-slate-light/60 text-sm font-body">Result will appear here</p>
            )}
          </div>
          {result && (
            <button onClick={download} className="btn-primary w-full mt-3">
              Download PNG
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
