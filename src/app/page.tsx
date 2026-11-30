import LossMeter from "@/components/LossMeter";
import MeterTest from "@/components/MeterTest";
import ReportLeak from "@/components/ReportLeak";
import StatePipes from "@/components/StatePipes";
import { data, fmt, mldToLitresPerSecond, mldToPoolsPerDay, national, pct, statesByLoss } from "@/lib/water";

// SPAN figures as reported in the press, for checking our open-data calculation.
const SPAN_CHECK = [
  { state: "Malaysia", span: 37.1, when: "2025" },
  { state: "Perlis", span: 61.6, when: "mid-2025" },
  { state: "Kelantan", span: 55.1, when: "mid-2025" },
  { state: "Pahang", span: 51.2, when: "mid-2025" },
  { state: "Kedah", span: 50.0, when: "mid-2025" },
  { state: "Sabah", span: 59.6, when: "2025" },
];

export default function Home() {
  const nat = national();
  const states = statesByLoss();
  const byName = Object.fromEntries(data.states.map((s) => [s.name, s]));
  const lps = mldToLitresPerSecond(nat.lost);

  return (
    <>
      <div className="wrap">
        <header className="bar">
          <a className="brand" href="#top">Bocor<span>.</span></a>
          <nav className="nav" aria-label="Sections">
            <a href="#states">By state</a>
            <a href="#meter">Test your meter</a>
            <a href="#report">Report a leak</a>
            <a href="#sources">Sources</a>
          </nav>
        </header>

        <main id="top">
          <section className="hero">
            <h1>Malaysia loses over a third of its treated water before anyone pays for it.</h1>
            <p className="lede">
              In {data.year}, {fmt(nat.lost)} million litres a day left treatment plants and never reached a bill.
              That is {pct(nat.lostShare)} of everything produced, or {fmt(mldToPoolsPerDay(nat.lost))} Olympic pools,
              every single day.
            </p>
            <LossMeter litresPerSecond={lps} />
            <p className="meter-caption">
              Treated water lost in Malaysia since you opened this page, at the {data.year} rate of about{" "}
              {fmt(lps)} litres a second.
            </p>
          </section>

          <section className="block" id="states">
            <h2>Where it goes, state by state</h2>
            <p className="intro">
              Each pipe is all the water a state produced in {data.year}. Blue reached a customer&apos;s bill; red was lost
              to leaks, burst mains, faulty meters or theft. Tap a state to see how much, and how it has changed since{" "}
              {nat.trend[0].year}.
            </p>
            <StatePipes states={states} nationalRow={nat} year={data.year} />
            <p className="note">
              Kuala Lumpur and Putrajaya are included in Selangor, which supplies them.
            </p>
          </section>

          <section className="block" id="meter">
            <h2>Test your own meter</h2>
            <p className="intro">
              The state&apos;s losses are in public pipes. Yours are behind the meter, and you pay for every litre. This test
              takes two readings and half an hour.
            </p>
            <MeterTest />
          </section>

          <section className="block" id="report">
            <h2>Report a leak you can see</h2>
            <p className="intro">
              Burst pipes on the street get fixed faster when someone reports them clearly. Fill this in and Bocor writes
              the report in Malay and English, ready to send with a photo to your state water operator.
            </p>
            <ReportLeak states={states.map((s) => s.name).sort()} />
          </section>

          <section className="block" id="sources">
            <h2>Where these numbers come from</h2>
            <p className="intro">
              Lost water here is production minus billed consumption, both from the official open data. The industry
              calls this non-revenue water. Our {data.year} figures land close to what SPAN, the water regulator,
              reported for 2025:
            </p>
            <table className="check">
              <thead>
                <tr><th>State</th><th className="n">Bocor, {data.year}</th><th className="n">SPAN, reported</th></tr>
              </thead>
              <tbody>
                {SPAN_CHECK.map((c) => (
                  <tr key={c.state}>
                    <td>{c.state}</td>
                    <td className="n">{pct(byName[c.state].lostShare)}</td>
                    <td className="n">{c.span.toFixed(1)}% ({c.when})</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Limits</h3>
            <ul className="limits">
              <li>Lost does not only mean leaked. It also counts meter error, unbilled use and theft.</li>
              <li>The newest year with both production and consumption is {data.year}. Access figures are newer and labelled with their year.</li>
              <li>The meter test only finds leaks after your meter, inside your property.</li>
              <li>Water rates vary by state and usage band and changed in 2025, so the app uses the rate you enter.</li>
            </ul>

            <h3>Sources</h3>
            <ul className="sources">
              <li><a href="https://open.dosm.gov.my/data-catalogue/water_production">Water production by state</a>, <a href="https://open.dosm.gov.my/data-catalogue/water_consumption">water consumption by state and sector</a> and <a href="https://open.dosm.gov.my/data-catalogue/water_access">access to treated water</a>: OpenDOSM, from SPAN and NRES, CC BY 4.0. Pulled through the data.gov.my API.</li>
              <li>SPAN figures: <a href="https://www.thestar.com.my/news/nation/2025/09/04/fewer-leaks-smoother-flow">The Star, 4 Sep 2025</a>; Sabah: <a href="https://www.nst.com.my/amp/news/regional/2026/07/1495390/sabah-aims-reduce-nrw-45pct-2030">NST, Jul 2026</a>.</li>
              <li>An Olympic pool is taken as 50 m × 25 m × 2 m, or 2.5 million litres.</li>
            </ul>
          </section>
        </main>
      </div>
      <footer>
        <div className="wrap">
          Bocor is an open-source project for UN SDG 6 (clean water and sanitation), target 6.4 on water-use
          efficiency. Built for the Acodemic × KeebsforWater Global SDG Hackathon, 2026.
        </div>
      </footer>
    </>
  );
}
