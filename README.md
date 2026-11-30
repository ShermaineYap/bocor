# Bocor

**Malaysia loses over a third of its treated water before anyone pays for it. Bocor shows where, and helps you find the leak in your own home.**

**Live:** https://bocor-one.vercel.app

Built for the Acodemic × KeebsforWater Global SDG Hackathon (2026). UN SDG 6, target 6.4 (water-use efficiency).

## What it does

1. **A live loss meter.** A water-meter counter ticks up the litres Malaysia loses while you read, at the 2022 national rate (about 80,000 litres a second).
2. **Where it goes, state by state.** Each state's 2022 production is drawn as a pipe split into billed water and lost water, with daily losses, Olympic-pool equivalents, a 2003–2022 trend and households' access to treated water.
3. **Test your own meter.** Two readings with every tap off give litres leaked a day, cubic metres a month and, with your own tariff, ringgit a month. A built-in timer keeps your first reading on the phone.
4. **Report a leak you can see.** Writes a clear report in Malay and English, ready to copy or share on WhatsApp to your state water operator.

## Data

Lost water = production − billed consumption (domestic + non-domestic), from the official open data:

- [Water production by state](https://open.dosm.gov.my/data-catalogue/water_production), million litres a day
- [Water consumption by state and sector](https://open.dosm.gov.my/data-catalogue/water_consumption)
- [Access to treated water by state and strata](https://open.dosm.gov.my/data-catalogue/water_access)

Source: OpenDOSM / data.gov.my, from SPAN and NRES, CC BY 4.0. Fetched with `npm run data` (`scripts/build_data.py`); a raw copy is kept in `data/raw/`.

### Checked against the regulator

| State | Bocor (2022 open data) | SPAN, reported |
|---|---|---|
| Malaysia | 36.8% | 37.1% (2025) |
| Perlis | 59.7% | 61.6% (mid-2025) |
| Kelantan | 53.8% | 55.1% (mid-2025) |
| Pahang | 50.3% | 51.2% (mid-2025) |
| Kedah | 51.3% | 50.0% (mid-2025) |
| Sabah | 55.0% | 59.6% (2025) |

SPAN figures from [The Star, 4 Sep 2025](https://www.thestar.com.my/news/nation/2025/09/04/fewer-leaks-smoother-flow) and [NST, Jul 2026](https://www.nst.com.my/amp/news/regional/2026/07/1495390/sabah-aims-reduce-nrw-45pct-2030).

## Limits

- "Lost" includes meter error, unbilled use and theft, not only leaks.
- 2022 is the newest year with both production and consumption.
- The meter test only finds leaks after your own meter.
- Tariffs vary by state and usage band, so the user enters theirs.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests for the data and meter maths
npm run data     # refresh src/data/water.json from data.gov.my
```

Next.js 15, React 19, TypeScript, Vitest, Archivo (via Fontsource). No API keys, no tracking.

## Licence

Code: MIT. Data: CC BY 4.0, OpenDOSM.
