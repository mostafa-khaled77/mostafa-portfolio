import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Mostafa Khaled, Full-Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static share card (Open Graph / Twitter), generated once at build time.
export default async function Image() {
  const photo = await readFile(join(process.cwd(), "src/assets/og-photo.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 90px",
          background: "radial-gradient(circle at 12% 8%, rgba(139,92,246,.55), transparent 45%), radial-gradient(circle at 92% 85%, rgba(34,211,238,.35), transparent 42%), #060610",
          color: "#eef0ff", fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 26, color: "#9aa0c3" }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: "#4ade80", marginRight: 12 }} />
            Open to full-stack roles
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 104, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>
            <span>Mostafa</span>
            <span style={{ backgroundImage: "linear-gradient(100deg, #22d3ee, #8b5cf6 55%, #f472b6)", backgroundClip: "text", color: "transparent" }}>Khaled</span>
          </div>
          <div style={{ marginTop: 30, fontSize: 40, fontWeight: 600, color: "#b4b9de" }}>Full-Stack Developer</div>
          <div style={{ marginTop: 18, fontSize: 26, color: "#8c92bb" }}>Node.js · MongoDB · React · Next.js</div>
        </div>
        <div style={{ display: "flex", padding: 10, borderRadius: 999, background: "linear-gradient(135deg, #8b5cf6, #22d3ee, #f472b6)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={380} height={380} style={{ borderRadius: 999, objectFit: "cover" }} alt="" />
        </div>
      </div>
    ),
    size,
  );
}
