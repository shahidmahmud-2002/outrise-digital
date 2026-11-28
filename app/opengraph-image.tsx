import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/site";

export const alt = "Outrise Digital — performance marketing and growth agency";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getSettings();
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#fff5f5", padding: 70, color: "#111", position: "relative" }}>
      <div style={{ display: "flex", color: "#a30f15", fontSize: 30, fontWeight: 700 }}>{settings.business_name}</div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 87, fontWeight: 700, lineHeight: 1.05, letterSpacing: -6 }}>
        <span>{settings.hero_first_line}</span><div style={{ display: "flex", gap: 19 }}><span>{settings.hero_second_line}</span><span style={{ color: "#e51e26" }}>{settings.hero_highlight}</span></div>
      </div>
      <span style={{ display: "flex", color: "#555", fontSize: 28 }}>{settings.hero_eyebrow}</span>
      <div style={{ display: "flex", position: "absolute", right: -170, top: -260, width: 500, height: 500, border: "2px solid #f1c2c2", borderRadius: 250 }} />
    </div>, size,
  );
}
