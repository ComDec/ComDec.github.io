"use strict";
const BASE = document.documentElement.dataset.base || "";
const IS_ZH = document.documentElement.lang.startsWith("zh");
const T = window.DARKCHEM_COPY[IS_ZH ? "zh" : "en"];
const {
  hero: heroCopy,
  secSurvivor: histCopy,
  secScale: scaleCopy,
  secAtlas: atlasCopy,
  secLlms: llmCopy,
  secVerify: verifyCopy,
  secEenet: netCopy,
  secDrug: drugCopy,
} = T;
const fmt = (template, values) =>
  template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const localizedModel = (name) => T.modelLabels?.[name] ?? name;
const wallName = (i) => T.wallNames?.[i] ?? D.scanWall[i].name;
const wallKind = (t) => T.wallKinds?.[t.kind] ?? t.kind;
const switcher = document.querySelector(".lang-switch");
const destination = switcher.href;
switcher.addEventListener("click", () => {
  const current = [...document.querySelectorAll("main>section")]
    .filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.25)
    .at(-1);
  switcher.href = destination + (current ? "#" + current.id : "");
});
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
const panels = {
  compareRaw: "#comparison", cases: "#si", format: "#record,#ord",
  pages: "#lab", steps: "#lab", phases: "#profile,#transfer,#graph",
  mechView: "#transfer,#graph", firewall: "#ranking",
  stages: "#explain",
};
function settle(selector, pulse = false) {
  if (reduced.matches) return;
  const targets = typeof selector === "string" ? document.querySelectorAll(selector) : [selector];
  targets.forEach(el => {
    if (el.hidden) return;
    el.classList.remove("settling", "confirming");
    void el.offsetWidth;
    const name = pulse ? "confirming" : "settling";
    el.classList.add(name);
    el.addEventListener("animationend", function end(e) {
      if (e.target !== el) return;
      el.classList.remove(name);
      el.removeEventListener("animationend", end);
    });
  });
}
function bind(id, fn) {
  const buttons = [...$("#" + id).children];
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((el) => el.setAttribute("aria-pressed", el === b));
        fn(i, true);
        if (panels[id]) settle(panels[id]);
        if (id === "mirror" || id === "stages") settle("#chain .readout", true);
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
const legend = `<div class="legend"><span>${histCopy.histLegendMain}</span><span>${histCopy.histLegendSI}</span></div>`;
const scaleX = (e, energy) =>
  energy
    ? (Math.atanh(Math.min(0.999, e / 100)) * 2 * 0.0019872 * 298) / 4.5
    : e / 100;
function strip(w, metric = "ee", both = true, energy = false, positions) {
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
        if (positions) positions.push([x, 79 + i * 83 - j * step]);
        return dot(
          0,
          0,
          r,
          i ? dark : ink,
          "none",
          `class="moving" data-point="${i}" aria-label="${i ? heroCopy.dotSI : heroCopy.dotMain} · ${e}% ${metric}" style="transform:translate(${x}px,${79 + i * 83 - j * step}px)"`,
        );
      }) +
      "</g>"
    );
  });
  return svg(
    fmt(heroCopy.dotStripAria, { metric: energy ? "|ΔΔG‡|" : "|ee|" }),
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
reduced.addEventListener("change", () => {
  if (!reduced.matches) return;
  document.querySelectorAll("#beam,#balanceDot,#remap circle").forEach(el =>
    el.getAnimations().forEach(a => a.cancel()));
});
const accent = "var(--color-dark-text)";
put(
  "hero",
  `<div class="legend"><span>${heroCopy.legendMain}</span><span>${heroCopy.legendSI}</span></div>` +
    svg(
      heroCopy.svgAria,
      1060,
      215,
      rect(24, 4, 506, 174, "var(--color-dark-soft)") +
        line(530, 4, 530, 178, deep, 1, 'stroke-dasharray="4 4"') +
        `<path d="M24 178 Q460 178 580 176 C830 174 866 161 923 70 S1002 103 1036 178Z" fill="${ink}" fill-opacity=".14" stroke="${ink}" stroke-width="2"/>
<g class="rise"><path d="M24 178V120 Q59 42 133 83 C225 126 318 57 465 110 S650 155 766 112 S939 131 1036 178Z" fill="${dark}" fill-opacity=".38" stroke="${deep}" stroke-width="2.5"/>
${txt(240, 134, heroCopy.siLabel, 18, "middle", accent)}</g>` +
        txt(40, 27, heroCopy.missingTitle, 17, "start", accent) +
        txt(40, 49, heroCopy.missingStats, 11.5, "start") +
        txt(890, 24, heroCopy.mainLabel, 16) +
        map(seq(11), (i) =>
          txt(
            24 + i * 101.2,
            199,
            i * 10 + "%",
            14,
            i === 10 ? "end" : "middle",
          ),
        ) +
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
        `${j ? histCopy.histTipSI : histCopy.histTipMain} · ${title} ${i * 2}${histCopy.histTipTo}${i * 2 + 2}% · ${v}${histCopy.histTipOf}${n}`,
        rect(x, 156 - h, 4.4, h, j ? dark : ink) +
          rect(x, 12, 4.6, 144, "transparent"),
        false,
      );
    }),
  );
  return (
    `<h3>${title}</h3>` +
    svg(
      title + histCopy.histAriaSuffix,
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
  `<figure id="histograms">${legend}${grid(histogram("ee", histCopy.histEE), histogram("yield", histCopy.histYield))}<figcaption>${histCopy.histCaption}</figcaption></figure>`,
);

function bars(labels, values, colors, w = 460, suffix = "") {
  return svg(
    labels.join(", "),
    w,
    values.length * 47,
    map(
      values,
      (v, i) =>
        `<g class="metric" data-role="${i}" style="--row:${i}">` +
        txt(0, i * 47 + 16, labels[i], 15, "start") +
        txt(w, i * 47 + 16, v.toLocaleString("en-US") + suffix, 15, "end") +
        rect(
          0,
          i * 47 + 25,
          (v / Math.max(...values)) * w,
          9,
          colors[i],
          labels[i] + " " + v + suffix,
        ) + "</g>",
    ),
  );
}

put(
  "scale",
  `<h3>${scaleCopy.scaleH3}</h3>` +
    svg(
      scaleCopy.scaleAria,
      960,
      220,
      map([1075, 12600, 22554, 175839], (n, i) => {
        const y = i * 54,
          c = i === 3 ? deep : ink;
        return (
          `<g class="metric" style="--row:${i}">` +
        txt(
            0,
            y + 20,
            scaleCopy.scaleLabels[i],

            18,
            "start",
            c,
          ) +
          txt(
            960,
            y + 20,
            n.toLocaleString("en-US") + (i === 3 ? scaleCopy.scaleRatio : ""),
            18,
            "end",
            c,
          ) +
          rect(0, y + 30, (960 * n) / 175839, i === 3 ? 16 : 10, c) + "</g>"
        );
      }),
    ) +
    `<div class="strip">${map(scaleCopy.scaleStrip, (x) => `<span>${x}</span>`)}</div>`,
);
put(
  "atlas",
  `<h3>${atlasCopy.h3Roles}</h3><div class="roles thirds">` +
    map(
      atlasCopy.roleTitles,

      (s, i) =>
        "<div>" +
        s +
        bars(
          atlasCopy.roleNames,
          D.roles[i],
          [ink, dark, deep],
          310,
          i === 2 ? "" : "%",
        ) +
        "</div>",
    ) +
    `</div><footer>${atlasCopy.footer}</footer>`,
);
const names = [
  "Steroid silyl enol ether",
  "Propargyl diazoester",
  "Coenzyme B12",
  "Mesaconitine",
  "Thiostrepton",
];

const x0 = 420, barScale = 4.4, scoreX = 1052;
const chart = svg(
  verifyCopy.ocsrSvgAria,
  1060,
  325,
  map(
    [0, 25, 50, 75, 100],
    (v) =>
      line(x0 + barScale * v, 23, x0 + barScale * v, 323, v === 100 ? ink : rule) +
      txt(x0 + barScale * v, 15, v + "%"),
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
        `<g class="metric" style="--row:${i}">` +
        txt(
          0,
          y + 13,
          verifyCopy.ocsrLabels[i],
          15,
          "start",
          i > 1 ? accent : ink,
        ) +
        txt(
          0,
          y + 33,
          sample + (i === 3 ? " · F1" : "") +
            (i < 2 ? verifyCopy.ocsrAdjudicated : "") +
            (model ? verifyCopy.ocsrVs + model : ""),
          13,
          "start",
        ) +
        rect(x0, y, score * barScale, 15, dark) +
        txt(scoreX, y + 13, pct(score) + gain, 15, "end", accent) +
        (prior != null
          ? rect(x0, y + 21, prior * barScale, 10, "var(--color-ink-2)") +
            txt(scoreX, y + 32, pct(prior), 14, "end")
          : txt(x0, y + 34, verifyCopy.ocsrNoBaseline, 13, "start")) + "</g>"
      );
    }),
);
put(
  "verify",
  `<div id="acts"></div>
<div class="legend scores">${verifyCopy.ocsrLegend}</div>
<figure id="ocsr-bars" class="scroll" aria-label="${verifyCopy.ocsrAria}">${chart}</figure>
<div class="dark">${verifyCopy.ocsrNote}</div>
<footer>${verifyCopy.ocsrFooter} <a href="https://compbio.sjtu.edu.cn/services/ocsr/" target="_blank" rel="noopener">${verifyCopy.ocsrOpen}</a></footer>`,
);
const spend = (r, k) => (k ? r.mcq_cost_64 : r.retro_cost_100);
const cost = (v) => (v >= 1 ? v.toFixed(2) : v.toFixed(3).replace(/0$/, ""));
function pareto(k) {
  const [lo, hi, ticks] = k
    ? [0.02, 50, [0.02, 0.1, 0.5, 2, 10, 50]]
    : [0.3, 200, [0.3, 1, 3, 10, 30, 100]];
  const x = (v) => 43 + (440 * Math.log(v / lo)) / Math.log(hi / lo),
    y = (v) => 281 - v * 6.5;
  let best = -1,
    path = "",
    marks = "", prevX, prevY, arrival = 240, gray = 0;
  function segment(kind, d, length, duration) {
    path += `<path class="step ${kind}" d="${d}" fill="none" stroke="${dark}" stroke-width="2"
      stroke-dasharray="${length}" style="--length:${length};--delay:${arrival}ms;--duration:${duration}ms"/>`;
    arrival += duration;
  }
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
      if (prevX != null) {
        segment("run", `M${prevX} ${prevY} H${a}`, a - prevX, 150);
        segment("riser", `M${a} ${prevY} V${b}`, prevY - b, 160);
      }
      prevX = a;
      prevY = b;
      best = score;
    }
    const [dx, dy] = offsets[i] || [8, -8];
    marks += pick(
      i,
      r.model + " · " + score + "% · $" + cost(spend(r, k)),
      `<g class="${front ? "frontier" : "dominated"}" style="--delay:${front ? arrival : gray++ * 10}ms">` +
      dot(
        a,
        b,
        5,
        front ? dark : paper,
        front ? dark : ink,
        'class="model-dot"',
      ) +
        dot(a, b, 10, "none", dark, 'class="halo"') +
        (front ? dot(a, b, 6, "none", dark, 'class="pareto-ring"') : "") +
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
          : "") + "</g>",
    );
  }
  segment("plateau", `M${prevX} ${prevY} H483`, 483 - prevX, 180);
  return svg(
    llmCopy.paretoAria,
    514,
    340,
    map(
      [0, 10, 20, 30, 40],
      (v) => line(43, y(v), 483, y(v)) + txt(35, y(v) + 4, v + "%", 12, "end"),
    ) +
      map(ticks, (v) => txt(x(v), 309, "$" + v, 13)) +
      txt(263, 331, llmCopy.xAxis, 13) +
      (k
        ? line(43, y(16.8), 483, y(16.8), ink, 1, 'stroke-dasharray="4 4"') +
          txt(459, 165, llmCopy.randomLabel, 12, "end")
        : "") +
      path +
      marks,
  );
}
put(
  "llms",
  grid(
    `<h3>${llmCopy.leftTitle}</h3>` + pareto(0),
    `<h3>${llmCopy.rightTitle}</h3>` + pareto(1),
    "paretos",
  ) +
    `<div id="modelnote" class="readout"><span></span><button id="replayClimb">${llmCopy.replayClimb}</button></div>` +
    (llmCopy.footer ? `<footer>${llmCopy.footer}</footer>` : ""),
);
function modelReadout(i) {
  const r = D.llmsCost15[i];
  $("#modelnote span").textContent =
    r.model +
    map(
      [0, 1],
      (k) =>
        ` · ${k ? llmCopy.readoutMech : llmCopy.readoutSyn} ${r.score[k + 1]}% ($${cost(spend(r, k))})`,
    );
}
modelReadout(0);
const reveal = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.intersectionRatio < 0.28) continue;
    e.target.classList.add("entered");
    reveal.unobserve(e.target);
  }
}, {threshold: 0.28});
for (const id of ["llms", "histograms", "scale", "atlas", "ocsr-bars", "scaling"]) {
  const el = $("#" + id);
  if (reduced.matches) el.classList.add("entered");
  else reveal.observe(el);
}
$("#histograms").querySelectorAll("[data-point]").forEach(g =>
  g.style.setProperty("--row", g.dataset.point % 50));
$("#replayClimb").onclick = () => {
  if (reduced.matches) return;
  const chart = $("#llms");
  reveal.unobserve(chart);
  chart.classList.remove("entered");
  void chart.offsetWidth;
  chart.classList.add("entered");
};
let mix = 0,
  raf,
  cursor = 92;
put(
  "lens",
  tabs("units", netCopy.unitTabs) +
    legend +
    `<div id="remap"></div><h3>${netCopy.fisherH3}</h3><div id="fisher" role="slider" aria-valuemin="0" aria-valuemax="100"></div><div class="note">${netCopy.fisherNote}</div>`,
);
{
  const w = width(), root = $("#fisher"), layouts = [[], []];
  layouts.forEach((layout,i) => strip(w, "ee", true, !!i, layout));
  const axis = y => map(["ee", "ddg"], (name,i) =>
    `<g class="axis-${name}">${map(seq(6), j =>
      txt(20+(w-40)*j/5,y,i ? (.9*j).toFixed(1) : j*20+"%",12))}</g>`);
  const guide = (top,bottom,ee,label) => map(["ee","ddg"], (name,i) => {
    const pos = 20 + (w-40)*scaleX(i ? 90 : ee, !!i);
    return `<g class="guide axis-${name}">${line(pos,top,pos,bottom,rule,1,'stroke-dasharray="4 4"') +
      txt(pos,bottom===173?186:14,i ? "1.74 kcal/mol" : label,12)}</g>`;
  });
  put("remap", svg(heroCopy.dotStripAria.replace("{metric}", "|ee| / |ΔΔG‡|"),w,210,
    line(20,88,w-20,88)+line(20,173,w-20,173)+axis(204)+guide(6,173,50,"50%")+
    map(layouts[0],([x,y],k) => dot(x,y,3.2,k<100?ink:dark,"none",
      `data-point="${k<100?0:1}" aria-label="${k<100?heroCopy.dotMain:heroCopy.dotSI} · ${D.ee[k<100?0:1].dots[k%100]}% ee"`))));
  root.innerHTML = svg(netCopy.fisherAria,w,163,
    line(20,21,20,133)+line(20,133,w-20,133)+curve([],blue,2.5)+guide(20,133,90,"90% |ee|")+
    dot(0,0,4,blue)+line(0,22,0,133,dark,1,'class="cursor"')+dot(0,0,4,dark)+
    txt(9,24,"1",12)+txt(9,137,"0",12)+axis(154))+"<output></output>";
  const particles = [...document.querySelectorAll("#remap circle")];
  const axes = [...document.querySelectorAll("#lens .axis-ee,#lens .axis-ddg")];
  let axisProgress = 0;
  const [reference,marker] = root.querySelectorAll("circle");
  const pointer = root.querySelector(".cursor"), plot = root.querySelector("polyline");
  const attr = (node,values) => {
    for (const key in values) node.setAttribute(key, values[key]);
  };
  const x = (e) =>
      20 + (w - 40) * (((1 - mix) * e) / 100 + mix * scaleX(e, true)),
    S = (e) => (1 - (e / 100) ** 2) ** 2,
    y = (e) => 133 - 112 * S(e);
  root.tabIndex = 0;
  root.dataset.point = "sensitivity";
  const draw = () => {
    root.setAttribute("aria-valuenow", cursor.toFixed(1));
    root.setAttribute(
      "aria-label",
      fmt(netCopy.fisherReadout, {
        ee: +cursor.toFixed(1),
        ddg: (4.5 * scaleX(cursor, true)).toFixed(2),
        s: (100 * S(cursor)).toFixed(1),
      }),
    );
    root.lastChild.textContent = root.getAttribute("aria-label");
    attr(pointer,{x1:x(cursor),x2:x(cursor)});
    attr(marker,{cx:x(cursor),cy:y(cursor)});
  };
  let target = 0;
  function animate(i) {
    cancelAnimationFrame(raf);
    const start = performance.now(), from = mix, axisStart = axisProgress;
    const live = particles.map(c => [c.cx.baseVal.value,c.cy.baseVal.value,c.r.baseVal.value]);
    const snap = reduced.matches || target === i;
    target = i;
    function frame(now) {
      const ms = snap ? 840 : Math.max(0,now-start);
      const t = Math.min(1,ms/840);
      mix = from+(i-from)*t*t*(3-2*t);
      axisProgress = axisStart + (i-axisStart)*t;
      axes.forEach(a => {
        const distance = a.classList.contains("axis-ee") ? axisProgress : 1-axisProgress;
        attr(a,{opacity:Math.max(0,1-distance/.42)});
      });
      particles.forEach((node,k) => {
        const delay = 150*(i?k%100:99-k%100)/99;
        const p = Math.min(1,Math.max(0,(ms-delay)/690));
        const u = 1-(1-p)**5, breath = Math.sin(Math.PI*p);
        const [a,b,r] = live[k], [X,Y] = layouts[i][k];
        attr(node,{cx:a+(X-a)*u,cy:b+(Y-b)*u-breath*(k<100?5.5:4.2),r:r+(3.2-r)*u+.6*breath});
      });
      attr(plot,{points:seq(160).map(j => {
        const e = j*99.9/159;
        return [x(e),y(e)];
      }).join(" ")});
      attr(reference,{cx:x(92),cy:y(92)});
      draw();
      if (t<1) raf = requestAnimationFrame(frame);
    }
    frame(start);
  }
  bind("units", animate);
  reduced.addEventListener("change", () => { if (reduced.matches) animate(target); });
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
}
const stages = netCopy.stages,
  detail = netCopy.stageDetails;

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
  const dash = 'class="cycle" stroke-dasharray="5 4"';
  return svg(
    netCopy.stages[2],
    400,
    442,
    `<circle class="cutoff" cx="192" cy="262" r="62" fill="none" stroke="${blue}" stroke-width="2" stroke-dasharray="6 5"/>` +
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
    netCopy.stages[1],
    180,
    166,
    `<g class="wells"><circle class="probe" r="3" fill="${dark}"/>
      <path d="M6 23 Q40 149 73 64 Q90 22 107 64 Q139 120 174 23" fill="none" stroke="${blue}" stroke-width="2"/>
      ${map(
        [
          [41, 95],
          [138, 81],
        ],
        ([x, y],i) =>
          `<g class="well-tripod well-${i?"b":"a"}">`+map(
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
          ) + dot(x, y, 5, blue)+"</g>",
      )}
    </g>` +
      txt(41, 134, a) +
      txt(139, 134, b) +
      rect(30, 142, 120, 24, "var(--color-model-soft)") +
      txt(90, 159, mirror ? "χ(C̄) = −1" : "χ(C) = +1", 14, "middle", blue),
  );
}
const contrast = svg(
  netCopy.stages[3],
  180,
  182,
  txt(90, 14, netCopy.contrastShared, 13) +
    '<g class="calibrate">' + line(10, 100, 170, 100) +
    map(
      [60, 28, 45, 21],
      (v, i) =>
        rect(18 + i * 40, 100 - v, 17, v, i < 2 ? blue : ink) +
        txt(26 + i * 40, 117, "ABCD"[i], 12),
    ) +
    '<g class="emphasis">' + curve(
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
    "</g></g>" + txt(90, 139, netCopy.contrastPrior, 12) +
    '<g class="emphasis">' + line(90, 146, 90, 160, blue, 1.5) +
    curve(
      [
        [85, 155],
        [90, 160],
        [95, 155],
      ],
      blue,
      1.5,
    ) +
    "</g>" + txt(90, 178, netCopy.contrastRegime, 13, "middle", blue),
);
function energyAxis(mirror) {
  const v = Math.abs(D.cbs.ddg_signed_kcal_mol) * (mirror ? 1 : -1);
  return svg(
    netCopy.stages[4],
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
      `<rect class="ghost" x="90" y="46" height="18" width="${Math.abs(v)*26}" fill="none" stroke="${blue}" stroke-dasharray="3 3"/>` +
      rect(90, 46, Math.abs(v)*26, 18, blue) +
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
  tabs("mirror", netCopy.mirrorTabs) +
    '<div class="stages" id="stages">' +
    map(
      stages,
      (title, i) =>
        `<button><span>${i + 1}. ${title}</span><div class="diagram">${
          [
            '<div class="cat">' + D.svg.CBS + "</div>" + D.svg.Acetophenone,
            '<div id="energyWells"></div>',
            '<div class="cat">' +
              complexDrawing() +
              '</div><div id="paths"></div>',
            contrast,
            '<div id="signed"></div>',
          ][i]
        }</div><small>${netCopy.stageSubs[i]}</small></button>`,
    ) +
    '</div><div id="explain" aria-live="polite"></div><div class="readout blue" aria-live="polite">ŷ(C̄, S) + ŷ(C, S) = 0.000 kcal/mol</div>',
);
for (const [i,name] of ["CBS","Acetophenone"].entries()) {
  const el = document.querySelectorAll("#stages button:first-child svg")[i];
  el.insertAdjacentHTML("beforeend",map(D.anchors[name], ([x,y]) =>
    map([9,16],r => `<circle class="beacon" cx="${x}" cy="${y}" r="${r}" stroke="${blue}" stroke-width="2" fill="none"/>`)));
}
put("energyWells", wells(false));
put("signed", energyAxis(false));
let signedFrame, signedValue = -Math.abs(D.cbs.ddg_signed_kcal_mol);
function readSign() {
  cancelAnimationFrame(signedFrame);
  const start = performance.now(), from = signedValue;
  const chain = $("#chain"), magnitude = Math.abs(D.cbs.ddg_signed_kcal_mol);
  const to = chain.classList.contains("mirror") ? magnitude : -magnitude;
  function step(now) {
    const t = reduced.matches || chain.classList.contains("paused") || from===to ? 1 :
      Math.min(1,Math.max(0,now-start)/620);
    signedValue = from + (to-from)*t*t*(3-2*t);
    $("#signed text").textContent = (signedValue<0?"−":"+")+Math.abs(signedValue).toFixed(3);
    $("#signed rect:last-of-type").setAttribute("transform",`translate(90 0) scale(${signedValue/magnitude} 1) translate(-90 0)`);
    $("#signed .ghost").setAttribute("transform",`translate(90 0) scale(${-signedValue/magnitude} 1) translate(-90 0)`);
    if (t<1) signedFrame = requestAnimationFrame(step);
  }
  step(start);
}
reduced.addEventListener("change", readSign);
bind("mirror", (i, clicked) => {
  $("#chain").classList.toggle("mirror", !!i);
  const [a,b,chi] = document.querySelectorAll("#energyWells text");
  a.textContent = i?"pro-S":"pro-R";
  b.textContent = i?"pro-R":"pro-S";
  chi.textContent = i?"χ(C̄) = −1":"χ(C) = +1";
  if (clicked) settle($("#energyWells rect"),true);
  put("paths", i ? "pro-S / pro-R" : "pro-R / pro-S");
  readSign();
});
bind("stages", (i) => {
  $("#chain").classList.toggle("isolate", i === 2);
  $("#stages button:nth-child(3) small").textContent =
    i === 2 ? netCopy.stageDimmed : netCopy.stageSubs[2];
  put("explain", detail[i]);
});
// Fritsch-Carlson on unit-spaced checkpoint indices. Keep one set of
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
  return localizedModel(
    {
      "Pereira 2D GNN": "2D Reaction GNN",
      "DRFP-2048": "Reaction Fingerprints",
      "Sterimol + Vbur": "3D Steric Descriptors",
      "2D GNN / GATv2": "2D GNN / GATv2",
    }[label] || label,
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
  { arm: T.modelLabels?.["Baseline Mean"] ?? "Baseline mean", ys: D.dev_mean },
  { arm: "EE-Net", ys: D.dev_dc },
].map((row) => ({
  ...row,
  arm: localizedModel(row.arm),
  spline: pchip(row.ys),
}));
const checkpointTable = `<table class="sr-only"><caption>${IS_ZH ? "未见论文 MAE（kcal/mol）" : "Unseen-paper MAE (kcal/mol)"}</caption><thead><tr><th>${netCopy.benchHeaders[0]}</th>${map(D.dev_x, (n) => `<th>${n}k</th>`)}</tr></thead><tbody>${map(scalingSeries, (r) => `<tr><th>${r.arm}</th>${map(r.ys, (v) => `<td>${v}</td>`)}</tr>`)}</tbody></table>`;
put(
  "scaling",
  grid(
    `<h3>${netCopy.scalingH3}</h3>${netCopy.scalingSub}
<div class="plotWrap"><canvas id="scalePlot" role="img" aria-label="${netCopy.scalingAria}"></canvas></div>
<div class="row" id="checkpoints">${map(D.dev_x, (n) => `<button>${n}k</button>`)}</div>
<div class="row scale-controls"><button id="play">${netCopy.playScaling}</button><input type="range" id="size" min="0" max="1000" step="any" value="1000" aria-label="${netCopy.scaleSliderAria}"></div>
<output id="scaleValue" for="size" aria-live="off"></output>
${netCopy.scalingNote ? `<div class="note">${netCopy.scalingNote}</div>` : ""}${checkpointTable}`,
    `<h3>${netCopy.zsH3}</h3>` +
      tabs("firewall", netCopy.firewallTabs) +
      `<div class="scroll" id="ranking"></div><div class="note">${netCopy.zsNote}</div>`,
  ),
);
for (const b of document.querySelectorAll("#firewall button")) {
  const split = b.textContent.indexOf(" (");
  if (split>0) {
    const suffix = document.createElement("span");
    suffix.textContent = b.textContent.slice(split);
    b.textContent = b.textContent.slice(0,split);
    b.append(suffix);
  }
}
bind("firewall", (i) => {
  const rows = D.zs_public[i ? "S5" : "F6"]
    .slice()
    .sort((a, b) => a.Macro4 - b.Macro4);
  put(
    "ranking",
    `<table id="bench"><thead><tr>${map(netCopy.benchHeaders, (x) => `<th>${x}</th>`)}</tr></thead><tbody>` +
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
      this.textContent = verifyCopy.selectedCopy;
      return;
    }
    getSelection().removeAllRanges();
  }
  this.textContent = verifyCopy.copied;
  settle("#copy", true);
  setTimeout(() => (this.textContent = T.secResources.copyBib), 1800);
};

if (/^https:\/\//.test(D.chemrxivUrl)) {
  const link = document.createElement("a");
  link.href = D.chemrxivUrl;
  link.textContent = T.secResources.preprintRead;
  $(".pending").replaceWith(link);
  $(".actions").append(link.cloneNode(true));
}
const mobileLabels = {
  units: netCopy.unitTabsShort,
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
