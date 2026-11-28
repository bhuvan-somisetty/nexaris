'use client';

import { useEffect, useState } from 'react';

/** Time left until midnight (when the day's deals end). */
export function Countdown() {
  const [left, setLeft] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      let s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const h = Math.floor(s / 3600);
      s -= h * 3600;
      const m = Math.floor(s / 60);
      s -= m * 60;
      setLeft([h, m, s].map((n) => String(n).padStart(2, '0')).join(':'));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted">
      Ends in
      <span className="rounded bg-deal px-2 py-0.5 font-mono text-sm font-semibold text-white tabular-nums">
        {left ?? '--:--:--'}
      </span>
    </span>
  );
}
