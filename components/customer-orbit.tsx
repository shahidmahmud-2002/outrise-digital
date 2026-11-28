"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play, UserRound } from "lucide-react";
import { PlatformIcon } from "@/components/platform-icons";
import styles from "./customer-orbit.module.css";

export function CustomerOrbit({ platforms }: { platforms: { slug: string; title: string }[] }) {
  const [paused, setPaused] = useState(false);
  const Control = paused ? Play : Pause;
  return <div className={styles.panel} id="customer-orbit">
    <div className={styles.field} role="img" aria-label={`${platforms.map(p => p.title).join(", ")} orbit Your Customer.`} data-paused={paused}>
      <div className={styles.hub} aria-hidden="true">
        <span className={styles.customerIcon}><UserRound size={32} strokeWidth={1.8} /></span>
        <strong>Your Customer</strong>
      </div>
      {platforms.map((platform, index) => <div
        key={platform.slug} className={styles.node} aria-hidden="true"
        style={{ "--start": `${75 + index * 100 / platforms.length}%` } as CSSProperties}
      >
        <span className={styles.tile}><PlatformIcon slug={platform.slug} size={31} /></span>
        <span>{platform.title}</span>
      </div>)}
    </div>
    <button className={styles.control} type="button" onClick={() => setPaused(!paused)}
      aria-label={paused ? "Resume orbit animation" : "Pause orbit animation"} title={paused ? "Resume animation" : "Pause animation"}>
      <Control size={16} aria-hidden="true" />
    </button>
  </div>;
}
