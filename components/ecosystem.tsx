"use client";

import { Activity, ArrowUpRight, Crosshair, Layers3, Radar, Workflow } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { PlatformIcon } from "@/components/platform-icons";

const channels = [
  { slug: "meta-ads", title: "Meta Ads", role: "Reach new customers", signal: "Customer acquisition", icon: Crosshair },
  { slug: "google-ads", title: "Google Ads", role: "Capture demand", signal: "Conversion tracking", icon: Radar },
  { slug: "tiktok-ads", title: "TikTok Ads", role: "Create demand", signal: "Creative testing", icon: Layers3 },
];

export function GrowthChart({ theme = "red" }: { theme?: "red" | "blue" | "ink" | "card" }) {
  const id = useId();
  const color = { red: "#e51e26", blue: "#3867ee", ink: "#181818", card: "var(--card-accent, #e51e26)" }[theme];
  return <svg className="growth-chart" viewBox="0 0 330 113" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity=".015" /></linearGradient></defs>
    <path d="M0 24H330M0 48H330M0 72H330M0 96H330M55 0V112M110 0V112M165 0V112M220 0V112M275 0V112" fill="none" stroke="currentColor" strokeOpacity=".095" strokeDasharray="3 4" />
    <path d="M0 102C27 102 38 81 58 82S89 91 104 74S137 42 156 54S184 68 204 47S235 22 252 29S281 41 301 20L326 6V113H0Z" fill={`url(#${id})`} />
    <path pathLength="1" className="chart-line" d="M0 102C27 102 38 81 58 82S89 91 104 74S137 42 156 54S184 68 204 47S235 22 252 29S281 41 301 20L326 6" stroke={color} strokeWidth="3" strokeLinecap="round" fill="none" />
    <circle cx="326" cy="6" r="4" fill={color} />
  </svg>;
}

export function Ecosystem({ published }: { published: string[] }) {
  const [selected, setSelected] = useState("");
  const available = channels.filter(channel => published.includes(channel.slug));
  const channel = available.find(item => item.slug === selected) ?? available[0];
  const activeIndex = available.indexOf(channel);
  const nextSlug = available.length > 1 ? available[(activeIndex + 1) % available.length].slug : undefined;

  useEffect(() => {
    if (!nextSlug) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!motion.matches && !document.hidden) {
        timer = window.setTimeout(() => setSelected(nextSlug), 3000);
      }
    };
    schedule();
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [nextSlug]);

  if (!channel) return null;
  const Signal = channel.icon;

  return <div className="ecosystem" role="group" aria-label="Interactive growth ecosystem">
    <div className="ecosystem-top">
      <div className="engine-title"><span><Workflow size={18} aria-hidden="true" /></span><strong>Growth ecosystem</strong></div>
      <span className="signal-dots" aria-hidden="true">{available.map(item => <i key={item.slug} className={item === channel ? "active" : undefined} />)}</span>
    </div>
    <div className="engine-flow">
      <div className="engine-platforms" role="group" aria-label="Advertising platforms">
        {available.map(item => <button key={item.slug} type="button" className="engine-platform" aria-pressed={channel.slug === item.slug} onClick={() => setSelected(item.slug)}>
          <PlatformIcon slug={item.slug} size={21} /><span>{item.title}</span>
        </button>)}
      </div>
      <svg className="signal-paths" viewBox="0 0 100 172" preserveAspectRatio="none" aria-hidden="true">
        {available.map((item, index) => ({ item, y: 86 + (index - (available.length - 1) / 2) * 62 }))
          .sort((a, b) => Number(a.item.slug === channel.slug) - Number(b.item.slug === channel.slug))
          .map(({ item, y }) => <path key={item.slug} d={y === 86 ? "M0 86H100" : `M0 ${y}H22C42 ${y} 42 86 64 86H100`} className={item.slug === channel.slug ? "active-path" : ""} />)}
      </svg>
      <div className="engine-funnel">
        <div className="funnel-glyph" aria-hidden="true"><span /><span /><span /></div>
        <div><strong>Marketing funnel</strong><span>{channel.role}</span></div>
      </div>
    </div>
    <div className="engine-chart">
      <div className="engine-chart-head"><div><Activity size={17} aria-hidden="true" /><strong>Growth strategy</strong></div><ArrowUpRight aria-hidden="true" size={18} /></div>
      <GrowthChart />
      <div className="engine-chart-foot"><Signal size={14} aria-hidden="true" />{channel.signal}<span>Illustrative model</span></div>
    </div>
  </div>;
}
