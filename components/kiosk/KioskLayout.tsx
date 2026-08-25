'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity, ShieldCheck, TimerReset } from 'lucide-react';

const IDLE_TIMEOUT_MS = 60_000;

export function KioskLayout({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(true);
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(Math.ceil(IDLE_TIMEOUT_MS / 1000));
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetIdleTimer = () => {
    setIsActive(true);
    setSessionSecondsLeft(Math.ceil(IDLE_TIMEOUT_MS / 1000));

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setSessionSecondsLeft((previous) => {
        if (previous <= 1) {
          setIsActive(false);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    const handleUserActivity = () => {
      resetIdleTimer();
    };

    const events = ['pointerdown', 'touchstart', 'keydown', 'mousemove'];
    events.forEach((eventName) => window.addEventListener(eventName, handleUserActivity));

    resetIdleTimer();

    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, handleUserActivity));
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      window.location.reload();
    }
  }, [isActive]);

  return (
    <div className="kiosk-shell">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_45%)]" />

      <div className="relative z-10 flex h-full flex-col p-6 md:p-10">
        <header className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/80 px-5 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Novilion</p>
              <h1 className="text-2xl font-bold text-slate-900">Healthcare Kiosk</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span>Privacy Guard</span>
            <span className="rounded-full bg-slate-900 px-2 py-1 text-sm text-white">
              {sessionSecondsLeft}s
            </span>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden rounded-[2rem] border border-slate-200 bg-white/80 shadow-kiosk">
          {children}
        </div>

        {!isActive && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
            <div className="kiosk-card max-w-xl p-8 text-center text-slate-900">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                <TimerReset className="h-10 w-10" />
              </div>
              <h2 className="text-4xl font-bold">Session cleared for privacy</h2>
              <p className="mt-4 text-xl text-slate-600">
                The kiosk has reset after inactivity. Please tap or say “Hello” to begin again.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
