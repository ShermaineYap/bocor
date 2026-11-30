import raw from "@/data/water.json";

export type Access = { year?: number; overall?: number; rural?: number; urban?: number };
export type StateRow = {
  name: string;
  produced: number; // MLD
  billedDomestic: number;
  billedNonDomestic: number;
  lost: number; // MLD
  lostShare: number; // 0..1
  access: Access;
  trend: { year: number; lostShare: number }[];
};
export type WaterData = {
  year: number;
  accessYear: number;
  unit: string;
  source: string;
  states: StateRow[];
};

export const data = raw as WaterData;

export const national = (d: WaterData = data) =>
  d.states.find((s) => s.name === "Malaysia")!;

export const statesByLoss = (d: WaterData = data) =>
  d.states.filter((s) => s.name !== "Malaysia").sort((a, b) => b.lostShare - a.lostShare);

/** A 50 m x 25 m x 2 m Olympic pool (FINA minimum depth) holds 2,500,000 litres. */
export const OLYMPIC_POOL_LITRES = 2_500_000;

export const mldToLitresPerSecond = (mld: number) => (mld * 1_000_000) / 86_400;
export const mldToPoolsPerDay = (mld: number) => (mld * 1_000_000) / OLYMPIC_POOL_LITRES;

export type MeterInput = {
  firstReading: number; // m³, as printed on the meter (black + red digits)
  secondReading: number; // m³
  minutes: number;
  tariff?: number; // RM per m³, from the user's own bill
};

export type MeterResult =
  | { ok: false; error: string }
  | {
      ok: true;
      litresInTest: number;
      litresPerDay: number;
      litresPerYear: number;
      m3PerMonth: number;
      rmPerMonth: number | null;
      leaking: boolean;
    };

/** Leak after the meter, measured with every tap and appliance off. */
export function meterTest({ firstReading, secondReading, minutes, tariff }: MeterInput): MeterResult {
  if (![firstReading, secondReading, minutes].every(Number.isFinite))
    return { ok: false, error: "Enter both readings and the minutes between them." };
  if (minutes < 10)
    return { ok: false, error: "Wait at least 10 minutes between readings so small leaks show up." };
  if (secondReading < firstReading)
    return { ok: false, error: "The second reading is lower than the first. Check you entered them in order." };

  // Work in whole litres to avoid floating-point noise (meters show 0.001 m³ = 1 litre).
  const litresInTest = Math.round(secondReading * 1000) - Math.round(firstReading * 1000);
  const litresPerDay = (litresInTest / minutes) * 1440;
  const m3PerMonth = (litresPerDay * 30) / 1000;
  const rmPerMonth = tariff && tariff > 0 ? m3PerMonth * tariff : null;

  return {
    ok: true,
    litresInTest,
    litresPerDay,
    litresPerYear: litresPerDay * 365,
    m3PerMonth,
    rmPerMonth,
    leaking: litresInTest > 0,
  };
}

export const fmt = (n: number, digits = 0) =>
  n.toLocaleString("en-MY", { maximumFractionDigits: digits, minimumFractionDigits: digits });

export const pct = (share: number, digits = 1) => `${(share * 100).toFixed(digits)}%`;
