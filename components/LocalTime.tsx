"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
};

/** The current time somewhere, as 24-hour HH:MM. Empty until the page is live, as the server's time would be stale. */
export function LocalTime({ timeZone }: Readonly<{ timeZone: string }>) {
  const time = useSyncExternalStore(
    subscribe,
    () => new Date().toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }),
    () => "",
  );
  return <span className="inline-block min-w-[5ch] text-right tabular-nums text-foreground">{time}</span>;
}
