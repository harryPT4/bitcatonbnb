"use client";

import { useEffect, useRef, useState } from "react";

export function Bitcat3DStudio() {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof import("@/features/bitcat3d/scene").createStudioScene> | null>(null);
  const [ready, setReady] = useState(false), [unavailable, setUnavailable] = useState(false);
  const [motion, setMotion] = useState("idle"), [exporting, setExporting] = useState(false), [message, setMessage] = useState("");
  useEffect(() => {
    let alive = true;
    void import("@/features/bitcat3d/scene").then(({ createStudioScene }) => {
      if (!alive || !host.current) return;
      try { controller.current = createStudioScene(host.current); setReady(true); }
      catch { setUnavailable(true); }
    }).catch(() => { if (alive) setUnavailable(true); });
    return () => { alive = false; controller.current?.dispose(); controller.current = null; };
  }, []);
  async function download() {
    if (!controller.current || exporting) return;
    setExporting(true); setMessage("");
    try {
      const data = await controller.current.exportGlb();
      const url = URL.createObjectURL(new Blob([data], { type: "model/gltf-binary" }));
      const link = document.createElement("a"); link.href = url; link.download = "bitcat-v1.glb";
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000); setMessage("BitCat v1 downloaded, with spin, hop and blink animations.");
    } catch { setMessage("Could not export the model. Please try again."); }
    finally { setExporting(false); }
  }
  return (
    <div className="bitcat-studio">
      <div className="bitcat-studio-stage" ref={host} role="img" aria-label="Interactive 3D BitCat with a gold Bitcoin. Drag to turn; scroll or pinch to zoom.">
        {!ready && !unavailable && <span className="bitcat-studio-loading">Waking the cat…</span>}
        {unavailable && <div className="bitcat-studio-loading"><p>Your browser could not open the 3D preview.</p><p>The original BitCat artwork remains available on the home page.</p></div>}
        <span className="bitcat-studio-tag">BITCAT / MODEL 01</span>
      </div>
      <div className="bitcat-studio-toolbar" aria-label="BitCat animation controls">
        <div className="bitcat-studio-motions">
          {[["idle","Look around"],["spin","Spin"],["hop","Bounce"],["glow","Glow"]].map(([value,label]) => (
            <button key={value} type="button" disabled={!ready} aria-pressed={motion === value} onClick={() => { setMotion(value); controller.current?.setMotion(value); }}>{label}</button>
          ))}
        </div>
        <button className="bitcat-studio-download" type="button" disabled={!ready || exporting} onClick={() => void download()}>{exporting ? "Packing the cat…" : "Download 3D cat ↓"}</button>
      </div>
      <p className="bitcat-studio-help">Drag to look around · scroll or pinch to zoom</p>
      <p className="bitcat-studio-message" role="status">{message}</p>
    </div>
  );
}
