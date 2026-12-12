import type { Metadata } from "next";
import Link from "next/link";
import { Bitcat3DStudio } from "@/components/bitcat-3d-studio";

export const metadata: Metadata = { title: "Meet 3D BitCat", description: "A tall black cat, now with another dimension. Turn, bounce, spin and download the BitCat 3D model." };

export default function BitcatStudioPage() {
  return (
    <main className="bitcat-studio-page">
      <div className="bitcat-studio-top"><Link href="/">← Back to BitCat</Link><span>THE LITTLE BITCAT STUDIO</span></div>
      <p className="eyebrow">A NEW DIMENSION</p>
      <h1>Same strange cat.<br /><em>More angles.</em></h1>
      <p className="bitcat-studio-intro">The big eyes. The black fur. The gold Bitcoin. Meet the first 3D version of BitCat—built to move, spin, and get into more trouble.</p>
      <Bitcat3DStudio />
      <p className="bitcat-studio-note">Version 1 · a stylized interpretation of the mascot. The GLB download includes textures and separate eyes, ears, paws, tail and coin, plus spin, hop and blink animations. Free to explore; no wallet needed.</p>
    </main>
  );
}
