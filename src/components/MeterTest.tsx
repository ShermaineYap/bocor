"use client";

import { useEffect, useState } from "react";
import { fmt, meterTest, type MeterResult } from "@/lib/water";

const KEY = "bocor-meter-start";
type Saved = { reading: string; at: number };

const store = {
  get(): Saved | null {
    try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; }
  },
  set(v: Saved | null) {
    try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {}
  },
};

export default function MeterTest() {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [minutes, setMinutes] = useState("30");
  const [tariff, setTariff] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [result, setResult] = useState<MeterResult | null>(null);

  useEffect(() => {
    const saved = store.get();
    if (saved) { setFirst(saved.reading); setStartedAt(saved.at); }
  }, []);

  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, [startedAt]);

  const elapsed = startedAt ? Math.floor((now - startedAt) / 60_000) : 0;

  const startTimer = () => {
    const at = Date.now();
    setStartedAt(at); setNow(at);
    store.set({ reading: first, at });
  };

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = startedAt ? elapsed : Number(minutes);
    if (startedAt) setMinutes(String(mins));
    setResult(meterTest({
      firstReading: parseFloat(first),
      secondReading: parseFloat(second),
      minutes: mins,
      tariff: tariff ? parseFloat(tariff) : undefined,
    }));
  };

  const reset = () => {
    setFirst(""); setSecond(""); setMinutes("30"); setStartedAt(null); setResult(null); store.set(null);
  };

  return (
    <>
      <ol className="steps">
        <li>Turn off every tap, and anything that draws water: washing machine, water heater, garden hose.</li>
        <li>Read your meter. The black digits are cubic metres, the red digits are litres. Enter them as one number, for example 1234.567.</li>
        <li>Use no water for at least 30 minutes, then read it again. Any movement is water leaving the pipe somewhere after the meter.</li>
      </ol>

      <form className="form" onSubmit={calculate} noValidate>
        <div className="field">
          <label htmlFor="first">First reading (m³)</label>
          <input id="first" className="reading" inputMode="decimal" placeholder="1234.567"
            value={first} onChange={(e) => setFirst(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="second">Second reading (m³)</label>
          <input id="second" className="reading" inputMode="decimal" placeholder="1234.580"
            value={second} onChange={(e) => setSecond(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="minutes">Minutes between readings</label>
          <input id="minutes" inputMode="numeric" value={startedAt ? String(Math.max(elapsed, 0)) : minutes}
            readOnly={!!startedAt} onChange={(e) => setMinutes(e.target.value)} />
          {startedAt && <small>Timed for you since the first reading</small>}
        </div>
        <div className="field">
          <label htmlFor="tariff">Your water rate, RM per m³ (optional)</label>
          <input id="tariff" inputMode="decimal" placeholder="From your bill"
            value={tariff} onChange={(e) => setTariff(e.target.value)} />
          <small>Rates differ by state and usage band, so use the one on your bill.</small>
        </div>

        {!startedAt && first && (
          <p className="timer">
            Want the app to time it? <button type="button" className="btn secondary" onClick={startTimer}>Start the timer now</button>{" "}
            It keeps your first reading on this phone if you close the page.
          </p>
        )}

        {result && !result.ok && <p className="error" role="alert">{result.error}</p>}

        <div className="row-btns">
          <button className="btn" type="submit">Work out my leak</button>
          <button className="btn secondary" type="button" onClick={reset}>Start again</button>
        </div>
      </form>

      {result?.ok && (
        <div className={`result${result.leaking ? "" : " dry"}`} role="status" aria-live="polite">
          {result.leaking ? (
            <>
              <div className="big">{fmt(result.litresPerDay)} litres a day</div>
              <h3>are leaking somewhere after your meter.</h3>
              <dl>
                <dt>In your test</dt><dd>{fmt(result.litresInTest)} L in {minutes} min</dd>
                <dt>Per month</dt><dd>{fmt(result.m3PerMonth, 2)} m³</dd>
                <dt>Per year</dt><dd>{fmt(result.litresPerYear)} L</dd>
                {result.rmPerMonth !== null && (<><dt>Cost</dt><dd>about RM {fmt(result.rmPerMonth, 2)} a month</dd></>)}
              </dl>
              <p style={{ margin: "0 0 0.4rem", fontWeight: 600 }}>Check these first:</p>
              <ul>
                <li>Toilet cisterns: put a few drops of food colouring in the tank and wait 15 minutes. Colour in the bowl means a leak.</li>
                <li>The roof tank&apos;s float valve, if your home has one: listen for water still running into a full tank.</li>
                <li>Outdoor taps and the pipe between the meter and the house: look for wet patches or greener grass.</li>
              </ul>
            </>
          ) : (
            <>
              <div className="big">No movement</div>
              <h3>No leak showed up in {minutes} minutes.</h3>
              <p style={{ margin: 0 }}>A very slow leak can take longer to move the dial. For certainty, take one reading at night and one in the morning before anyone uses water.</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
