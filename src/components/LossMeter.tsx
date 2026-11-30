"use client";

import { useEffect, useRef } from "react";

const BLACK = 7; // cubic metres
const RED = 3; // litres

/** Counts litres lost since the page opened, drawn like a domestic water meter. */
export default function LossMeter({ litresPerSecond }: { litresPerSecond: number }) {
  const wheels = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    const draw = () => {
      const litres = Math.floor(((performance.now() - start) / 1000) * litresPerSecond);
      const digits = String(litres).padStart(BLACK + RED, "0").slice(-(BLACK + RED));
      digits.split("").forEach((d, i) => {
        const el = wheels.current[i];
        if (el && el.textContent !== d) el.textContent = d;
      });
    };

    if (reduce) {
      timer = setInterval(draw, 1000);
    } else {
      const loop = () => { draw(); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); if (timer) clearInterval(timer); };
  }, [litresPerSecond]);

  return (
    <div className="meter" role="img" aria-label="A water meter counting litres of treated water lost in Malaysia since this page opened">
      <div className="wheels" aria-hidden="true">
        {Array.from({ length: BLACK + RED }, (_, i) => (
          <span
            key={i}
            ref={(el) => { wheels.current[i] = el; }}
            className={`wheel${i >= BLACK ? " red" : ""}${i === BLACK ? " gap" : ""}`}
          >
            0
          </span>
        ))}
      </div>
      <div className="meter-scale" aria-hidden="true">
        <span>cubic metres</span>
        <span>litres</span>
      </div>
    </div>
  );
}
