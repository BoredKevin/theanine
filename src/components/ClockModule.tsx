import { useEffect, useState } from "preact/hooks";

/**
 * Ticks strictly once per minute (aligned to the next minute boundary)
 * instead of every second, minimizing CPU wakeups on idle Smart TVs.
 */
export function ClockModule({ format }: { format: "12h" | "24h" }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let intervalId: number | undefined;
    const msToNextMinute = (60 - new Date().getSeconds()) * 1000 + 50;
    const timeoutId = window.setTimeout(() => {
      setNow(new Date());
      intervalId = window.setInterval(() => setNow(new Date()), 60000);
    }, msToNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  const timeStr = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: format === "12h",
  });

  const dateStr = now.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex flex-col items-end text-right">
      <div
        className="text-6xl font-extrabold leading-none tracking-tight text-hearth-text lg:text-8xl"
        style={{
          fontVariantNumeric: "tabular-nums",
          textShadow: "0 3px 0 rgba(12, 6, 8, 0.35)",
        }}
      >
        {timeStr}
      </div>
      <div className="mt-2 text-lg font-medium tracking-wide text-hearth-muted">
        {dateStr}
      </div>
    </div>
  );
}
