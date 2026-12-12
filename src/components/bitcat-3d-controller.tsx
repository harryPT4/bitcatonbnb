"use client";

import { useEffect } from "react";

/** Load the 3D renderer only when someone actually unlocks the Easter egg. */
export function Bitcat3DController() {
  useEffect(() => {
    let generation = 0;
    let current: ReturnType<typeof import("@/features/bitcat3d/scene").createRaveScene> | null = null;
    function end() { generation++; current?.dispose(); current = null; }
    function update() {
      const host = document.querySelector<HTMLElement>(".cat-rave-layer");
      if (!host || !current) return;
      current.setPhase(host.dataset.phase || "summon", Number(document.documentElement.style.getPropertyValue("--rave-hue")) || 275, host.querySelectorAll(".cat-rave-dancer").length);
    }
    function start() {
      end();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const token = generation, host = document.querySelector<HTMLElement>(".cat-rave-layer");
      if (!host) return;
      void import("@/features/bitcat3d/scene").then(({ createRaveScene }) => {
        if (generation !== token || !host.isConnected) return;
        try { current = createRaveScene(host); update(); } catch { host.classList.remove("rave-3d-ready"); }
      }).catch(() => { /* The artwork version remains available when WebGL or the chunk is unavailable. */ });
    }
    window.addEventListener("bitcat:rave-start", start);
    window.addEventListener("bitcat:rave-phase", update);
    window.addEventListener("bitcat:rave-end", end);
    if (document.querySelector(".cat-rave-layer")) start();
    return () => {
      window.removeEventListener("bitcat:rave-start", start);
      window.removeEventListener("bitcat:rave-phase", update);
      window.removeEventListener("bitcat:rave-end", end); end();
    };
  }, []);
  return null;
}
