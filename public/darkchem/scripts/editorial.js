"use strict";
const sage = "var(--color-sage)",
  black = "var(--color-ink)";
const path = (d, c = black, t = 1, attr = "") =>
  `<path d="${d}" stroke="${c}" stroke-width="${t}" fill="none" ${attr}/>`;
const motion = '<button class="pause">Pause motion</button>';

const streams = map(seq(9), (i) => {
  const y = 42 + 24 * i,
    c = [black, dark, sage][i % 3],
    d = `M290 ${y} C390 ${y} 411 ${130 + i * 3} 505 ${130 + i * 3} S620 ${y} 710 ${y}`;
  return (
    path(d, c, 1, 'opacity=".32"') +
    path(d, c, 2, `class="flow" style="animation-delay:-${i * 0.53}s"`)
  );
});
const sheet = (x, y, a, title, art) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect width="161" height="160" fill="${paper}" stroke="${black}"/>${txt(10, 19, title, 11, "start") + art}</g>`;
const sheets =
  sheet(
    18,
    54,
    -10,
    "p. S47 · SI",
    map(
      seq(7),
      (i) =>
        line(
          9,
          30 + i * 18,
          150,
          30 + i * 18,
          ink,
          1,
          'stroke-dasharray="30 6 44 12"',
        ) +
        txt(
          12,
          44 + i * 18,
          ["nd", "trace", "0%", "a", "b", "", ""][i],
          11,
          "start",
          deep,
        ),
    ),
  ) +
  sheet(
    100,
    20,
    5,
    "Scheme S2 · Cross-page",
    path("M15 49l14-21 24 3 10 23-14 21-25-3Z", black, 2) +
      path(
        "M63 54Q96 24 119 44l-9 1m9-1-2-9",
        deep,
        1.5,
        'stroke-dasharray="4 3"',
      ) +
      txt(84, 63, "50 °C · 12 h", 12, "start"),
  ) +
  sheet(
    166,
    103,
    -5,
    "Lab Notebook p. 001",
    map(seq(9), (i) => line(8, 28 + i * 15, 152, 28 + i * 15)) +
      path(
        "M17 65l17-26 27 6 8 28-20 21-27-8Z M61 45l24-10 22 15-6 30-32-7M107 50l25-8 9 25-16 18-24-5M14 107q16-18 17 0t16-9q1 18 20 6t21 2",
        black,
        2,
      ) +
      path("M10 111l88-14M83 136a32 15 0 1 1 0 1", deep, 2) +
      txt(116, 140, "0% (SM)", 12, "middle", deep),
  );
const lens = `<g transform="rotate(12 511 141)"><ellipse cx="498" cy="141" rx="49" ry="119" fill="${dark}"/>${map(seq(8), (i) => `<ellipse cx="511" cy="141" rx="${51 - i * 6}" ry="${119 - i * 14}" fill="${paper}" stroke="${i % 2 ? dark : black}"/>`)}${dot(511, 141, 14, black, deep, 'class="breath"') + dot(515, 137, 4, paper)}</g>`;
const field =
  map(seq(9), (i) => line(710 + i * 39.5, 36, 710 + i * 39.5, 236)) +
  map(
    seq(6),
    (i) =>
      line(710, 36 + 40 * i, 1026, 36 + 40 * i) +
      map(seq(9), (j) => {
        const k = (i * 3 + j * 7) % 4;
        return dot(
          710 + j * 39.5,
          36 + 40 * i,
          5,
          [dark, sage, black, paper][k],
          k === 3 ? black : "none",
        );
      }),
  ) +
  txt(710, 262, "0% failed / racemic", 13, "start", deep) +
  line(828, 257, 926, 257) +
  txt(1026, 262, "100% selective", 13, "end");
put(
  "distill",
  svg(
    "Source pages, verification lens and structured outcomes",
    1060,
    285,
    `<defs><clipPath id="distillClip"><rect x="0" y="4" width="1060" height="277"/></clipPath></defs><g clip-path="url(#distillClip)">${streams + sheets + lens + field}</g>`,
  ) +
    `<div class="row"><span>Continuous extraction: irregular SI tables and bench sketches pass through coordinate-anchored verification into an unbiased chemical grid.</span>${motion}</div>
<div class="strip"><span>USPTO reactions <b>1.8M</b></span><span>ORD reactions <b>2.2M</b></span><span>DarkChem <b>~81.3M extrapolated</b> approaching 100M reactions</span><span>50M pages of papers &amp; SI (target)<b>10K+ lab notebooks</b></span></div>` +
    tabs("compareRaw", [
      "Main-text table vs. SI appendix",
      '<span class="long">Handwritten notebook vs. Clean DarkChem record</span><span class="short">Notebook vs. clean record</span>',
    ]) +
    `<div id="comparison"></div>`,
);
const table = (rows) =>
  `<table>${map(rows, (row) => `<tr>${map(row, (v) => `<td>${v}</td>`)}</tr>`)}</table>`;
const comparisons = [
  grid(
    `<h3>Main-text substrate scope</h3>Uniform, curated winners (illustrative)
${table([["Substrate", "Catalyst", "Yield", "|ee|"], ...["1a (Ph)", "1b (4-MeO)", "1c (4-Cl)", "1d (2-Naph)"].map((v, i) => [v, "L* (opt.)", [94, 91, 88, 95][i] + "%", [96, 94, 92, 97][i] + "%"])])}
<div class="note">Single optimized catalyst, uniform format, almost zero failures (0.38% below 20% yield).</div>`,
    `<h3>SI optimization &amp; control appendix</h3>Irregular layout, failure-rich (illustrative)
<div class="facsimile"><small>Table S4 (p. S19) · Ligand structures drawn separately on p. S4 (Scheme S1)</small>
<div>entry 1, L3a (p. S4), toluene, 25 °C, trace (&lt;5%), n.d.</div>
<div>entry 4, L6bᵃ, DCE, 50 °C, 24 h, 11% (NMR), 54:46 er</div>
<div>entry 7, L9 (see Fig. S2), THF, 0% (no conv.), n.a.</div>
<div>entry 12, no ligand (ctrl)ᵇ, DCE, complex mix, rac.</div>
<small>ᵃ Internal standard (1,3,5-trimethoxybenzene). ᵇ Recovered starting material.</small></div>
<div class="dark">Non-standard pages, mixed units (trace, n.d., er, NMR), and 93.9% of all &lt;50% |ee| outcomes.</div>`,
    "compare-grid",
  ),
  grid(
    `<h3>Raw handwritten bench notebook</h3><img class="compare-photo" src="assets/p001.png" alt="Handwritten steroid silyl enol ether bench sketch">Archival notebook p. 001 (82% isolated yield)`,
    `<h3>Clean DarkChem structured record</h3>159 schema fields${table([
      ["Entity", names[0]],
      ["Expanded SMILES", D.ocsrMeta[names[0]].value],
      ["Shorthand resolved", "OTms expanded to -OSi(CH₃)₃"],
      [
        "Graph verification",
        "Coordinate-anchored · Valence &amp; rings passed",
      ],
      ["Measured outcome", "82% isolated yield · explicit numeric value"],
      ["Provenance", "Archival lab notebook p. 001 (de-identified)"],
    ])}Every sketch, shorthand label, and outcome is normalized into the same queryable schema.`,
    "compare-grid",
  ),
];
bind("compareRaw", (i) => put("comparison", comparisons[i]));
for (const button of $("#compareRaw").children) {
  button.setAttribute(
    "aria-label",
    (button.querySelector(".long") || button).textContent,
  );
}
function tetra(x, sign) {
  return `<g transform="translate(${x} 113) scale(${sign} 1)">
<path fill="${stone}" d="M-12-81L-79 43 69 58Z"/><path fill="${sage}" opacity=".36" d="M-12-81L37-23 69 58Z"/>
${path("M-12-81L-79 43 69 58 -12-81 37-23 69 58", ink) + path("M-79 43L37-23M0 0L37-23", ink, 1.5, 'stroke-dasharray="4 4"') + path("M-12-81L0 0 69 58", black, 3)}
<path fill="${black}" d="M0 0L-74 51 -84 35Z"/>
${dot(0, 0, 11, black) + dot(-12, -81, 16, dark) + dot(-79, 43, 13, sage) + dot(69, 58, 10, paper, black) + dot(37, -23, 7, black)}</g>`;
}
const landmarks = [0, 0.65, 1.03, 1.74, 3.14];
const eeAt = (g) => 100 * Math.tanh(g / 1.184);
put(
  "balance",
  grid(
    svg(
      "Mirror-image tetrahedra",
      480,
      240,
      tetra(117, 1) +
        tetra(363, -1) +
        line(
          240,
          9,
          240,
          225,
          sage,
          2,
          'class="axisPulse" stroke-dasharray="5 4"',
        ) +
        txt(117, 219, "(R)", 18) +
        txt(363, 219, "(S)", 18),
    ) +
      '<div class="strip"><span>Thermal motion<b>RT = 0.59 kcal/mol</b></span><span>Hydrogen bond<b>~4 kcal/mol</b></span><span>C-C bond<b>~85 kcal/mol</b></span></div>' +
      svg(
        "Energy scale, 1 kcal/mol against 85",
        480,
        56,
        rect(0, 8, 476, 6, stone) +
          rect(0, 8, 22.4, 6, sage) +
          rect(0, 5, 5.6, 12, dark) +
          line(3.3, 2, 3.3, 20, black) +
          txt(2, 46, "1 kcal/mol", 15, "start"),
      ),
    svg(
      "Balance and Eyring selectivity curve at 298 K",
      480,
      240,
      `<path fill="${stone}" d="M65 184L114 105 163 184Z"/><g id="beam">${path("M9 105H219", black, 4) + dot(20, 87, 16, dark) + dot(208, 87, 16, sage)}</g>` +
        dot(114, 105, 6, paper, black) +
        line(267, 184, 469, 184) +
        line(267, 184, 267, 28) +
        curve(
          seq(161).map((i) => [267 + i * 1.25, 184 - eeAt(i / 50) * 1.5]),
          blue,
          2.5,
        ) +
        txt(265, 20, "100% ee", 13) +
        txt(367, 213, "Energy gap (kcal/mol)", 14) +
        txt(267, 198, "0", 12) +
        txt(467, 198, "3.2", 12) +
        dot(267, 184, 6, dark, black, 'id="balanceDot"'),
    ) +
      '<output id="gapValue" for="gap"></output><input id="gap" aria-label="Energy gap in kcal/mol" type="range" min="0" max="3.2" step="any" value="1.03">' +
      tabs(
        "preset",
        landmarks.map((g, i) => [0, 50, 70, 90, 99][i] + "% ee"),
      ),
  ) + motion,
);
function tipBalance(g) {
  $("#gap").value = g;
  $("#beam").style.transform = `rotate(${-g * 10}deg)`;
  $("#balanceDot").style.transform =
    `translate(${g * 62.5}px,${-eeAt(g) * 1.5}px)`;
  put(
    "gapValue",
    g.toFixed(2) + " kcal/mol   ≈   " + Math.round(eeAt(g)) + "% ee",
  );
  [...$("#preset").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", landmarks[i] === g),
  );
}
bind("preset", (i) => tipBalance(landmarks[i]));
tipBalance(1.03);
$("#gap").oninput = (e) => tipBalance(+e.target.value);
$("#mirror").insertAdjacentHTML("afterend", motion);
document.querySelectorAll("#stages button:not(:last-child)").forEach((b, i) => {
  b.insertAdjacentHTML(
    "beforeend",
    `<svg class="signal" viewBox="0 0 30 14" aria-hidden="true">${path("M1 7H28M22 1L28 7 22 13", ink) + path("M1 7H28", blue, 3, `style="animation-delay:${i}s"`)}</svg>`,
  );
});
document.querySelectorAll(".pause").forEach((b) => {
  b.onclick = () => {
    b.textContent = b
      .closest("#distill,#gate,#balance,#chain")
      .classList.toggle("paused")
      ? "Resume motion"
      : "Pause motion";
  };
});
const auditSteps = [
  ["175,839", "Full catalysis corpus", "1,082 papers"],
  ["39,202", "Quantitative chiral rows", "61.3% SI"],
  ["38,982", "Deduplicated", "chiral records"],
  ["32,374", "Quality-controlled", "pretraining · 633 papers"],
];
$("#scaling").insertAdjacentHTML(
  "afterbegin",
  `<div id="audit-funnel" class="scroll"><h3>Anti-leakage audit and evaluation firewalls</h3>${svg(
    "From 175,839 rows to two evaluation splits",
    1060,
    112,
    map(auditSteps, ([n, a, b], i) => {
      const x = 85 + i * 180;
      return (
        txt(x, 40, n, 25, "middle", i === 3 ? blue : ink) +
        txt(x, 64, a, 14) +
        txt(x, 83, b, 14) +
        (i === 3
          ? path(
              "M691 32H719M719 19V70M719 19H744l-7-5m7 5-7 5M719 70H744l-7-5m7 5-7 5",
            )
          : path(`M${x + 56} 32h68l-7-5m7 5-7 5`))
      );
    }) +
      txt(754, 25, "28,133", 20, "start", blue) +
      txt(754, 45, "Paper-isolated split (zero shared papers)", 14, "start") +
      txt(754, 76, "9,098", 20, "start", blue) +
      txt(754, 96, "Scaffold-disjoint split (&lt;0.50 Tanimoto)", 14, "start"),
  )}<div class="audit-compact">
    ${map(auditSteps, ([n, a, b]) => `<div><b>${n}</b> ${a}, ${b}</div>`)}
    <div><b>28,133</b> Paper-isolated split (zero shared papers)</div>
    <div><b>9,098</b> Scaffold-disjoint split (&lt;0.50 Tanimoto)</div>
  </div></div>`,
);
Viewers.scaling(scalingSeries);
const namesById = {
  "IRL-17": "MeO-BIPHEP (DTBM)",
  "AI-10": "NeoPHOX Ph₂ (L10)",
  "AI-13": "Piperidinyl P,N (L13)",
  "NI-03": "BINAP",
  "NI-04": "Xyl-BINAP",
  "NI-07": "DIOP",
  "ION-07": "SEGPHOS (DCM)",
  "IRL-20": "TunePhos (DTBM)",
  "AI-16": "Biphenyl P,N Ph₂ (L16, Champion Hit)",
};
const structure = (k) => D.svg[k];
// The report supplies uncalibrated scores. Keep the six example decisions
// from the notebook separate from both the scores and the observed yields.
const notebookModels = [
  ["EE-Net", "DarkChem"],
  ["DRFP", "DRFP-2048"],
  ["Chiral Morgan", "Chiral Morgan"],
  ["Uni-Mol2", "Uni-Mol2 3D"],
  ["Reaction-BERT", "Reaction-BERT"],
  ["2D GNN", "Pereira 2D", "Pereira 2D GNN"],
];
const blindRejects = new Set(["NI-03", "NI-04", "NI-07"]);
function triage(k, index) {
  const { calls, y, system } = D.wells[k],
    active = y > 0;
  return `<tr style="--index:${index}"><th scope="row"><div class="catalyst">${structure(k)}<span>${k} · ${system}<br><b>${namesById[k]}</b></span></div></th>
 <td><button class="unseal mini-unseal" aria-controls="trial-${k}" aria-label="Reveal ${namesById[k]} outcome">Reveal</button>
 <b class="result truth ${active ? "blue" : "dark"}" id="trial-${k}" tabindex="-1">${active ? "Active" : "Dead"} · ${y}%</b></td>
 ${map(notebookModels, ([name, key], i) => {
   const p = calls[key].match(/P=([0-9.]+)/)[1],
     reject = !i && blindRejects.has(k);
   const call = reject ? "No rxn" : "Active",
     result = reject ? "Correct" : active ? "Hit" : "False alarm";
   return `<td class="model-call" title="${name} · P = ${p}"><span class="model-label">${name}</span><span class="blind">${call}</span><span class="verdict ${!i ? "blue" : active ? "hit" : "dark"}">${call} · ${result}</span></td>`;
 })}</tr>`;
}
function predictions(v) {
  return notebookModels.map(([name, key], i) => [
    name,
    i ? Number(v.calls[key].match(/\(([0-9.]+)\)/)[1]) : v.pred_ddg,
  ]);
}
function errorBars(rows, measured) {
  const overview = measured == null,
    reference = overview ? 0.21 : measured;
  const guide = overview
    ? "Constant-zero baseline (0.21)"
    : `Zero-pred error (= |Measured|) · ${reference.toFixed(2)}`;
  const pct = (v) => (100 * v) / 2.4 + "%";
  return `<div class="errorBars ${overview ? "overview" : ""}">
  <div class="guides">≤ 0.64 kcal/mol (±RT${overview ? " at 50 °C" : ""}) <span>1.00 kcal/mol · chemical accuracy</span> <b>${guide}</b></div>
  <div class="barGrid" style="--reference:${pct(reference)}">
  ${map(rows, ([name, value], i) => {
    const error = overview
      ? value
      : Number(Math.abs(value - measured).toFixed(6));
    return `<div data-point="${i}" aria-label="${name} · ${(Math.round((error + Number.EPSILON) * 100) / 100).toFixed(2)} kcal/mol" tabindex="0" style="--index:${i}" class="barRow ${i ? "" : "blue"}"><span>${name}</span><div class="track"><div class="bar" style="width:${pct(error)}"><i class="barTip"></i></div></div><span>${(Math.round((error + Number.EPSILON) * 100) / 100).toFixed(2)}${overview ? "" : ` (pred ${value.toFixed(2)})`}</span></div>`;
  })}
  <div class="barAxis"><span>0.0</span><span>1.2</span><span>2.4</span></div>
  </div></div>`;
}
function predictionChart(v) {
  return `<b>|Predicted − Measured| (kcal/mol · lower is better)</b>${errorBars(predictions(v), v.true_ddg)}`;
}
const notebookMAE = notebookModels
  .map(([name, key, label = key]) => ({
    name,
    mae: D.b62_mae.find((row) => row.label === label).mae,
  }))
  .sort((a, b) => a.mae - b.mae);
function calibration() {
  return `<div id="calibration-overview"><h4>Mean absolute error · 11 active hits (kcal/mol · lower is better)</h4>
 ${errorBars(notebookMAE.map((r) => [r.name, r.mae]))}
 <p>EE-Net averaged 0.27 kcal/mol. Predicting zero for every ligand gave 0.21. The five unsigned baselines shown here averaged 1.24 to 1.76 kcal/mol, compared with 0.89 to 1.76 across all 11.</p></div>`;
}
function record(k, i) {
  const v = D.wells[k],
    { ee, y, true_ddg: m, pred_ddg: p, system } = v;

  return `<article class="energy-entry">
    <div><h4>0${i + 1}. ${namesById[k]}</h4>
      <small>${k} · ${system}</small>${structure(k)}
      <div>Blind EE-Net: <b class="blue mark">${p.toFixed(2)} kcal/mol</b> (${Math.round(v.pred_ee)}% |ee|)</div>
      <div class="measurement">Wet-Lab: <b class="mark">${m.toFixed(2)} kcal/mol</b> (${ee > 0 ? "+" : ""}${ee}% ee · ${y}% conv.)</div>
    </div>
    <div class="chart-space">
      <button class="unseal" aria-controls="energy-${k}">Reveal measured |ΔΔG‡|</button>
      <div id="energy-${k}" class="result" tabindex="-1">${predictionChart(v)}
      ${k === "IRL-20" ? '<div class="note">EE-Net error 0.22 kcal/mol, within ±RT. Five baseline errors span 1.27 to 2.00 kcal/mol (5.9× to 9.3× larger).</div>' : ""}
      </div>
    </div>
  </article>`;
}
const notebook = `<h3>Part A · Will this catalyst react?</h3>
<p>Six representative held-out wells from the 50-well isothermal strict-OOD benchmark at 50 °C (the standardized evaluation subset of the 88 total bench runs: 11 active, 39 inactive; overall EE-Net AUROC 0.90). <span class="live-only">Unseal rows to compare each blind call with the wet-lab outcome.</span></p>
<div class="scroll"><table class="triage-matrix">
<thead><tr><th scope="col">Catalyst</th><th scope="col">Wet lab</th>${map(notebookModels, ([name]) => `<th scope="col">${name}</th>`)}</tr></thead>
<tbody>${map(["IRL-17", "AI-10", "AI-13", "NI-03", "NI-04", "NI-07"], triage)}</tbody>
</table></div>
<div class="scorecard"><b class="blue">EE-Net scored 6/6 correct, no false alarms</b><span>Five baselines scored 3/6 · 3/3 false alarms (P = 0.96 to 1.00)</span></div>
<h3>Part B · Free-energy calibration</h3>${calibration()}
<p>Compare each prediction with the measured magnitude. Shading marks ±RT. Absolute differences use values before rounding.</p>
${map(["AI-13", "IRL-17", "AI-10", "ION-07", "IRL-20"], record)}`;
const benchmark = map(D.b62_auroc, ({ label, auroc, is_dc, display }) => {
  const { mae, ee_mae } = D.b62_mae.find((row) => row.label === label);
  return `<tr${is_dc ? ' class="best"' : ""}><th scope="row">${display || modelName({ label, is_dc })}</th>
    <td>${auroc.toFixed(2)}</td><td>${mae.toFixed(2)}</td><td>${ee_mae.toFixed(1)}%</td></tr>`;
});
const hits = Object.entries(D.wells).filter(([, v]) => v.ee != null);
put(
  "drug",
  `<div class="meta"><span>Study: Upadacitinib chiral intermediate</span><span>Conditions: 5 MPa H₂, 50 °C</span><span>Mode: Zero-shot (k = 0)</span></div>
<div class="scheme"><div>Substrate${D.svg.Substrate}</div><div>Asymmetric hydrogenation${svg("Hydrogenation", 180, 30, path("M5 15H175L164 9M175 15L164 21", black, 1.6))}</div><div>(3S,4R) product${D.svg.Product}</div></div>
<div class="outcomes">${rectBar()}</div>
<div class="row"><button id="all">Reveal all wet-lab results</button><button id="reset">Reset to predictions</button><output id="counter" aria-live="polite"></output></div>
${notebook}
<details id="ledger"><summary>View full 50-well benchmark &amp; all 11 active hits</summary>
<h3>Isothermal 50 °C screen (50 wells)</h3>
<p>11 active, 39 inactive. EE-Net had the highest activity ranking point estimate, AUROC 0.90 (95% CI 0.80 to 0.97), overlapping DRFP (Reaction Fingerprints) at 0.87. The 2D GNN (Reaction) scored 0.84 and Uni-Mol 3D scored 0.26.</p>
<p>Across the hits, EE-Net’s signed head had a mean absolute error of 0.27 kcal/mol (18.6% |ee| MAE). Unsigned models predicted 60% to 95% |ee| for most hits and missed by 0.89 to 1.76 kcal/mol. Signed controls scored 0.18 to 0.21 and constant-zero scored 0.21 kcal/mol.</p>
<div class="scroll"><table class="benchmark"><thead><tr><th>Model</th><th>Activity AUROC</th><th>|ΔΔG‡| MAE (kcal/mol)</th><th>|ee| MAE</th></tr></thead><tbody>${benchmark}</tbody></table></div>
<details><summary>All 50 wells</summary><div class="scroll"><table id="wells"><thead><tr><th>Well</th><th>System</th><th>Activity score</th><th>Observed</th></tr></thead><tbody>${map(Object.entries(D.wells), ([id, v]) => `<tr><td>${id}</td><td>${v.system}</td><td>${v.calls.DarkChem.split(" ")[0]}</td><td>${v.ee != null ? "Active" : "Inactive"}</td></tr>`)}</tbody></table></div></details>
<h3>All 11 active hits</h3>
<div class="scroll"><table class="hits"><thead><tr><th>Ligand</th><th>System</th><th>EE-Net |ee|</th><th>EE-Net |ΔΔG‡|</th><th>Conversion</th><th>Measured ee</th><th>Measured |ΔΔG‡|</th></tr></thead><tbody>
${map(hits, ([k, v]) => {
  const label =
    namesById[k] ||
    v.label
      .slice(v.label.indexOf("(") + 1, -1)
      .replace("MeO-BIPHEP DTBM", "MeO-BIPHEP (DTBM)");
  return `<tr><td><details><summary>${k} · ${label}</summary>${structure(k)}</details></td><td>${v.system}</td><td>${v.pred_ee.toFixed(1)}%</td><td>${v.pred_ddg.toFixed(2)}</td><td>${v.y}%</td><td>${v.ee}%</td><td>${v.true_ddg.toFixed(2)}</td></tr>`;
})}</tbody></table></div></details>`,
);
function rectBar() {
  return (
    svg(
      "88 runs",
      880,
      10,
      rect(0, 0, 490, 10, dark) +
        rect(490, 0, 280, 10, stone) +
        rect(770, 0, 110, 10, black),
    ) +
    "<span>88 runs</span><span>49 explicit 0% yield</span><span>28 blank, undetected or side reactions</span><span>11 active hits</span>"
  );
}
const seals = [...document.querySelectorAll(".unseal")];
function reveal(button, state) {
  button.closest("tr,article").classList.toggle("scored", state);
}
function countReveals() {
  $("#counter").textContent =
    `${seals.filter((b) => b.closest("tr,article").classList.contains("scored")).length} / ${seals.length} bench entries revealed`;
}
seals.forEach((button) => {
  button.onclick = () => {
    reveal(button, true);
    countReveals();
    button.nextElementSibling.focus({ preventScroll: true });
  };
});
$("#all").onclick = () => {
  seals.forEach((button) => reveal(button, true));
  countReveals();
};
$("#reset").onclick = () => {
  seals.forEach((button) => reveal(button, false));

  countReveals();
};
countReveals();

(() => {
  const strokes = new IntersectionObserver((entries) =>
    entries.forEach((e) =>
      e.target.classList.toggle("drawn", e.isIntersecting),
    ),
  );
  function watch() {
    document.querySelectorAll(".mark").forEach((m, i) => {
      m.classList.remove("mark--1", "mark--2", "mark--3");
      m.classList.add("mark--" + ((i % 3) + 1));
      strokes.observe(m);
    });
  }
  watch();
  for (let id of ["elr", "fields"])
    new MutationObserver(watch).observe($("#" + id), { childList: true });
  const tip = document.createElement("div");
  tip.id = "pointTip";
  tip.hidden = true;
  tip.role = "tooltip";
  document.body.append(tip);
  for (let el of document.querySelectorAll(
    "#scale rect,#atlas rect,.domains>div,#hero path,#ocsr-bars rect,#scalePlot,#slivers>div,#hand button,#fields .field",
  )) {
    el.dataset.point = el.dataset.link || "value";
    const title = el.querySelector("title");
    el.dataset.tip =
      title?.textContent ||
      el.getAttribute("aria-label") ||
      el.textContent.trim() ||
      el.previousElementSibling?.textContent ||
      "Outcome density";
    title?.remove();
  }
  $("#hero path").dataset.tip = "Main-text scopes · median 92% |ee|";
  $("#hero .rise path").dataset.tip = "SI tables and lab notebooks";
  let pinned, active, group;
  function clear() {
    group
      ?.querySelectorAll(".pointActive,.pointDim")
      .forEach((n) => n.classList.remove("pointActive", "pointDim"));
    active = null;
    tip.hidden = true;
  }
  function show(el, e) {
    if (pinned && el !== pinned) return;
    if (active !== el) {
      clear();
      if (!el) return;
      active = el;
      group =
        el.closest("#llms,#mech,#si,#lab") ||
        el.closest(".barGrid,svg,tbody,#mosaic,.domains,.assembly") ||
        el.parentNode;
      for (let n of group.querySelectorAll("[data-point]")) {
        let same =
          n === el ||
          (["llms", "mech", "si", "lab"].includes(group.id) &&
            n.dataset.point === el.dataset.point);
        n.classList.add(same ? "pointActive" : "pointDim");
      }
      if (group.id === "llms") modelReadout(+el.dataset.point);
    }
    if (!el || (el.closest("#mosaic") && $("#inspector").open)) return;
    tip.textContent = (
      el.getAttribute("aria-label") ||
      el.dataset.tip ||
      el.innerText ||
      el.dataset.point
    ).slice(0, 135);
    tip.hidden = false;
    const r = el.getBoundingClientRect(),
      x = e.clientX || r.left,
      y = e.clientY || r.top;
    tip.style.transform = `translate(${Math.max(4, Math.min(innerWidth - tip.offsetWidth - 6, x + 14))}px,${y > tip.offsetHeight + 20 ? y - tip.offsetHeight - 10 : y + 12}px)`;
  }
  const hit = (e) => e.target.closest?.("[data-point]");
  for (let event of ["pointermove", "focusin"])
    document.addEventListener(event, (e) => show(hit(e), e));
  document.addEventListener("pointerout", (e) => {
    if (!pinned && !e.relatedTarget) clear();
  });
  function unpin() {
    group
      ?.querySelectorAll("[data-point][aria-pressed=true]")
      .forEach((el) => el.setAttribute("aria-pressed", "false"));
    pinned = null;
    clear();
  }
  document.addEventListener("click", (e) => {
    const el = hit(e),
      off = el === pinned;
    unpin();
    if (!off && el?.isConnected && !el.closest("#mosaic")) {
      show(el, e);
      pinned = el;
      group
        .querySelectorAll(".pointActive")
        .forEach((n) => n.setAttribute("aria-pressed", "true"));
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") unpin();
    if (
      hit(e) &&
      !e.target.closest("button") &&
      ["Enter", " "].includes(e.key)
    ) {
      e.preventDefault();
      hit(e).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  });
  addEventListener("scroll", unpin, { passive: true });
})();
