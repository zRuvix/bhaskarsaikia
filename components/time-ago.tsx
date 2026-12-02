"use client";

import { useEffect, useState } from "react";

const dayLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["minute", 60], ["hour", 3600], ["day", 86400], ["week", 604800], ["month", 2629800], ["year", 31557600],
];

function ago(date: Date) {
  const seconds = (date.getTime() - Date.now()) / 1000;
  if (Math.abs(seconds) < 60) return "just now";
  let [unit, size] = steps[0];
  for (const step of steps) if (Math.abs(seconds) >= step[1]) [unit, size] = step;
  return relative.format(Math.round(seconds / size), unit);
}

/** Server renders a stable date; the browser swaps in a live relative time. */
export function TimeAgo({ date }: { date: string }) {
  const time = new Date(date);
  const [label, setLabel] = useState(() => dayLabel.format(time));
  useEffect(() => {
    const update = () => setLabel(ago(new Date(date)));
    update();
    const timer = window.setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [date]);
  return <time dateTime={time.toISOString()}>{label}</time>;
}
