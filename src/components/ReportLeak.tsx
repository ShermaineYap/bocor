"use client";

import { useMemo, useState } from "react";

const KINDS = [
  { en: "Water gushing from a burst pipe", ms: "Air memancut dari paip pecah" },
  { en: "Steady flow across the road or pavement", ms: "Air mengalir berterusan di jalan atau laluan pejalan kaki" },
  { en: "A wet patch that never dries", ms: "Kawasan basah yang tidak pernah kering" },
  { en: "Leaking water meter or valve", ms: "Meter air atau injap bocor" },
];
const SINCE = [
  { en: "Today", ms: "Hari ini" },
  { en: "A few days", ms: "Beberapa hari" },
  { en: "More than a week", ms: "Lebih seminggu" },
];

export function buildMessage(state: string, place: string, kind: number, since: number) {
  const k = KINDS[kind], s = SINCE[since];
  const where = [place.trim() || "[lokasi / location]", state].filter(Boolean).join(", ");
  return [
    "Laporan kebocoran paip air",
    `Lokasi: ${where}`,
    `Keadaan: ${k.ms}`,
    `Sejak: ${s.ms}`,
    "Gambar dilampirkan.",
    "",
    "Water leak report",
    `Location: ${where}`,
    `What I see: ${k.en}`,
    `Since: ${s.en}`,
    "Photo attached.",
  ].join("\n");
}

export default function ReportLeak({ states }: { states: string[] }) {
  const [state, setState] = useState("Selangor");
  const [place, setPlace] = useState("");
  const [kind, setKind] = useState(0);
  const [since, setSince] = useState(0);
  const [status, setStatus] = useState("");

  const message = useMemo(() => buildMessage(state, place, kind, since), [state, place, kind, since]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setStatus("Copied. Paste it into your water operator's app, WhatsApp or email, with a photo."); }
    catch { setStatus("Your browser blocked copying. Select the message and copy it by hand."); }
  };

  return (
    <>
      <form className="form" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="r-state">State</label>
          <select id="r-state" value={state} onChange={(e) => setState(e.target.value)}>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="r-since">Since when</label>
          <select id="r-since" value={since} onChange={(e) => setSince(Number(e.target.value))}>
            {SINCE.map((s, i) => <option key={s.en} value={i}>{s.en}</option>)}
          </select>
        </div>
        <div className="field wide">
          <label htmlFor="r-place">Where exactly</label>
          <input id="r-place" placeholder="e.g. outside 12 Jalan SS2/24, near the bus stop" value={place} onChange={(e) => setPlace(e.target.value)} />
        </div>
        <div className="field wide">
          <label htmlFor="r-kind">What you see</label>
          <select id="r-kind" value={kind} onChange={(e) => setKind(Number(e.target.value))}>
            {KINDS.map((k, i) => <option key={k.en} value={i}>{k.en}</option>)}
          </select>
        </div>
      </form>

      <div className="message" aria-label="Your report, in Malay and English">{message}</div>
      <div className="row-btns">
        <button className="btn" type="button" onClick={copy}>Copy report</button>
        <a className="btn secondary" style={{ textDecoration: "none" }}
          href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
          Share on WhatsApp
        </a>
      </div>
      <p className="status" role="status">{status}</p>
    </>
  );
}
