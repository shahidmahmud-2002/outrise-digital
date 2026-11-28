"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChartNoAxesCombined, CircleCheck, Crosshair, FlaskConical, Gauge, Layers3, Plus, Search, Workflow } from "lucide-react";
import { useState } from "react";
import { process as steps } from "@/lib/content";

const pains = [
  { title: "Rising acquisition costs", text: "We examine who buys, where the funnel loses them, and what a customer can cost before we suggest spending more.", focus: "Customer economics" },
  { title: "Unprofitable campaigns", text: "We compare margin and actual order outcomes with ad reporting, then move budget toward campaigns with healthier economics.", focus: "Contribution margin" },
  { title: "Inconsistent sales", text: "We map the acquisition journey, give each channel a role, and establish a regular cadence for reviewing what drives orders.", focus: "Acquisition strategy" },
  { title: "Creative fatigue", text: "We test distinct buying angles and plan fresh ads around what customers respond to at each stage.", focus: "Creative testing" },
  { title: "Poor website conversion", text: "We look for avoidable friction in product pages, checkout, and the path from the ad to the offer.", focus: "Purchase journey" },
  { title: "Weak conversion tracking", text: "We validate which events fire, when they fire, and whether reporting tools count them more than once.", focus: "Event validation" },
  { title: "Difficulty scaling", text: "We check whether acquisition stays viable as spend grows and whether the business can fulfill the additional demand.", focus: "Scale readiness" },
  { title: "Unclear marketing strategy", text: "We give your team a prioritized roadmap with a reason, owner, and measurement plan for each initiative.", focus: "Growth roadmap" },
];

export function PainPoints() {
  const [active, setActive] = useState(0);
  const pain = pains[active];
  return <div className="pain-layout">
    <div className="pain-controls" role="group" aria-label="Common growth challenges">
      {pains.map((item, index) => <button key={item.title} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
        <span>{item.title}</span><Plus size={16} aria-hidden="true" />
      </button>)}
    </div>
    <div className="pain-response" aria-live="polite">
      <div className="solution-mark"><Crosshair size={25} aria-hidden="true" /></div><div><p className="functional-label">What we look at</p><h3>{pain.focus}</h3><p>{pain.text}</p></div>
    </div>
  </div>;
}

const processIcons = [Search, Workflow, FlaskConical, Gauge, ChartNoAxesCombined];
export function GrowthProcess() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  const Icon = processIcons[active];

  return <MotionConfig reducedMotion="user">
    <div className="process-desktop">
      <div className="process-select" role="group" aria-label="Growth framework steps">
        {steps.map((item, index) => <button key={item.title} type="button" aria-pressed={active === index} onClick={() => setActive(index)}><span>0{index + 1}</span>{item.short}</button>)}
      </div>
      <div className="process-progress" aria-hidden="true"><span style={{ width: `${(active + 1) * 20}%` }} /></div>
      <div aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className="process-detail" key={step.title} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}>
            <div><span className="functional-label">Step 0{active + 1}</span><h3>{step.title}</h3><p>{step.text}</p><div className="deliverable"><CircleCheck size={18} aria-hidden="true" /><div><strong>What you get</strong><span>{step.deliverable}</span></div></div></div>
            <div className="process-visual"><div className="process-node"><Icon size={32} aria-hidden="true" /></div><div className="process-signal-list">{step.signals.map(signal => <span key={signal}><Layers3 size={14} aria-hidden="true" />{signal}</span>)}</div></div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    <div className="process-mobile">
      {steps.map((item, index) => <details key={item.title} className="faq" name="mobile-process" open={index === 0 ? true : undefined}>
        <summary><span><span className="process-index">0{index + 1}</span>{item.title}</span><span className="faq-plus" aria-hidden="true" /></summary>
        <div className="faq-body"><p>{item.text}</p><p><strong>What you get</strong> &nbsp;{item.deliverable}</p></div>
      </details>)}
    </div>
  </MotionConfig>;
}
