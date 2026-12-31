"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { breakdown, CATEGORIES, CHANNELS, cohortDate, csv, DEFAULT_FILTERS, filterJourneys, Filters, simulate, STORES, summarise, trend } from "./model";
import s from "./retail.module.css";

const formatInt = (n: number) => new Intl.NumberFormat("en-US").format(n);
const money = (c: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(c / 100);
const pct = (p: number) => (p * 100).toFixed(1) + "%";
const DEMO = simulate();

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className={s.metric}><span>{label}</span><strong>{value}</strong><small>{note}</small></div>;
}
function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <div className={s.panel}><h2>{title}</h2><p className={s.subtitle}>{subtitle}</p>{children}</div>;
}

export default function RetailLab() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [dimension, setDimension] = useState<"store" | "firstChannel" | "category" | "segment">("store");
  const rows = useMemo(() => filterJourneys(DEMO, filters), [filters]);
  const summary = useMemo(() => summarise(rows), [rows]);
  const series = useMemo(() => trend(rows, filters.days), [rows, filters.days]);
  const comparison = useMemo(() => breakdown(rows, dimension).sort((a,b) => b.cents-a.cents), [rows, dimension]);
  const maxRevenue = Math.max(1, ...series.map(w => w.cents));
  const top = comparison[0];

  const update = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters(prev => ({ ...prev, [key]: value }));
  function download() {
    const data = new Blob([csv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(data);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "synthetic-retail-events.csv"; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <main className={s.lab}>
    <header className={s.hero}>
      <div>
        <Link href="/projects" className={s.back}>← Portfolio projects</Link>
        <div className={s.eyebrow}>INTERACTIVE DATA LAB / 01</div>
        <h1>Retail Analytics Lab</h1>
        <p>Explore how shoppers move from discovery to purchase, and how acquisition channels, product categories and store locations affect sales in a simulated retail network.</p>
      </div>
      <aside className={s.notice}>
        <span className={s.badge}><i /> Synthetic dataset</span>
        <strong>Independent demonstration</strong>
        <p>All events, brands, store names, prices and results are fictional. No employer data, dashboards, source code or confidential findings are included.</p>
      </aside>
    </header>
    <div className={s.filters} aria-label="Dashboard filters">
      <label>Acquisition cohort<select aria-label="Acquisition cohort" value={filters.days} onChange={e => update("days", Number(e.target.value))}><option value={90}>Last 90 simulated days</option><option value={60}>Last 60 simulated days</option><option value={30}>Last 30 simulated days</option></select></label>
      <label>Store<select aria-label="Store" value={filters.store} onChange={e => update("store", e.target.value)}><option>All stores</option>{STORES.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Acquisition channel<select aria-label="Acquisition channel" value={filters.channel} onChange={e => update("channel", e.target.value)}><option>All channels</option>{CHANNELS.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Category<select aria-label="Category" value={filters.category} onChange={e => update("category", e.target.value)}><option>All categories</option>{CATEGORIES.map(x => <option key={x}>{x}</option>)}</select></label>
      <button className={s.secondary} onClick={() => setFilters(DEFAULT_FILTERS)}>Reset</button>
    </div>
    <div className={s.context}><span aria-live="polite">{formatInt(rows.length)} selected journeys · {cohortDate(90 - filters.days)} to {cohortDate(89)}</span><button className={s.secondary} onClick={download}>Download event CSV ↓</button></div>
    <div className={s.metrics}>
      <Metric label="Journeys" value={formatInt(summary.count)} note="Unique simulated visits" />
      <Metric label="Purchases" value={formatInt(summary.orders)} note="At most one per journey" />
      <Metric label="Conversion" value={pct(summary.conversion)} note="Purchases ÷ journeys" />
      <Metric label="Sales value" value={money(summary.cents)} note="Selected cohort" />
      <Metric label="Avg. order value" value={summary.orders ? money(summary.aovCents) : "—"} note="Sales ÷ purchases" />
    </div>
    <div className={s.grid}>
      <Panel title="Journey funnel" subtitle="Each stage counts unique journeys that reached it.">
        <div className={s.funnel}>{summary.funnel.map((f,i) => <div key={f.stage} className={s.funnelRow}>
          <div className={s.funnelLabel}><span>{f.stage}</span><span>{formatInt(f.count)} <small>({pct(f.cohortShare)})</small></span></div>
          <div className={s.track}><div className={s.fill} style={{width: pct(f.cohortShare), opacity: 1-i*.15}} /></div>
          <small>{i === 0 ? "Baseline cohort" : pct(f.stepShare) + " of preceding stage"}</small>
        </div>)}</div>
      </Panel>
      <Panel title="Time to purchase" subtitle="Distribution among completed purchases, not all visitors.">
        <div className={s.lagStat}><strong>{summary.medianLag === null ? "—" : summary.medianLag.toFixed(1) + " days"}</strong><span>Median elapsed time</span></div>
        {summary.orders ? <div className={s.bars}>{summary.lagBuckets.map(b => <div key={b.label} className={s.barRow}><span>{b.label}</span><div className={s.track}><div className={s.lagFill} style={{width:pct(b.share)}} /></div><strong>{pct(b.share)}</strong></div>)}</div> : <p>No purchases in this selection.</p>}
      </Panel>
      <Panel title="Cohort sales over time" subtitle="Sales attributed to each 7-day acquisition cohort; final bucket may be shorter.">
        <div className={s.chart} role="img" aria-label="Weekly cohort sales values" >
          {series.map((w, i) => <div className={s.column} key={i}>
            <span className={s.columnValue}>{money(w.cents)}</span>
            <div className={s.barZone}><div className={s.verticalBar} style={{height: (w.cents / maxRevenue * 100) + "%"}} title={w.label + ": " + money(w.cents)} /></div>
            <span className={s.axis}>{w.label}</span>
          </div>)}
        </div>
        <p className={s.note}>Each bar reports simulated purchase revenue for journeys first acquired that week, including later purchases within the follow-up window.</p>
      </Panel>
      <Panel title="Performance comparison" subtitle="Drill down by dimension; table sorted by sales value.">
        <div className={s.tabs} aria-label="Comparison dimension">
          {([["store","Store"],["firstChannel","Channel"],["category","Category"],["segment","Segment"]] as const).map(([v,label])=><button key={v} className={dimension===v?s.active:""} aria-pressed={dimension===v} onClick={()=>setDimension(v)}>{label}</button>)}
        </div>
        <div className={s.tableWrap}><table><thead><tr><th>Group</th><th>Visits</th><th>Sales</th><th>Conv.</th></tr></thead><tbody>
          {comparison.map((r)=> <tr key={r.label}><th scope="row">{r.label}</th><td>{formatInt(r.count)}</td><td>{money(r.cents)}</td><td>{pct(r.conversion)}</td></tr>)}
        </tbody></table></div>
        {top && <p className={s.note}>{top.label} has the largest sales value in this selection. Compare its visit count and conversion rate before interpreting why.</p>}
      </Panel>
    </div>
    <div className={s.method}>
      <h2>Behind the dashboard</h2>
      <p>Designed as a reproducible analytics exercise: generate deterministic synthetic event streams, aggregate them to journey grain, then calculate metrics on a filtered acquisition cohort.</p>
      <div className={s.pipeline}><div><b>01</b><strong>Generate</strong><small>5,600 fictional journeys · fixed seed</small></div><div><b>02</b><strong>Transform</strong><small>Event order · journey attribution · cents</small></div><div><b>03</b><strong>Analyze</strong><small>Funnel · cohort revenue · elapsed time</small></div></div>
      <details className={s.details}><summary>Data model & metric definitions</summary>
        <p>Event grain: one row per journey event, containing an artificial journey ID, acquisition date, store, category, first channel, segment, event type, UTC timestamp, event channel and revenue. No personal identifiers are generated.</p>
        <p>Stages are sequential. Conversion uses unique journeys and sales value only includes purchase events. Segment labels and purchase propensities are simulation assumptions, not predictions. Follow-up events are retained even when they occur after the selected cohort date range, so late purchases are not silently excluded.</p>
        <p>The CSV export contains exactly the selected cohort's fictional events, ready to inspect in SQL or Python. All calculations run locally in the browser without paid services or API credentials.</p>
      </details>
      <details className={s.details}><summary>Sample SQL: journey-level conversion</summary>
        <p>SQL illustrates the event-to-journey transformation on the exported CSV, not a production or employer query.</p>
        <pre>{`WITH journeys AS (
  SELECT journey_id, first_channel,
         MAX(CASE WHEN event = 'Purchase' THEN 1 ELSE 0 END) AS converted,
         SUM(revenue_eur) AS sales
  FROM synthetic_events
  GROUP BY journey_id, first_channel
)
SELECT first_channel,
       COUNT(*) AS journey_count,
       AVG(1.0 * converted) AS conversion_rate,
       SUM(sales) AS sales_value
FROM journeys
GROUP BY first_channel
ORDER BY sales_value DESC;`}</pre>
      </details>
    </div>
  </main>;
}
