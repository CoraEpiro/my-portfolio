"use client";

import {useState} from "react";
import Link from "next/link";
import {useLanguage} from "@/lib/i18n";

// Public, precomputed CPU experiments from Ali's MIT-licensed thesis repository.
// Source: https://github.com/CoraEpiro/Sumformer-vs-Transformer/blob/master/results.json
const results = {
  "steps_sweep": 1200,
  "seeds": [
    0,
    1,
    2
  ],
  "functions": [
    "add_mean",
    "mul_mean",
    "sin_std",
    "sin_std_prod",
    "sub_mean",
    "tanh_meansq"
  ],
  "hard_function": "sin_std_prod",
  "n_params": {
    "sumformer": 4449,
    "transformer": 8641
  },
  "approximation": {
    "sumformer": {
      "add_mean": {
        "baseline_err": 1.0000495115915935,
        "final_err_mean": 0.005966526300956805,
        "final_err_std": 0.0012359460367505903
      },
      "mul_mean": {
        "baseline_err": 0.9429497122764587,
        "final_err_mean": 0.03403982209662596,
        "final_err_std": 0.011056316992982757
      },
      "sin_std": {
        "baseline_err": 0.5803292195002238,
        "final_err_mean": 0.061366078133384384,
        "final_err_std": 0.03253526113054698
      },
      "sin_std_prod": {
        "baseline_err": 1.0000089605649312,
        "final_err_mean": 0.030257892484466236,
        "final_err_std": 0.002657372724479216
      },
      "sub_mean": {
        "baseline_err": 1,
        "final_err_mean": 0.010850753635168076,
        "final_err_std": 0.004176133170027933
      },
      "tanh_meansq": {
        "baseline_err": 0.7512060602506002,
        "final_err_mean": 0.047952527180314064,
        "final_err_std": 0.02463561761390928
      }
    },
    "transformer": {
      "add_mean": {
        "baseline_err": 1.0000495115915935,
        "final_err_mean": 0.007072446557382743,
        "final_err_std": 0.0008143038558026474
      },
      "mul_mean": {
        "baseline_err": 0.9429497122764587,
        "final_err_mean": 0.014863836268583933,
        "final_err_std": 0.0028949670201969717
      },
      "sin_std": {
        "baseline_err": 0.5803292195002238,
        "final_err_mean": 0.015857743720213573,
        "final_err_std": 0.0033602991213008836
      },
      "sin_std_prod": {
        "baseline_err": 1.0000089605649312,
        "final_err_mean": 0.01602092416336139,
        "final_err_std": 0.0008638863649538341
      },
      "sub_mean": {
        "baseline_err": 1,
        "final_err_mean": 0.006424053727338712,
        "final_err_std": 0.0005992303809792095
      },
      "tanh_meansq": {
        "baseline_err": 0.7512060602506002,
        "final_err_mean": 0.016396817130347092,
        "final_err_std": 0.002347332686432713
      }
    }
  },
  "capacity": {
    "function": "sin_std_prod",
    "sizes": [
      [
        8,
        4,
        8
      ],
      [
        16,
        8,
        16
      ],
      [
        32,
        16,
        32
      ],
      [
        64,
        32,
        64
      ],
      [
        128,
        64,
        128
      ],
      [
        256,
        128,
        256
      ]
    ],
    "params": [
      109,
      345,
      1201,
      4449,
      17089,
      66945
    ],
    "final_err_mean": [
      0.13249201824267706,
      0.07730536659558614,
      0.04647272204359373,
      0.030257892484466236,
      0.022056094681223232,
      0.029662854969501495
    ],
    "final_err_std": [
      0.03406284402409689,
      0.023880351583677684,
      0.009432103975392516,
      0.002657372724479216,
      0.0007823654820007939,
      0.0057777761190444836
    ],
    "train_seconds": [
      0.4273697133176029,
      0.6321467345502848,
      0.8920142458907018,
      1.1868427120304357,
      1.9057304221205413,
      3.6791409043750414
    ],
    "transformer_ref_err": 0.01602092416336139,
    "transformer_params": 8641,
    "match_params": null,
    "match_steps": 1200,
    "match_seconds": null
  },
  "scaling": {
    "batch": 16,
    "timing_seeds": [
      0,
      1,
      2
    ],
    "seq_lengths": [
      8,
      16,
      32,
      64,
      128,
      256,
      512,
      1024,
      2048
    ],
    "seconds_per_step_mean": {
      "sumformer": [
        0.0004602778004482388,
        0.0005391833333609005,
        0.0007963638985529542,
        0.0014813520829193294,
        0.0016082569335897764,
        0.0022472125167648,
        0.004805750700567538,
        0.007311463864364972,
        0.015538438937316337
      ],
      "transformer": [
        0.0009864604178195199,
        0.0010456979158334433,
        0.0016573833185248078,
        0.002521991650185858,
        0.0039418812511333575,
        0.008551357634132728,
        0.02128930136677809,
        0.0592390250065364,
        0.19804544726697107
      ]
    },
    "seconds_per_step_std": {
      "sumformer": [
        0.000033663633911569815,
        0.000012164776419262713,
        0.0000659061924390069,
        0.00048012926934851337,
        0.00005536368307801362,
        0.00003657322580158307,
        0.00006162191587160948,
        0.00020571831802352163,
        0.0034553085924716683
      ],
      "transformer": [
        0.00002671586310958713,
        0.000027614432478843333,
        0.000027624708392156846,
        0.0000376984682174931,
        0.00019164124834276805,
        0.0005733184828064617,
        0.0006453668648077884,
        0.0019133478444077305,
        0.004981647576785335
      ]
    },
    "loglog_slope_full": {
      "sumformer": 0.6230075864019684,
      "transformer": 0.9532889492170684
    },
    "loglog_slope_tail": {
      "sumformer": 0.8246567234249728,
      "transformer": 1.4093929327590728
    },
    "tail_min_n": 128
  }
} as const;

const funcs = results.functions;
type Fn = typeof funcs[number];
const names: Record<Fn, [string,string]> = {
  add_mean: ["Add the mean", "Mittelwert addieren"],
  mul_mean: ["Multiply by the mean", "Mit Mittelwert multiplizieren"],
  sin_std: ["Sine + spread", "Sinus + Streuung"],
  sin_std_prod: ["Sine × spread", "Sinus × Streuung"],
  sub_mean: ["Center the tokens", "Zentrieren"],
  tanh_meansq: ["Tanh + mean square", "Tanh + mittleres Quadrat"],
};
const formulas: Record<Fn,string> = {
  add_mean: "yᵢ = xᵢ + mean(x)",
  sub_mean: "yᵢ = xᵢ − mean(x)",
  mul_mean: "yᵢ = xᵢ · mean(x)",
  sin_std: "yᵢ = sin(xᵢ) + std(x)",
  sin_std_prod: "yᵢ = sin(xᵢ) · (1 + std(x))",
  tanh_meansq: "yᵢ = tanh(xᵢ) + ½ · mean(x²)",
};
const fmt = (v:number) => (v*100).toFixed(2)+"%";
const ms = (v:number) => (1000*v).toFixed(2);
const chartColors = ["#67e8f9", "#c4b5fd"] as const;
const panel = "rounded-2xl border border-white/10 bg-slate-950/60 p-5 sm:p-7";
const active = "border-cyan-300/50 bg-cyan-300/10 text-cyan-200";
const passive = "border-white/10 text-slate-300 hover:bg-white/5";

function CurveChart({series,selected,log,labels,description}:{series:readonly (readonly number[])[],selected:number,log:boolean,labels:readonly number[],description:string}) {
  const max = Math.max(...series.flat());
  const min = Math.min(...series.flat())*.8;
  const width=680, height=280, left=66, right=30, top=24,bottom=45;
  const w=width-left-right,h=height-top-bottom;
  const toY = (v:number) => top+h*(1-(log ? (Math.log(v)-Math.log(min))/(Math.log(max)-Math.log(min)) : v/max));
  const toX = (v:number) => left + w*(log ? Math.log(v/labels[0])/Math.log(labels[labels.length-1]/labels[0]) : (v-labels[0])/(labels[labels.length-1]-labels[0]));
  const grid=Array.from({length:5},(_,i)=> log ? min*(max/min)**(i/4) : max*i/4);
  return <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={description}>
    {grid.map((v,i)=><g key={i}><line x1={left} x2={width-right} y1={toY(v)} y2={toY(v)} stroke="#334155" strokeDasharray="4 5"/><text x={left-9} y={toY(v)+4} textAnchor="end" fill="#94a3b8" fontSize="12">{v.toFixed(v<1?2:0)}</text></g>)}
    {labels.map((v,i)=>(log||i===0||i>labels.length-4)&&<text key={v} x={toX(v)} y={height-bottom+24} textAnchor="middle" fill="#94a3b8" fontSize="12">{v}</text>)}
    <line x1={toX(labels[selected])} x2={toX(labels[selected])} y1={top} y2={height-bottom} stroke="#64748b" strokeDasharray="3 5"/>
    {series.map((values,i)=><g key={i}><polyline points={values.map((v,j)=>`${toX(labels[j])},${toY(v)}`).join(" ")} fill="none" stroke={chartColors[i]} strokeWidth="3" strokeLinejoin="round"/>{values.map((v,j)=><circle key={j} cx={toX(labels[j])} cy={toY(v)} r={j===selected?6:3} fill={chartColors[i]} stroke={j===selected?"white":"none"} strokeWidth={2}/>)}</g>)}
  </svg>
}

export default function SumformerLab() {
  const de = useLanguage()==="de";
  const t=(en:string,german:string)=>de?german:en;
  const [fn,setFn]=useState<Fn>("sin_std_prod");
  const [step,setStep]=useState(8);
  const [size,setSize]=useState(4);
  const [log,setLog]=useState(true);
  const [tokens,setTokens]=useState([1.2,-0.6,0.2,1.8]);
  const avg=tokens.reduce((s,n)=>s+n,0)/tokens.length;
  const outputs=tokens.map(n=>n+avg);
  const sf=results.approximation.sumformer[fn], tf=results.approximation.transformer[fn];
  const sfTime=results.scaling.seconds_per_step_mean.sumformer[step];
  const tfTime=results.scaling.seconds_per_step_mean.transformer[step];
  const ratio=tfTime/sfTime;
  const c=results.capacity;
  const totalMax=Math.max(c.transformer_ref_err,...c.final_err_mean);
  const models=[{name:"Sumformer",value:sf,tone:"bg-cyan-300",text:"text-cyan-300"},{name:"Transformer",value:tf,tone:"bg-violet-300",text:"text-violet-300"}];

  return <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 text-slate-100 sm:px-8">
    <Link href="/projects" className="text-sm text-cyan-300 hover:underline">← {t("All projects","Alle Projekte")}</Link>
    <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
      <div>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[.24em] text-cyan-300">{t("RESEARCH LAB / BACHELOR’S THESIS","FORSCHUNGSLABOR / BACHELORARBEIT")}</p>
        <h1 className="text-4xl font-bold leading-tight sm:text-6xl">Sumformer vs.<br/><span className="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">Transformer</span></h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">{t("What happens when every token can see every other token, versus sharing just one pooled representation? Explore Ali’s approximation and efficiency experiments with real measurements from the public research notebook.","Was passiert, wenn jedes Token alle anderen Tokens sehen kann, statt nur eine gemeinsame Repräsentation zu nutzen? Entdecken Sie Alis Experimente zur Approximation und Effizienz anhand realer Messdaten aus dem öffentlichen Forschungsnotebook.")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="/research/sumformer-bachelor-thesis.pdf" target="_blank" rel="noopener" className="rounded-lg bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">{t("Read the bachelor’s thesis (PDF)","Bachelorarbeit lesen (PDF)")} ↗</a>
          <span className="text-sm text-slate-400">{t("September 2026 · 24 pages · public reading copy","September 2026 · 24 Seiten · öffentliche Lesefassung")}</span>
        </div>
      </div>
      <div className={panel}>
        <p className="text-sm font-bold text-cyan-300">{t("THE EXPERIMENT","DAS EXPERIMENT")}</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[[6,t("functions","Funktionen")],[3,t("random seeds","Zufallsseeds")],[1200,t("training steps","Trainingsschritte")]].map(([v,label])=><div key={label} className="rounded-lg bg-white/5 p-3"><strong className="block text-2xl">{v}</strong><span className="text-xs text-slate-400">{label}</span></div>)}
        </div>
        <p className="mt-4 text-sm text-slate-400">{t("Saved PyTorch CPU results, not a live benchmark. No API or account required.","Gespeicherte PyTorch-CPU-Ergebnisse, kein Live-Benchmark. Keine API oder Anmeldung erforderlich.")}</p>
      </div>
    </div>

    <section className={panel}>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-cyan-300">01 / {t("ARCHITECTURE","ARCHITEKTUR")}</p>
          <h2 className="text-2xl">{t("A shared summary or pairwise attention?","Gemeinsame Repräsentation oder paarweise Attention?")}</h2>
          <p className="mt-3 text-slate-400">{t("Both models preserve permutation equivariance here. The Sumformer applies a token-wise function φ, adds all features and applies ψ to each token together with that sum. The Transformer uses self-attention without positional encoding.","Beide Modelle sind hier permutationsäquivariant. Der Sumformer berechnet tokenweise φ, summiert die Merkmale und wendet ψ auf jedes Token zusammen mit der Summe an. Der Transformer nutzt Self-Attention ohne Positionskodierung.")}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4"><div className="text-sm text-cyan-300">Sumformer</div><div className="mt-2 text-xl font-bold">O(n)</div><div className="mt-2 font-mono text-xs">4,449 {t("parameters","Parameter")}</div></div>
            <div className="rounded-xl border border-violet-300/20 bg-violet-300/5 p-4"><div className="text-sm text-violet-300">Transformer</div><div className="mt-2 text-xl font-bold">O(n²)</div><div className="mt-2 font-mono text-xs">8,641 {t("parameters","Parameter")}</div></div>
          </div>
          <p className="mt-3 text-xs text-slate-500">{t("Token-mixing complexity at fixed hidden width; total runtime also depends on the implementation and hardware.","Komplexität der Token-Interaktion bei fester Breite; die Gesamtlaufzeit hängt auch von Implementierung und Hardware ab.")}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-slate-900 p-4">
          <h3 className="text-lg">{t("Try permutation equivariance","Permutationsäquivarianz ausprobieren")}</h3>
          <p className="mt-2 text-xs text-slate-400">{t("Illustrative exact target, not a neural-network prediction.","Illustrative exakte Zielfunktion, keine Modellvorhersage.")}</p>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {tokens.map((n,i)=><div key={i} className="rounded border border-white/10 p-2 text-sm font-mono">{n.toFixed(1)}</div>)}
          </div>
          <div className="my-3 text-center text-sm text-slate-400">↓ mean(x) = {avg.toFixed(2)} ↓</div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {outputs.map((n,i)=><div key={i} className="rounded border border-cyan-300/30 bg-cyan-300/10 p-2 text-sm font-mono text-cyan-200">{n.toFixed(2)}</div>)}
          </div>
          <button type="button" className="mt-4 w-full rounded-lg border border-cyan-300/30 px-4 py-2 text-cyan-200 hover:bg-cyan-300/10" onClick={()=>setTokens(prev=>[prev[prev.length-1],...prev.slice(0,-1)])}>{t("Rotate token order","Token-Reihenfolge rotieren")}</button>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">{t("The mean stays unchanged while the outputs rotate with the input: f(Px) = P f(x).","Der Mittelwert bleibt gleich, die Ausgabe rotiert mit der Eingabe: f(Px) = P f(x).")}</p>
        </div>
      </div>
    </section>

    <section className={panel}>
      <p className="mb-2 text-xs font-semibold tracking-widest text-cyan-300">02 / {t("ACCURACY","GENAUIGKEIT")}</p>
      <h2 className="text-2xl">{t("Choose a target function","Zielfunktion auswählen")}</h2>
      <p className="mt-2 text-sm text-slate-400">{t("Final test relative error averaged across three training seeds. Lower is better.","Finaler relativer Testfehler, gemittelt über drei Trainingsseeds. Niedriger ist besser.")}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {funcs.map(f=><button type="button" key={f} onClick={()=>setFn(f)} aria-pressed={fn===f} className={`rounded-lg border px-3 py-2 text-sm ${fn===f?active:passive}`}>{names[f][de?1:0]}</button>)}
      </div>
      <div className="mt-5 rounded-xl bg-slate-900 p-4 font-mono text-cyan-200">{formulas[fn]}</div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {models.map(m=><div key={m.name} className="rounded-xl border border-white/10 p-4">
          <p className={`text-sm font-semibold ${m.text}`}>{m.name}</p>
          <p className="mt-2 text-3xl font-bold">{fmt(m.value.final_err_mean)}</p>
          <p className="mt-1 text-xs text-slate-400">± {fmt(m.value.final_err_std)} {t("standard deviation","Standardabweichung")}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full ${m.tone}`} style={{width:`${m.value.final_err_mean/Math.max(sf.final_err_mean,tf.final_err_mean)*100}%`}}/></div>
        </div>)}
      </div>
      <p className="mt-4 text-sm text-slate-300">{t("Constant-prediction baseline error","Fehler der konstanten Vorhersage")}: <strong>{fmt(sf.baseline_err)}</strong>. {t("Bars are relative to the larger model error for the selected target.","Balken beziehen sich auf den größeren Modellfehler der ausgewählten Funktion.")}</p>
    </section>

    <section className={panel}>
      <p className="mb-2 text-xs font-semibold tracking-widest text-cyan-300">03 / {t("SCALING","SKALIERUNG")}</p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl">{t("Grow the sequence","Sequenz vergrößern")}</h2><p className="mt-2 text-sm text-slate-400">{t("Measured CPU training step time in milliseconds, batch size 16.","Gemessene CPU-Zeit pro Trainingsschritt in Millisekunden, Batch-Größe 16.")}</p></div>
        <button type="button" aria-pressed={log} onClick={()=>setLog(!log)} className={`rounded-lg border px-3 py-2 text-sm ${log?active:passive}`}>{log?"Log-log":t("Linear axes","Lineare Achsen")} ↔</button>
      </div>
      <div className="my-4 flex flex-wrap gap-4 text-sm"><span className="text-cyan-300">● Sumformer</span><span className="text-violet-300">● Transformer</span></div>
      <CurveChart series={[results.scaling.seconds_per_step_mean.sumformer.map(x=>x*1000),results.scaling.seconds_per_step_mean.transformer.map(x=>x*1000)]} labels={results.scaling.seq_lengths} selected={step} log={log} description={t("Measured training step time by sequence length in milliseconds","Gemessene Trainingszeit pro Schritt nach Sequenzlänge in Millisekunden")}/>
      <label htmlFor="sequence-length" className="block text-sm font-semibold">{t("Sequence length","Sequenzlänge")}: {results.scaling.seq_lengths[step]} tokens</label>
      <input id="sequence-length" type="range" min="0" max="8" step="1" value={step} onChange={e=>setStep(Number(e.target.value))} className="my-3 w-full accent-cyan-300"/>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-cyan-300/5 p-4"><p className="text-xs text-cyan-300">Sumformer</p><p className="mt-1 text-2xl font-bold">{ms(sfTime)} ms</p></div>
        <div className="rounded-xl bg-violet-300/5 p-4"><p className="text-xs text-violet-300">Transformer</p><p className="mt-1 text-2xl font-bold">{ms(tfTime)} ms</p></div>
        <div className="col-span-2 rounded-xl bg-white/5 p-4 sm:col-span-1"><p className="text-xs text-slate-300">{t("Transformer / Sumformer time","Transformer- / Sumformer-Zeit")}</p><p className="mt-1 text-2xl font-bold">{ratio.toFixed(1)}×</p></div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-slate-400">{t("These are means from the saved CPU timing experiment, not guaranteed runtime. For n ≥ 128, the observed log-log slopes were 0.82 and 1.41; the asymptotic complexity refers specifically to token mixing. Model parameter counts differ, and total measured time includes forward/backward passes and the optimizer.","Dies sind Mittelwerte aus dem gespeicherten CPU-Zeitexperiment, keine garantierten Laufzeiten. Für n ≥ 128 lagen die beobachteten Log-Log-Steigungen bei 0,82 und 1,41; die asymptotische Komplexität bezieht sich auf die Token-Interaktion. Die Parameterzahlen unterscheiden sich und die gemessene Zeit umfasst Forward-/Backward-Pass und Optimierung.")}</p>
    </section>

    <section className={panel}>
      <p className="mb-2 text-xs font-semibold tracking-widest text-cyan-300">04 / {t("CAPACITY","MODELLKAPAZITÄT")}</p>
      <h2 className="text-2xl">{t("Does increasing model size close the gap?","Schließt ein größeres Modell die Lücke?")}</h2>
      <p className="mt-2 text-sm text-slate-400">sin_std_prod · {t("six Sumformer sizes, equal training steps","sechs Sumformer-Größen, gleiche Trainingsschritte")}</p>
      <div className="mt-5 space-y-3">
        {c.params.map((p,i)=><button type="button" aria-pressed={size===i} key={p} onClick={()=>setSize(i)} className={`grid w-full grid-cols-[75px_1fr_70px] items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs sm:text-sm ${size===i?active:passive}`}>
          <span>{p.toLocaleString("en-US")}</span><span className="relative block h-3 rounded bg-white/5"><span className="absolute inset-y-0 left-0 rounded bg-cyan-300" style={{width:`${c.final_err_mean[i]/totalMax*100}%`}}/><span className="absolute -bottom-1 -top-1 w-px bg-violet-300" style={{left:`${c.transformer_ref_err/totalMax*100}%`}}/></span><span className="text-right font-mono">{fmt(c.final_err_mean[i])}</span>
        </button>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs"><span className="text-cyan-300">● {t("Mean Sumformer error","Mittlerer Sumformer-Fehler")}</span><span className="text-violet-300">│ {t("Transformer reference","Transformer-Referenz")}: {fmt(c.transformer_ref_err)}</span></div>
      <div className="mt-5 rounded-xl border border-white/10 bg-slate-900 p-4">
        <p className="font-semibold">{c.params[size].toLocaleString("en-US")} {t("parameters","Parameter")} · {fmt(c.final_err_mean[size])} ± {fmt(c.final_err_std[size])}</p>
        <p className="mt-1 text-sm text-slate-400">{t("Mean training time","Mittlere Trainingszeit")}: {c.train_seconds[size].toFixed(2)} s</p>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-300">{t("The measured error improved from 13.25% to 2.21% at 17,089 parameters, then rose at the largest size. None of the tested sizes matched the Transformer’s 1.60% within 1,200 steps. The universal approximation theorem is an existence result, not a guarantee of successful finite-step optimization.","Der gemessene Fehler sank von 13,25 % auf 2,21 % bei 17.089 Parametern und stieg beim größten Modell wieder an. Keine getestete Größe erreichte die 1,60 % des Transformers innerhalb von 1.200 Schritten. Der universelle Approximationssatz ist eine Existenzaussage, keine Garantie für erfolgreiche Optimierung in endlich vielen Schritten.")}</p>
    </section>

    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-7">
      <h2 className="text-xl">{t("Reproduce the experiment","Experiment reproduzieren")}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{t("The browser demo displays the public repository’s stored results.json, with no neural network training performed in the browser. The notebook derives from the paper “Sumformer: Universal Approximation for Efficient Transformers” (Alberti, Dern, Thesing, Kutyniok, 2023).","Die Browser-Demo zeigt die gespeicherte results.json des öffentlichen Repositorys; im Browser findet kein Modelltraining statt. Das Notebook basiert auf der Arbeit „Sumformer: Universal Approximation for Efficient Transformers“ (Alberti, Dern, Thesing, Kutyniok, 2023).")}</p>
      <div className="mt-5 flex flex-wrap gap-3"><a className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-200" href="https://github.com/CoraEpiro/Sumformer-vs-Transformer" target="_blank" rel="noreferrer">{t("Source notebook (MIT)","Notebook-Quellcode (MIT)")} ↗</a><a className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10" href="https://github.com/CoraEpiro/Sumformer-vs-Transformer/blob/master/results.json" target="_blank" rel="noreferrer">{t("Raw measurements","Rohmessdaten")} ↗</a></div>
    </div>
  </main>;
}
