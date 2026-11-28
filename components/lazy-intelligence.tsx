"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Intelligence = dynamic(() => import("./intelligence"), {
  ssr: false,
  loading: () => <p className="metric-loading" role="status">Loading metric explorer…</p>,
});

export function LazyIntelligence() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "350px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="metric-slot">{visible && <Intelligence />}</div>;
}
