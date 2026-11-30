"use client";

import { useState } from "react";
import { fmt, mldToPoolsPerDay, pct, type StateRow } from "@/lib/water";

function Spark({ trend }: { trend: StateRow["trend"] }) {
  if (trend.length < 2) return null;
  const w = 300, h = 64, pad = 4;
  const ys = trend.map((t) => t.lostShare);
  const lo = Math.min(...ys) - 0.02, hi = Math.max(...ys) + 0.02;
  const x = (i: number) => pad + (i / (trend.length - 1)) * (w - pad * 2);
  const y = (v: number) => h - pad - ((v - lo) / (hi - lo)) * (h - pad * 2);
  const d = trend.map((t, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(t.lostShare).toFixed(1)}`).join("");
  const first = trend[0], last = trend[trend.length - 1];
  return (
    <figure style={{ margin: 0 }}>
      <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img"
        aria-label={`Share lost went from ${pct(first.lostShare)} in ${first.year} to ${pct(last.lostShare)} in ${last.year}`}>
        <path d={d} fill="none" stroke="var(--red)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="spark-axis">
        <span>{first.year}: {pct(first.lostShare)}</span>
        <span>{last.year}: {pct(last.lostShare)}</span>
      </div>
    </figure>
  );
}

function Detail({ s, year }: { s: StateRow; year: number }) {
  const pools = mldToPoolsPerDay(s.lost);
  const a = s.access;
  return (
    <div className="detail">
      <div className="fact">
        <div className="num">{fmt(s.lost * 1_000_000)} L</div>
        <p>treated water lost every day in {year}</p>
      </div>
      <div className="fact">
        <div className="num">{fmt(pools)}</div>
        <p>Olympic pools of it, every day</p>
      </div>
      <div className="fact">
        <div className="num">{fmt(s.produced)} MLD</div>
        <p>produced (million litres a day)</p>
      </div>
      <div className="fact">
        <div className="num">{fmt(s.billedDomestic + s.billedNonDomestic)} MLD</div>
        <p>billed: {fmt(s.billedDomestic)} to homes, {fmt(s.billedNonDomestic)} to everyone else</p>
      </div>
      <div className="wide">
        <p className="note" style={{ margin: "0 0 0.3rem" }}>Share lost each year</p>
        <Spark trend={s.trend} />
      </div>
      {a.overall !== undefined && (
        <div className="wide fact">
          <p style={{ color: "var(--ink)" }}>
            Households with treated piped water in {a.year}: <strong>{a.overall}%</strong> overall,{" "}
            <strong>{a.rural}%</strong> rural, <strong>{a.urban}%</strong> urban.
            {s.name === "Kelantan" && " Many Kelantan households use wells and other sources instead of the piped supply."}
          </p>
        </div>
      )}
    </div>
  );
}

export default function StatePipes({ states, nationalRow, year }: { states: StateRow[]; nationalRow: StateRow; year: number }) {
  const [open, setOpen] = useState<string | null>(states[0]?.name ?? null);
  const rows = [nationalRow, ...states];

  return (
    <>
      <div className="legend">
        <span className="key"><span className="swatch billed" /> Reached a bill</span>
        <span className="key"><span className="swatch lost" /> Lost before billing</span>
      </div>
      <ul className="pipes">
        {rows.map((s) => {
          const isOpen = open === s.name;
          const billed = 1 - s.lostShare;
          const id = `detail-${s.name.replace(/\W+/g, "-")}`;
          return (
            <li key={s.name} className={`pipe-row${s.name === "Malaysia" ? " national" : ""}`}>
              <button className="pipe-btn" aria-expanded={isOpen} aria-controls={id}
                onClick={() => setOpen(isOpen ? null : s.name)}>
                <span className="pipe-name">{s.name}</span>
                <span className="pipe" aria-hidden="true">
                  <span className="billed" style={{ width: `${billed * 100}%` }} />
                  <span className="lost" style={{ width: `${s.lostShare * 100}%` }} />
                </span>
                <span className="pipe-pct">{pct(s.lostShare, 0)}</span>
              </button>
              <div id={id} hidden={!isOpen}>{isOpen && <Detail s={s} year={year} />}</div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
