import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Branded preview card for links shared on WhatsApp, LinkedIn, X and Slack.
export const alt = "RGS, Resa Gulf Scaffolding: scaffolding and access across Saudi Arabia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ar" }];
}

export default async function Image() {
  const svg = await readFile(join(process.cwd(), "public/brand/rgs-logo-dark.svg"), "utf8");
  const logo = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#000",
          backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          color: "#ECE8DF",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={420} height={150} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>Scaffolding and access across Saudi Arabia</div>
          <div style={{ marginTop: 28, display: "flex", alignItems: "center", fontSize: 28, color: "#9AA0A6" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#FFB81C", marginRight: 16 }} />
            Resa Gulf Scaffolding Co. Ltd. · Al Khobar · Part of Tamimi Holdings
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#FFB81C", display: "flex" }} />
      </div>
    ),
    size,
  );
}
