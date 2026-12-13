"use client";

import { useEffect, useId, useState, type RefObject } from "react";

/** Draws the line from a piece of evidence to the sentence it supports. Coral where the pain starts, aqua where it is answered. */
export function Thread({ container, from, to }: { container: RefObject<HTMLElement | null>; from?: string; to?: string }) {
  const id = useId();
  const [path, setPath] = useState<{ d: string; a: [number, number]; b: [number, number] } | null>(null);

  useEffect(() => {
    const root = container.current;
    if (!root || !from || !to) { setPath(null); return; }
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const s = document.getElementById(from)?.getBoundingClientRect();
        const e = document.getElementById(to)?.getBoundingClientRect();
        const box = root.getBoundingClientRect();
        if (!s || !e || e.left <= s.right) { setPath(null); return; }
        const a: [number, number] = [s.right - box.left, s.top + s.height / 2 - box.top];
        const b: [number, number] = [e.left - box.left, e.top + e.height / 2 - box.top];
        const mid = (a[0] + b[0]) / 2;
        setPath({ a, b, d: `M${a[0]} ${a[1]} C${mid} ${a[1]} ${mid} ${b[1]} ${b[0]} ${b[1]}` });
      });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(root);
    addEventListener("scroll", measure, { passive: true });
    return () => { cancelAnimationFrame(frame); watch.disconnect(); removeEventListener("scroll", measure); };
  }, [container, from, to]);

  if (!path) return null;
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 hidden size-full overflow-visible lg:block">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={path.a[0]} x2={path.b[0]} y1={path.a[1]} y2={path.b[1]}>
          <stop stopColor="#ff7a5c" /><stop offset="1" stopColor="#3fa9ae" />
        </linearGradient>
      </defs>
      <path key={`${from}${to}`} className="draw" d={path.d} pathLength={1} fill="none" stroke={`url(#${id})`} strokeWidth={2} />
      <circle cx={path.a[0]} cy={path.a[1]} r={4} fill="#ff7a5c" stroke="#fff" strokeWidth={2} />
      <circle cx={path.b[0]} cy={path.b[1]} r={4} fill="#3fa9ae" stroke="#fff" strokeWidth={2} />
    </svg>
  );
}
