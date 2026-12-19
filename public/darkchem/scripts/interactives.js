"use strict";
document.documentElement.classList.add("js");
const D = window.DARKCHEM_DATA,
  $ = (s) => document.querySelector(s),
  put = (id, s) => ($("#" + id).innerHTML = s);
const ink = "var(--color-published)",
  dark = "var(--color-dark)",
  deep = "var(--color-dark-deep)",
  stone = "var(--color-stone)",
  paper = "var(--color-paper)",
  blue = "var(--color-model)",
  rule = "var(--color-rule-strong)";
const map = (arr, f) => arr.map(f).join(""),
  seq = (n) => Array.from({ length: n }, (_, i) => i);
const svg = (title, w, h, body) =>
  `<svg viewBox="0 0 ${w} ${h}" aria-label="${title}" role="group">${body}</svg>`;
const line = (x, y, X, Y, c = rule, t = 1, extra = "") =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${t}" ${extra}/>`;
const txt = (x, y, s, size = 14, align = "middle", c = ink) =>
  `<text x="${x}" y="${y}" font-size="${size}" style="text-anchor:${align}" fill="${c}">${s}</text>`;
const rect = (x, y, w, h, c, tip = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}">${tip ? "<title>" + tip + "</title>" : ""}</rect>`;
const dot = (x, y, r, c, stroke = "none", etc = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2" ${etc}/>`;
const curve = (pts, c, t = 2, etc = "") =>
  `<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="${t}" ${etc}/>`;
const grid = (a, b, cls = "") =>
  `<div class="grid ${cls}"><div>${a}</div><div>${b}</div></div>`;
const tabs = (id, labels) =>
  `<div class="tabs" id="${id}">${map(labels, (l, i) => `<button aria-pressed="${i === 0}">${l}</button>`)}</div>`;
function bind(id, fn) {
  const buttons = [...$("#" + id).children];
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((el) => el.setAttribute("aria-pressed", el === b));
        fn(i);
      }),
  );
  buttons.forEach((el, i) => el.setAttribute("aria-pressed", i === 0));
  fn(0);
}
function points(id, fn) {
  $("#" + id)
    .querySelectorAll("[data-point]")
    .forEach((g) => {
      const show = () => fn(g.dataset.point);
      g.onfocus = g.onpointerenter = g.onclick = show;
      g.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          show();
        }
      };
    });
}
const pick = (id, label, body, tabbable = true) =>
  `<g role="button" aria-label="${label}" data-point="${id}"${tabbable ? ' tabindex="0"' : ""}>${body}</g>`;
const legend =
  '<div class="legend"><span>Main-text scopes (median 92%)</span><span>Supporting-information tables (median 82%)</span></div>';
const scaleX = (e, energy) =>
  energy
    ? (Math.atanh(Math.min(0.999, e / 100)) * 2 * 0.0019872 * 298) / 4.5
    : e / 100;
function strip(w, metric = "ee", both = true, energy = false) {
  let r = Math.min(3.1, w / 200);
  // Preserve exact x coordinates even for tied values in narrow viewports.
  const series = D[metric].slice(0, both ? 2 : 1);
  function fits(r) {
    return series.every(({ dots }) => {
      const used = [];
      for (const v of dots) {
        const x = 20 + (w - 40) * scaleX(v, energy);
        let j = 0;
        while (used[j] > x - r * 2.25) j++;
        used[j] = x;
      }
      return (used.length - 1) * r * 2.25 < 73;
    });
  }
  while (!fits(r)) r *= 0.95;
  const step = r * 2.25;
  const marks = map(series, (set, i) => {
    const used = [];
    return (
      `<g class="${i ? "si" : "main"}">` +
      map(set.dots, (e) => {
        const x = 20 + (w - 40) * scaleX(e, energy);
        let j = 0;
        while (used[j] > x - step) j++;
        used[j] = x;
        return dot(
          0,
          0,
          r,
          i ? dark : ink,
          "none",
          `class="moving" data-point="${i}" aria-label="${i ? "Supporting information" : "Main text"} · ${e}% ${metric}" style="transform:translate(${x}px,${79 + i * 83 - j * step}px)"`,
        );
      }) +
      "</g>"
    );
  });
  return svg(
    "One dot per percentile of " + metric,
    w,
    210,
    line(20, 88, w - 20, 88) +
      line(20, 173, w - 20, 173) +
      line(w / 2, 6, w / 2, 173, rule, 1, 'stroke-dasharray="4 4"') +
      marks +
      map(
        seq(11).filter((j) => w > 600 || j % 2 === 0 || j === 5),
        (j) =>
          txt(
            20 + ((w - 40) * j) / 10,
            196,
            energy ? (j * 0.45).toFixed(2) : j * 10 + "%",
            w > 600 ? 14 : 11,
          ),
      ),
  );
}
const width = () => Math.min(1060, Math.max(280, $("#hero").clientWidth));
let lastWidth = width();
new ResizeObserver(() => {
  if (lastWidth === width()) return;
  lastWidth = width();
  $("#units [aria-pressed=true]").click();
  $("#hero svg:last-child").outerHTML = strip(width());
}).observe($("#hero"));

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const accent = "var(--color-dark-text)";
put(
  "hero",
  `<div class="legend"><span>Main-text scopes (published hits)</span><span>SI tables &amp; lab archives (recovered failures + screens)</span></div>` +
    svg(
      "Illustrative outcome densities from zero to 100 percent",
      1060,
      215,
      rect(24, 4, 506, 174, "var(--color-dark-soft)") +
        line(530, 4, 530, 178, deep, 1, 'stroke-dasharray="4 4"') +
        `<path d="M24 178 Q460 178 580 176 C830 174 866 161 923 70 S1002 103 1036 178Z" fill="${ink}" fill-opacity=".14" stroke="${ink}" stroke-width="2"/>
<g class="rise"><path d="M24 178V120 Q59 42 133 83 C225 126 318 57 465 110 S650 155 766 112 S939 131 1036 178Z" fill="${dark}" fill-opacity=".38" stroke="${deep}" stroke-width="2.5"/>
${txt(240, 134, "SI tables &amp; lab notebooks", 18, "middle", accent)}</g>` +
        txt(
          40,
          27,
          "Missing from main text: failed &amp; low-selectivity screens",
          17,
          "start",
          accent,
        ) +
        txt(
          40,
          49,
          "93.9% of &lt;50% |ee| · 34.8× more &lt;20% yields · 76.4% unisolated runs",
          11.5,
          "start",
        ) +
        txt(890, 24, "Main-text scopes (median 92%)", 16) +
        map(seq(11), (i) => txt(24 + i * 101.2, 199, i * 10 + "%")) +
        map([0, 20, 50, 92], (v) =>
          line(24 + 10.12 * v, 167, 24 + 10.12 * v, 183, ink),
        ),
    ),
);
$("#hero").insertAdjacentHTML("beforeend", strip(width()));
// Explicit page locators give different denominators from the full audit above.
function histogram(metric, title) {
  const rows = D[metric],
    peak = Math.max(...rows.flatMap((r) => r.bins));
  const group = map(rows, ({ bins, n }, j) =>
    map(bins, (v, i) => {
      const h = (v / peak) * 142,
        x = 12 + i * 9.7 + j * 4.6;
      return pick(
        j * 50 + i,
        `${j ? "SI" : "Main text"} · ${title} ${i * 2} to ${i * 2 + 2}% · ${v} of ${n}`,
        rect(x, 156 - h, 4.4, h, j ? dark : ink) +
          rect(x, 12, 4.6, 144, "transparent"),
        false,
      );
    }),
  );
  return (
    `<h3>${title}</h3>` +
    svg(
      title + " by two percentage point interval",
      514,
      188,
      line(12, 156, 497, 156) +
        map(seq(6), (i) => txt(14 + i * 96, 177, i * 20 + "%", 12)) +
        group,
    )
  );
}
$("#sec-survivor").insertAdjacentHTML(
  "beforeend",
  `<figure id="histograms">${legend}${grid(histogram("ee", "Absolute ee"), histogram("yield", "Yield"))}<figcaption>Counts per two percentage points for records with explicit source locators. Each chart uses its own scale.</figcaption></figure>`,
);

function bars(labels, values, colors, w = 460, suffix = "") {
  return svg(
    labels.join(", "),
    w,
    values.length * 47,
    map(
      values,
      (v, i) =>
        txt(0, i * 47 + 16, labels[i], 15, "start") +
        txt(w, i * 47 + 16, v.toLocaleString("en-US") + suffix, 15, "end") +
        rect(
          0,
          i * 47 + 25,
          (v / Math.max(...values)) * w,
          9,
          colors[i],
          labels[i] + " " + v + suffix,
        ),
    ),
  );
}

put(
  "scale",
  `<h3>Asymmetric catalysis reaction datasets</h3>` +
    svg(
      "Reaction rows by dataset",
      960,
      220,
      map([1075, 12600, 22554, 175839], (n, i) => {
        const y = i * 54,
          c = i === 3 ? deep : ink;
        return (
          txt(
            0,
            y + 20,
            [
              "CPA (Zahrt et al., 2019)",
              "Xu &amp; Hong (2024)",
              "iSynth (Sun et al., 2024)",
              "DarkChem full catalysis corpus (1,082 papers + SI)",
            ][i],
            18,
            "start",
            c,
          ) +
          txt(
            960,
            y + 20,
            n.toLocaleString("en-US") + (i === 3 ? " (7.8× iSynth)" : ""),
            18,
            "end",
            c,
          ) +
          rect(0, y + 30, (960 * n) / 175839, i === 3 ? 16 : 10, c)
        );
      }),
    ) +
    `<div class="strip"><span>Extracted catalysis corpus<b>175,839 rows</b>from 1,082 papers &amp; SI</span><span>Supporting-information share<b>61.3%</b>of quantitative chiral rows</span><span>Structured schema<b>159 fields</b>conditions, assays &amp; failures</span></div>`,
);
put(
  "atlas",
  '<h3>Substrate scopes vs. optimization tables vs. controls</h3><div class="thirds">' +
    map(
      [
        "Share of atlas records",
        "Distinct substrate-product pairs",
        "Mean records per pair",
      ],
      (s, i) =>
        "<div>" +
        s +
        bars(
          ["Scope", "Optimization", "Control"],
          D.roles[i],
          [ink, dark, deep],
          310,
          i === 2 ? "" : "%",
        ) +
        "</div>",
    ) +
    "</div><h3>Resolved reactions by domain</h3><div class='domains'>" +
    map(
      [
        "Asymmetric catalysis",
        "Biocatalysis &amp; chem. biol.",
        "Energy &amp; batteries",
        "Organic synthesis",
        "Hetero- &amp; photocatalysis",
        "Frameworks &amp; polymers",
        "Inorganic &amp; analytical",
        "Materials &amp; photonics",
        "Interdisciplinary",
      ],
      (label, i) =>
        `<div>${label}<b>${D.atlas[i + 1].toLocaleString("en-US")}</b><div><i style="width:${(100 * D.atlas[i + 1]) / D.atlas[1]}%"></i></div></div>`,
    ) +
    "</div><footer>Reaction-context grid coverage: Scope 100.0% (evenness 0.97), Optimization 98.2% (evenness 0.93), Control 93.8% (evenness 0.88).</footer>",
);
const names = [
  "Steroid silyl enol ether",
  "Propargyl diazoester",
  "Coenzyme B12",
  "Mesaconitine",
  "Thiostrepton",
];

const chart = svg(
  "DarkChem and prior best OCSR scores",
  1060,
  325,
  map(
    [0, 25, 50, 75, 100],
    (v) =>
      line(335 + 5.4 * v, 23, 335 + 5.4 * v, 323, v === 100 ? ink : rule) +
      txt(335 + 5.4 * v, 15, v + "%"),
  ) +
    map(D.ocsrBenchmarks, ([label, n, score, prior, model, count], i) => {
      const y = 34 + i * 60,
        total = n.toLocaleString("en-US"),
        digits = i < 2 ? 1 : 2,
        pct = (v) => v.toFixed(digits) + "%",
        matches =
          count == null ? "" : count.toLocaleString("en-US") + "/" + total,
        sample = i === 0 ? matches : total,
        gain =
          prior == null
            ? ` (${matches})`
            : ` (+${(score - prior).toFixed(digits)} pp)`;
      return (
        txt(
          0,
          y + 13,
          label.replace(" · ", ", ") + (i > 1 ? " †" : ""),
          15,
          "start",
          i > 1 ? accent : ink,
        ) +
        txt(
          0,
          y + 33,
          sample +
            (i < 2 ? " adjudicated" : "") +
            (model ? " · vs. " + model : ""),
          13,
          "start",
        ) +
        rect(335, y, score * 5.4, 15, dark) +
        txt(1055, y + 13, pct(score) + gain, 15, "end", accent) +
        (prior != null
          ? rect(335, y + 21, prior * 5.4, 10, "var(--color-ink-2)") +
            txt(1055, y + 32, pct(prior), 14, "end")
          : txt(
              335,
              y + 34,
              "Archival handwriting set (no prior baseline reported)",
              13,
              "start",
            ))
      );
    }),
);
put(
  "verify",
  `<div id="acts"></div>
<div class="legend scores"><span>DarkChem</span><span>Prior best</span>† Benchmark contains noisy / incorrect ground-truth labels</div>
<figure id="ocsr-bars" class="scroll" aria-label="OCSR benchmark comparison">${chart}</figure>
<div class="dark">† Why uncurated benchmarks are below 100%: published reference sets contain incorrect ground-truth labels (omitted stereocenters, unexpanded condensed groups, and uncleaned schemes). Once reference labels are expert-adjudicated across 1,850 standard and Markush drawings, DarkChem reaches 100.0% exact match (vs. 77.5% for ChemEAGLE on the same adjudicated references).</div>
<footer>Run your own chemical drawing through the live DarkChem OCSR server. <a href="https://compbio.sjtu.edu.cn/services/ocsr/" target="_blank" rel="noopener">Open server</a></footer>`,
);
const spend = (r, k) => (k ? r.mcq_cost_64 : r.retro_cost_100);
const cost = (v) => v >= 1 ? v.toFixed(2) : v.toFixed(3).replace(/0$/, "");
function pareto(k) {
  const [lo, hi, ticks] = k
    ? [0.02, 50, [0.02, 0.1, 0.5, 2, 10, 50]]
    : [0.3, 200, [0.3, 1, 3, 10, 30, 100]];
  const x = (v) => 43 + (440 * Math.log(v / lo)) / Math.log(hi / lo),
    y = (v) => 281 - v * 6.5;
  let best = -1,
    path = "",
    marks = "";
  const offsets = k
    ? { 13: [-5, -32], 11: [-8, -39], 4: [-8, -10], 0: [-10, 5], 2: [-8, -12] }
    : {
        14: [-6, -37],
        13: [10, -11],
        7: [-10, -10],
        5: [-10, -8],
        4: [12, 6],
        2: [-6, -12],
        0: [-10, -12],
      };
  for (let r of [...D.llmsCost15].sort((a, b) => spend(a, k) - spend(b, k))) {
    const i = D.llmsCost15.indexOf(r),
      score = r.score[k + 1],
      a = x(spend(r, k)),
      b = y(score),
      front = score > best;
    if (front) {
      path += path ? `H${a}V${b}` : `M${a} ${b}`;
      best = score;
    }
    const [dx, dy] = offsets[i] || [8, -8];
    marks += pick(
      i,
      r.model + " · " + score + "% · $" + cost(spend(r, k)),
      dot(
        a,
        b,
        5,
        front ? dark : paper,
        front ? dark : ink,
        front ? "" : 'opacity=".50"',
      ) +
        (front
          ? txt(
              a + dx,
              b + dy,
              r.model
                .replace("Claude ", "")
                .replace(" 1017", "")
                .replace(" 0813", ""),
              13,
              dx < 0 && a > 160 ? "end" : "start",
              deep,
            )
          : ""),
    );
  }
  return svg(
    "Pareto frontier",
    514,
    340,
    map(
      [0, 10, 20, 30, 40],
      (v) => line(43, y(v), 483, y(v)) + txt(35, y(v) + 4, v + "%", 12, "end"),
    ) +
      map(ticks, (v) => txt(x(v), 309, "$" + v, 13)) +
      txt(263, 331, "Inference cost (USD, log scale)", 13) +
      (k
        ? line(43, y(16.8), 483, y(16.8), ink, 1, 'stroke-dasharray="4 4"') +
          txt(459, 165, "16.8% random", 12, "end")
        : "") +
      `<path d="${path}H483" fill="none" stroke="${dark}" stroke-width="2"/>` +
      marks,
  );
}
put(
  "llms",
  grid(
    "<h3>Synthesis Design (100 tasks)</h3>" + pareto(0),
    "<h3>Mechanism Reasoning (64 tasks)</h3>" + pareto(1),
    "paretos",
  ) +
    '<div id="modelnote" class="readout"></div><footer>Cost reflects full-set inference spend (billed or list-price estimates, linearly scaled to 100 or 64 tasks for five incomplete runs whose omitted items are scored incorrect; grading excluded).</footer>',
);
function modelReadout(i) {
  const r = D.llmsCost15[i];
  $("#modelnote").textContent =
    r.model +
    map(
      [0, 1],
      (k) =>
        ` · ${k ? "Mechanism" : "Synthesis"} ${r.score[k + 1]}% ($${cost(spend(r, k))})`,
    );
}
modelReadout(0);
let mix = 0,
  raf,
  cursor = 92;
put(
  "lens",
  tabs("units", [
    "Observed |ee| (%)",
    "Free-energy scale |ΔΔG‡| (kcal/mol at 298 K)",
  ]) +
    legend +
    '<div id="remap"></div><h3>Eyring Fisher sensitivity under constant ee noise (derived)</h3><div id="fisher" role="slider" aria-valuemin="0" aria-valuemax="100"></div><div class="note">(1 − ee²)² = 2.4% at 92% ee. Axis capped at 99.9%.</div>',
);
bind("units", (i) => {
  const w = width(),
    s = strip(w, "ee", true, i);
  const old = [...document.querySelectorAll("#remap circle")].map(
    (c) => c.style.transform,
  );
  put("remap", s);
  if (old.length && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll("#remap circle").forEach((c, k) =>
      c.animate([{ transform: old[k] }, { transform: c.style.transform }], {
        duration: 450,
        easing: "ease-in-out",
      }),
    );
  const root = $("#fisher"),
    start = performance.now(),
    from = mix;
  cancelAnimationFrame(raf);
  const x = (e) =>
      20 + (w - 40) * (((1 - mix) * e) / 100 + mix * scaleX(e, true)),
    S = (e) => (1 - (e / 100) ** 2) ** 2,
    y = (e) => 133 - 112 * S(e);
  root.tabIndex = 0;
  root.dataset.point = "sensitivity";
  const draw = () => {
    const ref = x(90);
    root.setAttribute("aria-valuenow", cursor.toFixed(1));
    root.setAttribute(
      "aria-label",
      `|ee| ${+cursor.toFixed(1)}% · |ΔΔG‡| ${(4.5 * scaleX(cursor, true)).toFixed(2)} kcal/mol · Relative Fisher S ${(100 * S(cursor)).toFixed(1)}%`,
    );
    root.innerHTML =
      svg(
        "Relative Fisher sensitivity",
        w,
        163,
        line(20, 21, 20, 133) +
          line(20, 133, w - 20, 133) +
          curve(
            seq(160).map((j) => {
              let e = (j * 99.9) / 159;
              return [x(e), y(e)];
            }),
            blue,
            2.5,
          ) +
          line(ref, 20, ref, 133, ink, 1, 'stroke-dasharray="4 4"') +
          txt(ref, 14, mix > 0.5 ? "1.74 kcal/mol" : "90% |ee|", 12) +
          dot(x(92), y(92), 4, blue) +
          line(x(cursor), 22, x(cursor), 133, dark) +
          dot(x(cursor), y(cursor), 4, dark) +
          txt(9, 24, "1", 12) +
          txt(9, 137, "0", 12) +
          map(seq(6), (j) =>
            txt(
              x(
                (1 - mix) * Math.min(99.9, 20 * j) +
                  mix * 100 * Math.tanh((0.9 * j) / (2 * 0.0019872 * 298)),
              ),
              154,
              mix > 0.5 ? (0.9 * j).toFixed(1) : 20 * j + "%",
              12,
            ),
          ),
      ) +
      "<output>" +
      root.getAttribute("aria-label") +
      "</output>";
  };
  function frame(now) {
    let t =
      reduced.matches || from === i
        ? 1
        : Math.min(1, Math.max(0, now - start) / 450);
    mix = i + (from - i) * (1 - t) ** 3;
    draw();
    if (t < 1) raf = requestAnimationFrame(frame);
  }
  frame(start);
  root.onpointermove = (e) => {
    if (root.getAttribute("aria-pressed") === "true") return;
    const box = root.firstChild.getBoundingClientRect(),
      px = ((e.clientX - box.left) * w) / box.width;
    let a = 0,
      b = 99.9;
    for (let j = 0; j < 15; j++) {
      let m = (a + b) / 2;
      if (x(m) < px) a = m;
      else b = m;
    }
    cursor = (a + b) / 2;
    draw();
  };
  root.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      cursor = Math.min(
        99.9,
        Math.max(0, cursor + (e.key === "ArrowRight" ? 1 : -1)),
      );
      draw();
    }
  };
});
const stages = [
  "2D input & core anchor",
  "Constrained 3D & χ",
  "Local pocket sensing",
  "Screening calibration",
  "Antisymmetric readout",
];
const detail = [
  "EE-Net anchors stereochemical CXSMILES for (S)-CBS and acetophenone to the conserved reaction template. Borane reduction can yield either alcohol configuration. Per-query DFT calculations = 0.",
  "Frozen MACE-OMol-0 XL relaxes paired pro-(R) and pro-(S) conformers under geometric constraints. A coordinate pseudoscalar χ(C) ∈ {+1, −1} tracks the handedness of the catalyst even when a substituent changes the CIP priority order.",
  "Only P = 5 to 13 conserved atoms contribute invariant 3D features and local QEq electrostatics. Larger systems can discard 70 to 130 spectators. In the CBS cycle, borane supplies B and H between catalyst N and substrate C.",
  "Within-table contrasts ΔMᵢⱼ = Mᵢ − Mⱼ compare catalysts on the same reaction. Multi-conformer pretraining uses out-of-fold baselines and a training-only calibration head fit to tables with at least four catalysts, reducing inflation from optimized substrate scopes.",
  "The paired kernel K_anti = K_RR′ − K_RS′ − K_SR′ + K_SS′ combines with the signed pathway head Ŝ. Exchanging the two paths reverses the sign of the energy difference while preserving its magnitude.",
];
// Fit the actual RDKit drawings to the six-membered hydride transfer cycle.
function complexDrawing() {
  function place(name, x, y, angle) {
    const [[a, b], [c, d]] = D.anchors[name];
    const rotation = angle - (Math.atan2(d - b, c - a) * 180) / Math.PI;
    let paths = D.svg[name].split(/<svg[^>]*>/)[1].split("</svg>")[0];
    if (name === "CBS") {
      // Put the B-H label beside boron to leave the coordination axis clear.
      paths =
        paths.replace(/<path class='atom-0 active-pocket'[^>]*\/>/g, "") +
        `<g transform="translate(${a} ${b}) rotate(${-rotation})">${txt(0, 7, "B", 21, "middle", blue) + txt(-16, 7, "H", 18, "middle", blue)}</g>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) translate(${-a} ${-b})">${paths}</g>`;
  }
  const dash = 'stroke-dasharray="5 4"';
  return svg(
    "CBS, borane and acetophenone transfer complex",
    400,
    442,
    place("CBS", 180, 215, 0) +
      place("Acetophenone", 157, 299, -90) +
      line(172, 232, 160, 253, blue, 3, dash) +
      line(220, 224, 231, 248, blue, 3, dash) +
      line(231, 267, 213, 284, blue, 3) +
      line(192, 291, 157, 299, blue, 3, dash) +
      txt(234, 265, "B", 23, "middle", blue) +
      txt(202, 298, "H", 23, "middle", blue),
  );
}
function wells(mirror) {
  const a = mirror ? "pro-S" : "pro-R",
    b = mirror ? "pro-R" : "pro-S";
  return svg(
    "Constrained conformer pair",
    180,
    166,
    `<g transform="${mirror ? "translate(180 0) scale(-1 1)" : ""}">
      <path d="M6 23 Q40 149 73 64 Q90 22 107 64 Q139 120 174 23" fill="none" stroke="${blue}" stroke-width="2"/>
      ${map(
        [
          [41, 95],
          [138, 81],
        ],
        ([x, y]) =>
          map(
            [
              [-20, -16],
              [18, -21],
              [8, 15],
            ],
            ([dx, dy], j) =>
              line(
                x,
                y,
                x + dx,
                y + dy,
                j === 1 ? blue : ink,
                j === 2 ? 3 : 1.5,
                j === 0 ? 'stroke-dasharray="3 2"' : "",
              ) + dot(x + dx, y + dy, 4, j === 1 ? blue : ink),
          ) + dot(x, y, 5, blue),
      )}
    </g>` +
      txt(41, 134, a) +
      txt(139, 134, b) +
      rect(30, 142, 120, 24, "var(--color-model-soft)") +
      txt(90, 159, mirror ? "χ(C̄) = −1" : "χ(C) = +1", 14, "middle", blue),
  );
}
const contrast = svg(
  "Illustrative within-table differences",
  180,
  182,
  txt(90, 14, "Shared substrate", 13) +
    line(10, 100, 170, 100) +
    map(
      [60, 28, 45, 21],
      (v, i) =>
        rect(18 + i * 40, 100 - v, 17, v, i < 2 ? blue : ink) +
        txt(26 + i * 40, 117, "ABCD"[i], 12),
    ) +
    curve(
      [
        [39, 40],
        [46, 40],
        [46, 72],
        [53, 72],
      ],
      blue,
      1.5,
    ) +
    txt(56, 34, "ΔM", 12, "start", blue) +
    txt(90, 139, "Scope prior 1.88 kcal/mol", 12) +
    txt(90, 157, "↓", 18, "middle", blue) +
    txt(90, 178, "Screening regime", 13, "middle", blue),
);
function energyAxis(mirror) {
  const v = Math.abs(D.cbs.ddg_signed_kcal_mol) * (mirror ? 1 : -1);
  return svg(
    "Signed energy difference in kcal/mol",
    180,
    126,
    txt(
      90,
      24,
      (mirror ? "+" : "−") + Math.abs(v).toFixed(3),
      22,
      "middle",
      blue,
    ) +
      line(12, 72, 168, 72) +
      rect(90 + Math.min(v, 0) * 26, 46, Math.abs(v) * 26, 18, blue) +
      line(90, 35, 90, 78, ink, 1.5) +
      map(
        seq(7),
        (j) =>
          line(12 + j * 26, 72, 12 + j * 26, 78, ink) +
          txt(12 + j * 26, 93, j > 3 ? "+" + (j - 3) : j - 3, 11),
      ) +
      txt(90, 117, "ΔΔG‡ (kcal/mol)", 13),
  );
}
put(
  "chain",
  tabs("mirror", ["Catalyst C (χ = +1)", "Mirror enantiomer C̄ (χ = −1)"]) +
    '<div class="stages" id="stages">' +
    map(
      stages,
      (title, i) =>
        `<button><span>${i + 1}. ${title}</span><div class="diagram">${
          [
            '<div class="cat">' + D.svg.CBS + "</div>" + D.svg.Acetophenone,
            '<div id="wells"></div>',
            '<div class="cat">' +
              complexDrawing() +
              '</div><div id="paths"></div>',
            contrast,
            '<div id="signed"></div>',
          ][i]
        }</div><small>${["CBS + acetophenone", "Frozen MACE-OMol-0 XL · schematic", "Select to dim spectators", "Illustrative contrasts", "Measured CBS reference, mirrored by construction"][i]}</small></button>`,
    ) +
    '</div><div id="explain" aria-live="polite"></div><div class="readout blue" aria-live="polite">ŷ(C̄, S) + ŷ(C, S) = 0.000 kcal/mol</div>',
);
bind("mirror", (i) => {
  $("#chain").classList.toggle("mirror", !!i);
  put("wells", wells(i));
  put("paths", i ? "pro-S / pro-R" : "pro-R / pro-S");
  put("signed", energyAxis(i));
});
bind("stages", (i) => {
  $("#chain").classList.toggle("isolate", i === 2);
  $("#stages button:nth-child(3) small").textContent =
    i === 2 ? "Spectators dimmed (12%)" : "Select to dim spectators";
  put("explain", detail[i]);
});
// Fritsch–Carlson on unit-spaced checkpoint indices. Keep one set of
// Bezier controls for both the canvas paths and the continuous cursor.
function pchip(ys) {
  const slopes = ys.slice(1).map((v, i) => v - ys[i]);
  const m = [
    slopes[0],
    ...slopes
      .slice(1)
      .map((v, i) => (v * slopes[i] <= 0 ? 0 : (v + slopes[i]) / 2)),
    slopes.at(-1),
  ];
  slopes.forEach((v, i) => {
    if (!v) {
      m[i] = m[i + 1] = 0;
      return;
    }
    const radius = Math.hypot(m[i] / v, m[i + 1] / v);
    if (radius > 3) {
      m[i] *= 3 / radius;
      m[i + 1] *= 3 / radius;
    }
  });
  const segments = slopes.map((_, i) => [
    ys[i],
    ys[i] + m[i] / 3,
    ys[i + 1] - m[i + 1] / 3,
    ys[i + 1],
  ]);
  return {
    segments,
    at(u) {
      const i = Math.min(Math.floor(u), segments.length - 1);
      const [a, b, c, d] = segments[i],
        t = u - i,
        f = 1 - t;
      return a * f ** 3 + 3 * b * t * f * f + 3 * c * t * t * f + d * t ** 3;
    },
  };
}
function modelName({ label, is_dc }) {
  if (is_dc) return "EE-Net";
  return (
    {
      "Pereira 2D GNN": "2D Reaction GNN",
      "DRFP-2048": "Reaction Fingerprints",
      "Sterimol + Vbur": "3D Steric Descriptors",
      "2D GNN / GATv2": "2D GNN / GATv2",
    }[label] || label
  );
}
const scalingSeries = [
  ...D.dev_curves.map(({ ys }, k) => ({
    ys,
    arm: [
      "ChemBERTa-2 multi-task, fine-tuned",
      "ChemBERTa-2 multi-task, frozen",
      "MoLFormer-XL, fine-tuned",
      "MoLFormer-XL, frozen",
      "Reaction-BERT, fine-tuned",
      "Reaction-BERT, frozen",
      "Reaction Fingerprints",
      "Chiral Morgan, radius 4",
      "Chiral graph attention",
      "2D Reaction GNN, corrected",
      "2D Reaction GNN, original",
      "3D Steric Descriptors, random forest",
      "3D Steric Descriptors, neural network",
      "Uni-Mol, fine-tuned",
      "Uni-Mol, frozen",
      "Uni-Mol2, frozen",
      "MACE-OMol, frozen",
    ][k],
  })),
  { arm: "Baseline Mean", ys: D.dev_mean },
  { arm: "EE-Net", ys: D.dev_dc },
].map((row) => ({ ...row, spline: pchip(row.ys) }));
const checkpointTable = `<table class="sr-only"><caption>Unseen-paper MAE (kcal/mol)</caption><thead><tr><th>Model</th>${map(D.dev_x, (n) => `<th>${n}k</th>`)}</tr></thead><tbody>${map(scalingSeries, (r) => `<tr><th>${r.arm}</th>${map(r.ys, (v) => `<td>${v}</td>`)}</tr>`)}</tbody></table>`;
put(
  "scaling",
  grid(
    `<h3>Unseen-paper scaling</h3>80 held-out papers (3,634 reactions)
<div class="plotWrap"><canvas id="scalePlot" role="img" aria-label="Mean absolute error by training size. Adjust with the range below."></canvas></div>
<div class="row" id="checkpoints">${map(D.dev_x, (n) => `<button>${n}k</button>`)}</div>
<div class="row scale-controls"><button id="play">Play scaling</button><input type="range" id="size" min="0" max="1000" step="any" value="1000" aria-label="Pretraining scale"></div>
<output id="scaleValue" for="size" aria-live="off"></output>
<div class="note">Drag the chart or slider. The dashed curve averages 17 baselines, shown <span class="long">as thin lines</span><span class="short">as a range on small screens</span>. <span class="blue">EE-Net falls from 0.626 to 0.564.</span></div>${checkpointTable}`,
    "<h3>Pure zero-shot, k = 0</h3>" +
      tabs("firewall", [
        "Paper-isolated split (28k)",
        "Scaffold-disjoint split (&lt;0.50 similarity, 9k)",
      ]) +
      '<div class="scroll" id="ranking"></div><div class="note">Pure zero-shot (k = 0) across four public benchmarks. CBS 100, Mn-Na 32, Ni(III) 173, Denmark CPA 1,075. 4-set Macro MAE in kcal/mol.</div>',
  ),
);
bind("firewall", (i) => {
  const rows = D.zs_public[i ? "S5" : "F6"]
    .slice()
    .sort((a, b) => a.Macro4 - b.Macro4);
  put(
    "ranking",
    '<table id="bench"><thead><tr><th>Method</th><th>CBS</th><th>Mn-Na</th><th>Ni(III)</th><th>CPA</th><th>4-set Macro</th><th>MAE</th></tr></thead><tbody>' +
      map(
        rows,
        (r) =>
          `<tr tabindex="0" data-point="${modelName(r)}" data-model="${modelName(r)}" class="` +
          (r.is_dc ? "best" : "") +
          '"><td>' +
          modelName(r) +
          "</td>" +
          map(
            ["CBS", "Mn", "Ni", "Denmark", "Macro4"],
            (k) =>
              '<td title="' +
              r[k] +
              '">' +
              r[k].toFixed(3) +
              (k === "Macro4"
                ? '</td><td><i style="width:' +
                  (100 * r[k]) / rows.at(-1).Macro4 +
                  '%"></i>'
                : "") +
              "</td>",
          ) +
          "</tr>",
      ) +
      "</tbody></table>",
  );
});
$("#copy").onclick = async function () {
  const value = $("#resources pre").textContent;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("#resources pre"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    if (!document.execCommand("copy")) {
      this.textContent = "Selected for copying";
      return;
    }
    getSelection().removeAllRanges();
  }
  this.textContent = "Copied";
  setTimeout(() => (this.textContent = "Copy BibTeX"), 1800);
};

if (/^https:\/\//.test(D.chemrxivUrl)) {
  const link = document.createElement("a");
  link.href = D.chemrxivUrl;
  link.textContent = "Read ChemRxiv preprint";
  $(".pending").replaceWith(link);
  $(".actions").append(link.cloneNode(true));
}
const mobileLabels = {
  units: ["Observed |ee| (%)", "|ΔΔG‡| (kcal/mol at 298 K)"],
};
for (const [id, labels] of Object.entries(mobileLabels)) {
  [...$("#" + id).children].forEach((button, i) => {
    button.setAttribute("aria-label", button.textContent);
    button.innerHTML =
      '<span class="long">' +
      button.innerHTML +
      '</span><span class="short">' +
      labels[i] +
      "</span>";
  });
}
