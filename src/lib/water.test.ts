import { describe, expect, it } from "vitest";
import { data, meterTest, mldToLitresPerSecond, mldToPoolsPerDay, national, statesByLoss } from "./water";

describe("open data", () => {
  it("national row equals the sum of the states", () => {
    const states = statesByLoss();
    const sum = states.reduce((t, s) => t + s.produced, 0);
    expect(sum).toBe(national().produced);
  });

  it("lost water is production minus billed consumption", () => {
    for (const s of data.states) {
      expect(s.lost).toBeCloseTo(s.produced - s.billedDomestic - s.billedNonDomestic, 1);
      expect(s.lostShare).toBeCloseTo(s.lost / s.produced, 3);
    }
  });

  it("ranks Perlis worst in 2022", () => {
    expect(statesByLoss()[0].name).toBe("Perlis");
  });
});

describe("unit conversions", () => {
  it("1 MLD is about 11.57 litres per second", () => {
    expect(mldToLitresPerSecond(1)).toBeCloseTo(11.574, 3);
  });
  it("2.5 MLD fills one Olympic pool a day", () => {
    expect(mldToPoolsPerDay(2.5)).toBe(1);
  });
});

describe("meter test", () => {
  it("scales a 30-minute reading to a day", () => {
    const r = meterTest({ firstReading: 1234.567, secondReading: 1234.577, minutes: 30 });
    expect(r.ok && r.litresInTest).toBe(10);
    expect(r.ok && r.litresPerDay).toBe(480);
  });

  it("avoids floating-point noise", () => {
    const r = meterTest({ firstReading: 0.1, secondReading: 0.3, minutes: 60 });
    expect(r.ok && r.litresInTest).toBe(200);
  });

  it("costs the leak only when a tariff is given", () => {
    const a = meterTest({ firstReading: 10, secondReading: 10.1, minutes: 1440 });
    expect(a.ok && a.rmPerMonth).toBeNull();
    const b = meterTest({ firstReading: 10, secondReading: 10.1, minutes: 1440, tariff: 2 });
    expect(b.ok && b.m3PerMonth).toBeCloseTo(3, 6);
    expect(b.ok && b.rmPerMonth).toBeCloseTo(6, 6);
  });

  it("reports no leak when the meter did not move", () => {
    const r = meterTest({ firstReading: 5, secondReading: 5, minutes: 30 });
    expect(r.ok && r.leaking).toBe(false);
  });

  it("rejects readings in the wrong order, short waits and blanks", () => {
    expect(meterTest({ firstReading: 5, secondReading: 4, minutes: 30 }).ok).toBe(false);
    expect(meterTest({ firstReading: 5, secondReading: 6, minutes: 5 }).ok).toBe(false);
    expect(meterTest({ firstReading: NaN, secondReading: 6, minutes: 30 }).ok).toBe(false);
  });
});
