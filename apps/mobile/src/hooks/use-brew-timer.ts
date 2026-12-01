import { useEffect, useState } from 'react';

export type TimerPhase = 'ready' | 'running' | 'paused';

type Clock = {
  phase: TimerPhase;
  /** Date.now() when the brew started, shifted forward by any paused time. */
  origin: number;
  /** Date.now() when it was paused. */
  pausedAt: number;
};

/**
 * A brew stopwatch. Elapsed time comes from timestamps, not from counting
 * ticks, so it stays right if the app is backgrounded mid-brew: the water
 * keeps dripping whether or not the screen is on.
 */
export function useBrewTimer() {
  const [clock, setClock] = useState<Clock>({ phase: 'ready', origin: 0, pausedAt: 0 });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (clock.phase !== 'running') return;
    // 10 updates a second keeps the ring moving smoothly; the clock text only changes once a second.
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [clock.phase]);

  const elapsed =
    clock.phase === 'ready' ? 0 : ((clock.phase === 'paused' ? clock.pausedAt : now) - clock.origin) / 1000;

  return {
    phase: clock.phase,
    elapsed: Math.max(0, elapsed),
    start: () => {
      const t = Date.now();
      setNow(t);
      setClock({ phase: 'running', origin: t, pausedAt: 0 });
    },
    pause: () => setClock((c) => (c.phase === 'running' ? { ...c, phase: 'paused', pausedAt: Date.now() } : c)),
    resume: () =>
      setClock((c) => {
        if (c.phase !== 'paused') return c;
        const t = Date.now();
        setNow(t);
        return { phase: 'running', origin: c.origin + (t - c.pausedAt), pausedAt: 0 };
      }),
  };
}
