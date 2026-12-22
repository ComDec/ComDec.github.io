"use strict";
const sage = "var(--color-sage)",
  black = "var(--color-ink)";
const path = (d, c = black, t = 1, attr = "") =>
  `<path d="${d}" stroke="${c}" stroke-width="${t}" fill="none" ${attr}/>`;
const motion = `<button class="pause">${scaleCopy.pauseMotion}</button>`;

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
    scaleCopy.sheet1,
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
    scaleCopy.sheet2,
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
    115,
    -5,
    scaleCopy.sheet3,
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
  txt(710, 262, scaleCopy.gridLow, 13, "start", deep) +
  line(828, 257, 926, 257) +
  txt(1026, 262, scaleCopy.gridHigh, 13, "end");
put(
  "distill",
  svg(
    scaleCopy.distillAria,
    1060,
    285,
    `<defs><clipPath id="distillClip"><rect x="0" y="4" width="1060" height="277"/></clipPath></defs><g clip-path="url(#distillClip)">${streams + sheets + lens + field}</g>`,
  ) +
    `<div class="row"><span>${scaleCopy.distillRow}</span>${motion}</div>
<div class="strip">${map([scaleCopy.strip1, scaleCopy.strip2, scaleCopy.strip3, scaleCopy.strip4], (x) => `<span>${x}</span>`)}</div>` +
    tabs("compareRaw", [
      scaleCopy.tabCompare1,
      `<span class="long">${scaleCopy.tabCompare2Long}</span><span class="short">${scaleCopy.tabCompare2Short}</span>`,
    ]) +
    `<div id="comparison"></div>`,
);
const table = (rows) =>
  `<table>${map(rows, (row) => `<tr>${map(row, (v) => `<td>${v}</td>`)}</tr>`)}</table>`;
const comparisons = [
  grid(
    `<h3>${scaleCopy.comp1LeftTitle}</h3>${scaleCopy.comp1LeftSub}
${table([scaleCopy.comp1Headers, ...["1a (Ph)", "1b (4-MeO)", "1c (4-Cl)", "1d (2-Naph)"].map((v, i) => [v, "L* (opt.)", [94, 91, 88, 95][i] + "%", [96, 94, 92, 97][i] + "%"])])}
<div class="note">${scaleCopy.comp1LeftNote}</div>`,
    `<h3>${scaleCopy.comp1RightTitle}</h3>${scaleCopy.comp1RightSub}
<div class="facsimile"><small>${scaleCopy.comp1FacHeader}</small>
<div>1 · L3a (S4) · C₆H₅CH₃ · 25 °C · trace (&lt;5%) · n.d.</div>
<div>4 · L6bᵃ · DCE · 50 °C · 24 h · 11% (NMR) · 54:46 er</div>
<div>7 · L9 (S2) · THF · 0% · n.a.</div>
<div>12 · ∅ᵇ · DCE · rac.</div>
<small>${scaleCopy.comp1FacFoot}</small></div>
<div class="dark">${scaleCopy.comp1RightNote}</div>`,
    "compare-grid",
  ),
  grid(
    `<h3>${scaleCopy.comp2LeftTitle}</h3><img class="compare-photo" src="${BASE}assets/p001.png" alt="${scaleCopy.comp2LeftAlt}"><div>${scaleCopy.comp2LeftSub}</div>`,
    `<h3>${scaleCopy.comp2RightTitle}</h3>${scaleCopy.comp2RightSub}${table(scaleCopy.comp2Rows.map((row) => row.map((cell) => (cell === "SMILES_PLACEHOLDER" ? D.ocsrMeta[names[0]].value : cell))))}<div>${scaleCopy.comp2RightFoot}</div>`,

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
      netCopy.balanceCaption,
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
      `<div class="strip">${netCopy.balanceStrip}</div>` +
      svg(
        IS_ZH ? "能量尺度：1 与 85 kcal/mol 对比" : "Energy scale, 1 kcal/mol against 85",
        480,
        56,
        rect(0, 8, 476, 6, stone) +
          rect(0, 8, 22.4, 6, sage) +
          rect(0, 5, 5.6, 12, dark) +
          line(3.3, 2, 3.3, 20, black) +
          txt(2, 46, "1 kcal/mol", 15, "start"),
      ),
    svg(
      IS_ZH ? "298 K 天平与 Eyring 选择性曲线" : "Balance and Eyring selectivity curve at 298 K",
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
        txt(367, 213, netCopy.energyAxis, 14) +
        txt(267, 198, "0", 12) +
        txt(467, 198, "3.2", 12) +
        dot(267, 184, 6, dark, black, 'id="balanceDot"'),
    ) +
      `<output id="gapValue" for="gap"></output><input id="gap" aria-label="${netCopy.gapAria}" type="range" min="0" max="3.2" step="any" value="1.03">` +
      tabs(
        "preset",
        landmarks.map((g, i) => [0, 50, 70, 90, 99][i] + "% ee"),
      ),
  ) + motion,
);
function tipBalance(g, preset = false) {
  const parts = [$("#beam"), $("#balanceDot")];
  const animate = preset && !reduced.matches;
  const start = animate && parts.map(el => getComputedStyle(el).transform);
  const previous = +$("#gap").value;
  for (const el of parts) el.getAnimations().forEach(a => a.cancel());
  $("#gap").value = g;
  $("#beam").style.transform = `rotate(${-g * 10}deg)`;
  $("#balanceDot").style.transform =
    `translate(${g * 62.5}px,${-eeAt(g) * 1.5}px)`;
  if (animate && previous !== g) {
    const peak = g + (g - previous) * .018;
    const overshoot = [`rotate(${-peak * 10}deg)`,
      `translate(${peak * 62.5}px,${-eeAt(peak) * 1.5}px)`];
    const easing = getComputedStyle(document.documentElement).getPropertyValue("--unfold").trim();
    parts.forEach((el, i) => el.animate([
      { transform: start[i], easing },
      { transform: overshoot[i], offset: .73, easing },
      { transform: el.style.transform },
    ], 510));
  }
  put(
    "gapValue",
    g.toFixed(2) + " kcal/mol   ≈   " + Math.round(eeAt(g)) + "% ee",
  );
  [...$("#preset").children].forEach((b, i) =>
    b.setAttribute("aria-pressed", landmarks[i] === g),
  );
}
bind("preset", (i, clicked) => tipBalance(landmarks[i], clicked));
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
      ? scaleCopy.resumeMotion
      : scaleCopy.pauseMotion;
  };
});
const auditSteps = netCopy.auditSteps;

$("#scaling").insertAdjacentHTML(
  "afterbegin",
  `<div id="audit-funnel" class="scroll"><h3>${netCopy.auditH3}</h3>${svg(
    netCopy.auditAria,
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
      txt(754, 45, netCopy.auditSplit1, 12.5, "start") +
      txt(754, 76, "9,098", 20, "start", blue) +
      txt(754, 96, netCopy.auditSplit2, 12.5, "start"),
  )}<div class="audit-compact">
    ${map(auditSteps, ([n, a, b]) => `<div><b>${n}</b> ${a}, ${b}</div>`)}
    <div><b>28,133</b> ${netCopy.auditSplit1}</div>
    <div><b>9,098</b> ${netCopy.auditSplit2}</div>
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
 <td><span class="blind pending" aria-hidden="true">···</span>
 <b class="result truth ${active ? "blue" : "dark"}" id="trial-${k}" tabindex="-1">${active ? drugCopy.active : drugCopy.dead} · ${y}%</b></td>
 ${map(notebookModels, ([name, key], i) => {
   const p = calls[key].match(/P=([0-9.]+)/)[1],
     reject = !i && blindRejects.has(k);
   const call = reject ? drugCopy.noRxn : drugCopy.active,
     result = reject
       ? drugCopy.correct
       : active
         ? drugCopy.hit
         : drugCopy.falseAlarm;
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
  const overview = measured == null;

  const pct = (v) => (100 * v) / 2.4 + "%";
  return `<div class="errorBars ${overview ? "overview" : ""}">
<div class="guides">${fmt(drugCopy.guideText, { at50: overview ? drugCopy.at50 : "" })}</div>
  <div class="barGrid">
  ${map(rows, ([name, value], i) => {
    const error = overview
      ? value
      : Number(Math.abs(value - measured).toFixed(6));
    return `<div data-point="${i}" aria-label="${name} · ${(Math.round((error + Number.EPSILON) * 100) / 100).toFixed(2)} kcal/mol" tabindex="0" style="--index:${i}" class="barRow ${i ? "" : "blue"}"><span>${name}</span><div class="track"><div class="bar" style="width:${pct(error)}"><i class="barTip"></i></div></div><span>${(Math.round((error + Number.EPSILON) * 100) / 100).toFixed(2)}${overview ? "" : fmt(drugCopy.predTag, { v: value.toFixed(2) })}</span></div>`;
  })}
  <div class="barAxis"><span>0.0</span><span>1.2</span><span>2.4</span></div>
  </div></div>`;
}
function predictionChart(v) {
  return `<b>${drugCopy.errChartTitle}</b>${errorBars(predictions(v), v.true_ddg)}`;
}
const notebookMAE = notebookModels
  .map(([name, key, label = key]) => ({
    name,
    mae: D.b62_mae.find((row) => row.label === label).mae,
  }))
  .sort((a, b) => a.mae - b.mae);
function calibration() {
  return `<div id="calibration-overview"><h4>${drugCopy.calH4}</h4>
 ${errorBars(notebookMAE.map((r) => [r.name, r.mae]))}
 <p>${drugCopy.calP}</p></div>`;
}
function record(k, i) {
  const v = D.wells[k],
    { ee, y, true_ddg: m, pred_ddg: p, system } = v;

  return `<article class="energy-entry">
    <div><h4>0${i + 1}. ${namesById[k]}</h4>
      <small>${k} · ${system}</small><div class="ligand-frame">${structure(k)}</div>
      <div>${drugCopy.blindLabel} <b class="blue mark">${p.toFixed(2)} kcal/mol</b> (${Math.round(v.pred_ee)}% |ee|)</div>
      <div class="measurement">${drugCopy.wetLabel} <b class="mark">${m.toFixed(2)} kcal/mol</b> (${ee > 0 ? "+" : ""}${ee}% ee · ${y}% ${drugCopy.conv})</div>
    </div>
    <div class="chart-space">
      <div id="energy-${k}" class="result" tabindex="-1">${predictionChart(v)}
${k === "IRL-20" ? `<div class="note">${drugCopy.irl20Note}</div>` : ""}
      </div>
    </div>
  </article>`;
}
const notebook = `<h3>${drugCopy.partAH3}</h3>
<p>${drugCopy.partAP}</p>
<div class="scroll"><table class="triage-matrix">
<thead><tr><th scope="col">${drugCopy.colCatalyst}</th><th scope="col">${drugCopy.colWetLab}</th>${map(notebookModels, ([name]) => `<th scope="col">${name}</th>`)}</tr></thead>
<tbody>${map(["IRL-17", "AI-10", "AI-13", "NI-03", "NI-04", "NI-07"], triage)}</tbody>
</table></div>
<div class="scorecard"><b class="blue">${drugCopy.scorecardLeft}</b><span>${drugCopy.scorecardRight}</span></div>
<h3>${drugCopy.partBH3}</h3>${calibration()}
<p>${drugCopy.partBP}</p>
${map(["AI-13", "IRL-17", "AI-10", "ION-07", "IRL-20"], record)}`;
const benchmark = map(D.b62_auroc, ({ label, auroc, is_dc, display }) => {
  const { mae, ee_mae } = D.b62_mae.find((row) => row.label === label);
  return `<tr${is_dc ? ' class="best"' : ""}><th scope="row">${localizedModel(display) || modelName({ label, is_dc })}</th>
    <td>${auroc.toFixed(2)}</td><td>${mae.toFixed(2)}</td><td>${ee_mae.toFixed(1)}%</td></tr>`;
});
put(
  "drug",
  `<div class="meta"><span>${drugCopy.meta1}</span><span>${drugCopy.meta2}</span><span>${drugCopy.meta3}</span></div>
<div class="scheme"><div>${drugCopy.substrate}${D.svg.Substrate}</div><div>${drugCopy.reactionLabel}${svg(drugCopy.reactionLabel, 180, 30, path("M5 15H175L 164 9M175 15L 164 21", black, 1.6))}</div><div>${drugCopy.product}${D.svg.Product}</div></div>
<div class="outcomes">${rectBar()}</div>
<div class="row bench-tools"><button id="replay">${drugCopy.revealAll}</button><button id="toggleBlind" aria-pressed="false">${drugCopy.resetAll}</button><output id="counter" aria-live="polite"></output></div>
${notebook}
<details id="ledger"><summary>${drugCopy.ledgerSummary}</summary>
<h3>${drugCopy.ledgerH3}</h3>
<p>${drugCopy.ledgerP1}</p>
<p>${drugCopy.ledgerP2}</p>
<div class="scroll"><table class="benchmark"><thead><tr>${map(drugCopy.ledgerBenchHeaders, (x) => `<th>${x}</th>`)}</tr></thead><tbody>${benchmark}</tbody></table></div>
</details>`,
);
function rectBar() {
  return (
    svg(
      IS_ZH ? "50 组等温筛选结果分布" : "50 isothermal experimental wells",
      500,
      10,
      rect(0, 0, 390, 10, dark) + rect(390, 0, 110, 10, black),
    ) + drugCopy.outcomes
  );
}
(() => {
  const matrix = $(".triage-matrix"), scheme = $("#drug .scheme");
  scheme.querySelector("div:nth-child(2) svg").insertAdjacentHTML("beforeend",
    dot(5,15,3,blue,"none",'class="catalysis"'));
  const rows = [...matrix.tBodies[0].rows];
  const charts = [...document.querySelectorAll("#calibration-overview, .energy-entry")];
  const entries = [...rows, ...charts.slice(1)];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = $("#toggleBlind");
  let locked = false;
  let timer;

  function count() {
    $("#counter").textContent = fmt(drugCopy.revealedCount, {
      n: entries.filter(el => el.classList.contains("scored")).length,
      total: entries.length,
    });
  }
  function score(el) {
    el.classList.add("scored");
    el.querySelectorAll(".mark").forEach(mark => mark.classList.add("drawn"));
    count();
  }
  function cascade(i = 0) {
    score(rows[i]);
    if (i + 1 < rows.length) timer = setTimeout(() => cascade(i + 1), 110);
    else $(".scorecard").classList.add("ready");
  }
  const observer = new IntersectionObserver(events => {
    if (locked) return;
    for (const event of events) {
      if (event.intersectionRatio < 0.28) continue;
      observer.unobserve(event.target);
      if (event.target === scheme) scheme.classList.add("drawn");
      else if (event.target === matrix) cascade();
      else score(event.target);
    }
  }, { threshold: 0.28, rootMargin: "0px 0px -8% 0px" });

  function setMode(blind, replay = false) {
    clearTimeout(timer);
    observer.disconnect();
    locked = blind;
    if (replay) scheme.classList.remove("drawn");
    toggle.textContent = blind ? drugCopy.showAll : drugCopy.resetAll;
    toggle.setAttribute("aria-pressed", String(blind));
    if (blind || (replay && !motion.matches)) {
      $("#drug").querySelectorAll(".scored, .ready, .drawn").forEach(el =>
        el.classList.remove("scored", "ready", "drawn"));
      count();
      if (!blind) timer = setTimeout(() => {
        cascade();
        charts.forEach(score);
      }, 120);
    } else {
      [...rows, ...charts].forEach(score);
      $(".scorecard").classList.add("ready");
    }
    if (replay) void scheme.offsetWidth;
    scheme.classList.add("drawn");
  }
  toggle.onclick = () => setMode(!locked);
  $("#replay").onclick = () => setMode(false, true);
  motion.onchange = () => {
    if (motion.matches && !locked) setMode(false);
  };
  count();
  if (motion.matches) setMode(false);
  else [scheme, matrix, ...charts].forEach(el => observer.observe(el));
})();

(() => {
  const strokes = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("drawn");
    }),
  );
  function watch() {
    document.querySelectorAll(".mark").forEach((m, i) => {
      m.classList.remove("mark--1", "mark--2", "mark--3");
      m.classList.add("mark--" + ((i % 3) + 1));
      if (!m.closest(".energy-entry")) strokes.observe(m);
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
    "#hero path,#scalePlot,#slivers>div,#hand button,#fields .field",
  )) {
    el.dataset.point = el.dataset.link || "value";
    const title = el.querySelector("title");
    el.dataset.tip =
      title?.textContent ||
      el.getAttribute("aria-label") ||
      el.textContent.trim() ||
      el.previousElementSibling?.textContent ||
      heroCopy.svgAria;
    title?.remove();
  }
  $("#hero path").dataset.tip = heroCopy.tipMain;
  $("#hero .rise path").dataset.tip = heroCopy.tipSI;
  for (const row of document.querySelectorAll(".metric")) {
    row.dataset.point = row.dataset.role ?? "value";
    row.dataset.tip = [...row.querySelectorAll("text")].map(t => t.textContent).join(" · ");
    row.querySelectorAll("title").forEach(t => t.remove());
  }
  $("#ledger").addEventListener("toggle", e => {
    if (e.target.open) settle("#ledger > :not(summary)");
  });
  let pinned, active, group;
  function clear() {
    group
      ?.querySelectorAll(".pointActive,.pointDim")
      .forEach((n) => n.classList.remove("pointActive", "pointDim"));
    active = null;
    tip.hidden = true;
  }
  function show(el, e) {
    if (pinned && el !== pinned) {
      if (!pinned.closest("#llms,#atlas") && !el?.closest("#llms,#atlas")) return;
      unpin();
    }
    if (active !== el) {
      clear();
      if (!el) return;
      active = el;
      group =
        el.closest("#llms,#atlas,#mech,#si,#lab") ||
        el.closest(".barGrid,svg,tbody,#mosaic,.assembly") ||
        el.parentNode;
      for (let n of group.querySelectorAll("[data-point]")) {
        let same =
          n === el ||
          (["llms", "atlas", "mech", "si", "lab"].includes(group.id) &&
            n.dataset.point === el.dataset.point);
        n.classList.add(same ? "pointActive" : "pointDim");
      }
      if (group.id === "llms") {
        modelReadout(+el.dataset.point);
        settle("#modelnote span");
      }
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
      ?.querySelectorAll("[data-point][aria-pressed=true],.metric rect[aria-pressed=true]")
      .forEach((el) => el.setAttribute("aria-pressed", "false"));
    pinned = null;
    clear();
  }
  for (const region of document.querySelectorAll(".paretos,#atlas")) {
    region.addEventListener("pointerleave", unpin);
    region.addEventListener("focusout", e => {
      if (!region.contains(e.relatedTarget)) unpin();
    });
  }
  document.addEventListener("click", (e) => {
    const el = hit(e),
      off = el === pinned;
    unpin();
    if (!off && el?.isConnected && !el.closest("#mosaic")) {
      show(el, e);
      pinned = el;
      group
        .querySelectorAll(".pointActive,.metric.pointActive rect")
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

(() => {
  const c = drugCopy, labels = c.jakSvg, sites = c.jakHotspots;
  const anchors = [[78,195],[244,231],[560,140]];
  const ligand = D.jak;
  const drawing = `
    <g class="lobes">
      <path d="M583 60 Q525 12 435 20 T286 17 C179 9 69 25 42 75 Q6 143 45 210 C99 278 194 254 306 264 S521 278 597 220 Q577 187 478 199 C340 199 243 229 162 203 Q85 193 92 139 Q90 84 159 83 C304 86 435 34 554 88Z"/>
      <path class="shade" d="M511 195 Q445 191 338 204 M96 111 Q69 171 136 194 M151 79 Q223 76 249 72"/>
      ${txt(135,51,labels.nLobe,16)+txt(160,239,labels.cLobe,16)}
    </g>
    <g id="jak-hinge-grp" class="region">
      ${txt(68,90,labels.hinge,13)+txt(55,124,"Glu957",13)+txt(55,170,"Leu959",13)}
      ${map(ligand.hinge,([x,y],i)=>line(84,i?165:120,96,i?165:120,black,2)+
        line(96,i?165:120,i ? x-10 : x-14,y,blue,1.8,'stroke-dasharray="4 4"'))}
      <g class="molecule">${ligand.head}</g>
    </g>
    <g id="jak-core-grp" class="region">
      <path class="loop" d="M245 39 C273 58 273 95 305 88 S316 57 353 38 L344 30 C305 52 318 76 300 76 S284 47 251 30Z"/>
      ${txt(383,43,labels.ploop,15)}
      ${line(244,231,251,187,ink,1,'opacity=".65"')}
      <g class="molecule core">${ligand.core}</g>
      <g class="clash">${map([9,15,21],r=>path(`M${300-r} 90 q${r} ${2*r} ${2*r} 0`,dark,2,'stroke-dasharray="3 3"'))}
        ${txt(211,52,labels.clash,13,"middle",dark)}</g>
    </g>
    <g id="jak-atp-grp" class="region">
      <g class="atp">${path("M466 128l13 -8 14 8v16l-14 8 -13 -8Z M493 128l16 -4 8 13 -10 13 -14 -6 M517 137h12",ink,2)}
      ${map([535,549,563],x=>dot(x,137,6,paper,ink))}</g>
      ${path("M476 158L547 107",dark,2)+txt(514,182,labels.atpBlocked,15)}
    </g>`;
  const details = [...sites,{title:sites[1].mirrorTitle,body:sites[1].mirrorBody}];
  put("jak",`<div class="jak-head"><small>${c.jakEyebrow}</small><h3>${c.jakTitle}</h3><p>${c.jakIntro}</p></div>
    <div class="jak-stage">${svg(labels.aria,620,280,drawing)}
      <span class="jak-badge">${c.jakModeledBadge}</span>
      ${map(sites,(site,i)=>`<button class="hotspot" style="left:${100*anchors[i][0]/620}%;top:${100*anchors[i][1]/280}%">${site.num}</button>`)}
    </div>
    <div class="jak-side">
      <div role="radiogroup" aria-label="${c.jakToggleAria}">${map([c.jakToggleA,c.jakToggleB],label=>{
        const [config, name] = label.split(" · ");
        return `<button role="radio"><strong>${config}</strong><span>${name}</span></button>`;
      })}</div>
      <div class="jak-sites">${map(sites,s=>`<button>${s.num}</button>`)}${c.jakHotspotHint ? `<small class="jak-hint">${c.jakHotspotHint}</small>` : ""}</div>
      <div class="jak-stack"><div class="jak-detail" id="jak-detail" aria-live="polite"></div>
        ${map(details,d=>`<div aria-hidden="true"><b>${d.title}</b><br>${d.body}</div>`)}</div>
    </div>`);
  const root = $("#jak"), core = root.querySelector(".core");
  const radios = [...root.querySelectorAll('[role="radio"]')];
  const buttons = [...root.querySelectorAll(".hotspot,.jak-sites button")];
  let mirror = false, chosen = -1, swap;
  function select(i) {
    chosen = i;
    root.querySelectorAll(".region").forEach((g,j)=>g.classList.toggle("dim",i>=0 && i!==j));
    buttons.forEach((b,j)=>{
      b.setAttribute("aria-controls","jak-detail");
      b.setAttribute("aria-expanded",i===j%3);
      b.setAttribute("aria-label",details[mirror && j%3===1?3:j%3].title);
    });
    const d = details[i===1 && mirror?3:Math.max(0,i)];
    $(".jak-detail").innerHTML = i<0?c.jakHotspotHint:`<b>${d.title}</b><br>${d.body}`;
  }
  function change(i) {
    radios.forEach((b,j)=>{
      b.setAttribute("aria-checked",i===j);
      b.tabIndex = i===j?0:-1;
    });
    const changed = mirror !== !!i;
    mirror = !!i;
    root.classList.toggle("mirror-state",mirror);
    $(".jak-badge").setAttribute("aria-hidden",!mirror);
    if (changed) {
      clearTimeout(swap);
      const render = () => core.innerHTML = mirror ? ligand.mirror : ligand.core;
      core.getAnimations().forEach(a=>a.cancel());
      if (reduced.matches) render();
      else {
        core.animate([{transform:"scaleY(1)"},{transform:"scaleY(0)"},{transform:"scaleY(1)"}],
          {duration:480,easing:"ease-in-out"});
        swap = setTimeout(render,240);
      }
    }
    select(changed ? 1 : chosen);
  }
  reduced.addEventListener("change",()=>{
    if (!reduced.matches) return;
    clearTimeout(swap);
    core.getAnimations().forEach(a=>a.cancel());
    core.innerHTML = mirror?ligand.mirror:ligand.core;
  });
  buttons.forEach((b,i)=>{
    b.onfocus = b.onclick = () => select(i%3);
    b.onpointerenter = e => { if(e.pointerType==="mouse") select(i%3); };
  });
  radios.forEach((b,i)=>{
    b.onclick = () => change(i);
    b.onkeydown = e => {
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        change(1-i);
        radios[1-i].focus();
      }
    };
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && chosen >= 0 && (root.matches(":hover") || root.contains(e.target))) select(-1);
  });
  change(0);
  select(1);
})();

// Keep headings and captions outside horizontal chart viewports.
(() => {
  const chart = $("#scale > svg");
  const wrapper = document.createElement("div");
  wrapper.className = "scroll";
  chart.before(wrapper);
  wrapper.append(chart);
  const observed = new WeakSet();
  const resize = new ResizeObserver(entries=>entries.forEach(({target})=>refresh(target)));
  function refresh(el) {
    el.classList.toggle("swipe", el.scrollWidth>el.clientWidth+1 && el.scrollLeft<2);
  }
  function watch() {
    document.querySelectorAll(".scroll,#slivers,.compare-grid,#elr .field:has(table)").forEach(el=>{
      if (!observed.has(el)) {
        observed.add(el);
        resize.observe(el);
        el.addEventListener("scroll",()=>refresh(el),{passive:true});
      }
      refresh(el);
    });
  }
  watch();
  for (const id of ["elr","comparison","ranking"]) {
    new MutationObserver(watch).observe($("#"+id),{childList:true});
  }
})();
