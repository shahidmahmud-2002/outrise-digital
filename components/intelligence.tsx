"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Info } from "lucide-react";

const metrics = [
  { name: "ROAS", title: "Return on Ad Spend", formula: "Attributed revenue ÷ ad spend", note: "Compare revenue efficiency in similar campaigns, then check contribution margin before increasing the budget.", unit: "×", values: [1.8, 2.3, 2, 2.6, 2.8, 2.7, 3.1] },
  { name: "CPA", title: "Cost per Acquisition", formula: "Ad spend ÷ measured actions", note: "Define the action first. A campaign can have a low cost per lead and still acquire few paying customers.", unit: "$", values: [42, 40, 43, 35, 34, 38, 32] },
  { name: "CAC", title: "Customer Acquisition Cost", formula: "Acquisition costs ÷ new customers", note: "Compare the full cost of gaining a customer with their first-order contribution and expected repeat purchases.", unit: "$", values: [62, 56, 57, 50, 48, 45, 46] },
  { name: "MER", title: "Marketing Efficiency Ratio", formula: "Total revenue ÷ total marketing spend", note: "Use a consistent set of marketing costs over time to understand how overall spending relates to revenue.", unit: "×", values: [3.2, 3.6, 3.4, 3.9, 3.8, 4.1, 4.5] },
  { name: "CTR", title: "Click-Through Rate", formula: "Clicks ÷ impressions", note: "Use CTR to understand whether an ad earns attention. Check post-click outcomes before drawing a sales conclusion.", unit: "%", values: [1.2, 1.4, 1.3, 1.6, 1.7, 1.7, 2.0] },
  { name: "CVR", title: "Conversion Rate", formula: "Conversions ÷ eligible visits", note: "Troubleshoot the steps between the ad and purchase. Keep the denominator consistent when comparing changes.", unit: "%", values: [1.4, 1.6, 1.5, 1.9, 2.0, 1.9, 2.2] },
  { name: "AOV", title: "Average Order Value", formula: "Order revenue ÷ orders", note: "A larger order can support more acquisition spend when product costs, discounts, and fulfillment still leave enough margin.", unit: "$", values: [59, 64, 61, 70, 69, 72, 72] },
  { name: "CLV", title: "Customer Lifetime Value", formula: "Expected customer value over the relationship", note: "Use observed repeat purchase patterns and a defined time horizon to decide what you can afford to spend to acquire a customer.", unit: "$", values: [108, 116, 113, 127, 131, 134, 142] },
];

export default function Intelligence() {
  const [active, setActive] = useState(0);
  const metric = metrics[active];
  const series = metric.values.map((value, index) => ({ week: `W${index + 1}`, value }));
  const format = (value: number) => metric.unit === "$" ? `$${value}` : `${value}${metric.unit}`;

  return <div className="intelligence-panel">
    <div className="intelligence-header"><span className="functional-label">Metric explorer</span><span className="demo-label"><Info size={14} aria-hidden="true" />Illustrative Demo — Not Client Results</span></div>
    <div className="metric-controls" role="group" aria-label="Select a marketing metric">
      {metrics.map((item, index) => <button type="button" aria-pressed={active === index} key={item.name} onClick={() => setActive(index)} aria-label={item.title}>{item.name}</button>)}
    </div>
    <div className="intelligence-content">
      <div className="metric-description" aria-live="polite"><h3>{metric.title}</h3><p className="metric-formula">{metric.formula}</p><p>{metric.note}</p></div>
      <div className="metric-chart" role="group" aria-label={`Illustrative ${metric.title} chart`}>
        <ResponsiveContainer width="100%" height={210} minWidth={0}>
          <LineChart data={series} margin={{ top: 12, right: 14, left: 0, bottom: 0 }} accessibilityLayer>
            <CartesianGrid stroke="#e5e5e5" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#555" }} />
            <YAxis tickFormatter={format} tickLine={false} axisLine={false} width={48} tick={{ fontSize: 12, fill: "#555" }} />
            <Tooltip formatter={(value) => [format(Number(value)), metric.title]} />
            <Line type="monotone" dataKey="value" stroke="#e51e26" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>;
}
