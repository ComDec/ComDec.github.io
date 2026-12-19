"use strict";
(() => {
  const flip = (front, back) =>
    `<div class="flip grow"><div class="inner"><button class="face front">${front}</button><div class="face back" inert><button class="reverse" aria-label="Flip back">↺</button>${back}</div></div></div>`;
  function turn(card, on, focus = true) {
    card.toggleAttribute("data-flipped", on);
    card.querySelector(".front").inert = on;
    card.querySelector(".back").inert = !on;
    if (focus)
      card
        .querySelector(on ? ".reverse" : ".front")
        .focus({ preventScroll: true });
  }
  const act = (id, label, title, body) =>
    `<div class="act" id="ocsr-${id}"><b class="dark">${label}</b><h3>${title}</h3>${body}</div>`;
  const spread = (id, left, right) =>
    `<div class="assembly spread eq" id="${id}"><div>${left}</div><div>${right}</div><svg class="threads" aria-hidden="true"></svg></div>`;
  const scheme = (a, b) =>
    `<div class="reaction">${D.svg[a]}<span>→</span>${D.svg[b]}</div>`;
  const cases = [
    [
      "High-selectivity hit · 84% ee",
      "M0029",
      "Ag_12n",
      "ts6_08",
      83,
      84,
      [
        [
          16,
          "Optimization table",
          "Table S6, entry 8",
          "12n gives 83% yield and 84% ee.",
        ],
        [
          16,
          "Markush core and wavy bond",
          "Counteranion",
          "12 + n = 4-Ad-2,6-iPr₂C₆H₂. The caption says iPr₃.",
        ],
        [
          12,
          "Cross-page co-ligand",
          "Ligand 5",
          "The label on S16 resolves to (S,S,S)-Ligand 5.",
        ],
        [
          5,
          "Method C protocol",
          "Method C",
          "0.1 mmol, shielded with Al foil. 120 °C · 16 h · Ar. Analyze by chiral HPLC (S16, note b).",
        ],
      ],
    ],
    [
      "Hidden SI failure · 0% ee",
      "M0080",
      "(S)-SEGPHOS",
      "s1_08",
      16,
      0,
      [
        [
          6,
          "Negative result",
          "Scheme S1, ligand 8",
          "16% yield and 0% ee with (S)-SEGPHOS.",
        ],
        [
          6,
          "Scheme header",
          "Reaction conditions",
          "[Rh(COD)Cl]₂ in p-xylene at 120 °C.",
        ],
        [
          11,
          "Counteranion control",
          "Table S3, entry 5",
          "Adding Ag-(S)-TRIP gives 88% ee at trace yield (<3%). Linked control ts3_05.",
        ],
        [
          10,
          "Markush key",
          "Figure S1",
          "Core 12 with d = TRIP identifies Ag-(S)-TRIP.",
        ],
      ],
    ],
    [
      "Enantiomer inversion · -93% ee",
      "M0073",
      "(R,R,R)-S8",
      "scheme_s2_03",
      15,
      -93,
      [
        [
          13,
          "Scheme drawing and sign flip",
          "Scheme S2, ligand 3",
          "(R,R,R)-S8 gives 15% yield and -93% ee.",
        ],
        [
          13,
          "Default scheme header",
          "Entry 3 overrides the header",
          "“Using Ag-(R)-TRIP instead of Ag-(S)-TRIP”",
        ],
        [
          10,
          "Markush structure",
          "Figure S1",
          "Core 12 with d = TRIP. The override inverts the axis to (R).",
        ],
        [
          12,
          "Method B footnote",
          "Method B",
          "DCM/COD for 4 h, then a 0.22 µm microfilter and vacuum. Heat in p-xylene at 120 °C.",
        ],
      ],
    ],
  ];
  put(
    "acts",
    act(
      "scan",
      "One pass, every structure",
      "Every drawing, read in place",
      `<p>Printed schemes, crowded catalysts, Markush fragments and handwritten bench sketches enter in a single pass. Every structure is redrawn pixel-for-pixel over its own ink.</p>
<div class="wall"><canvas id="scanBeam"></canvas><div id="mosaic"></div></div>
<div class="row"><button id="again">Scan again</button><input id="scan" type="range" aria-label="Scan position" step="1" value="0"><output id="structured">0 / 52 structured</output></div><dialog id="inspector" aria-label="Structure inspector"><div class="row"><button id="prevMol">Previous</button><button id="nextMol">Next</button><button id="closeMol">Close</button></div>${flip("", "<div id='wall3d'></div><div id='flat'></div><div id='wallIdentity'></div>")}</dialog>`,
    ) +
      act(
        "paper",
        "Cross-page assembly",
        "Scattered across a supplement, assembled into one reaction",
        tabs(
          "cases",
          cases.map((c) => c[0]),
        ) +
          spread(
            "si",
            '<div id="slivers"></div>',
            tabs("format", ["Record", "JSON"]) +
              `<div id="record"><div id="fields"></div>${flip("", `<select id="library" aria-label="SI conformer">${map(Object.values(D.siGeometries), (g) => `<option value="${g.id}">${g.id} · ${g.label}</option>`)}</select><div id="si3d"></div><label><input type="checkbox" id="siH" checked> Hide non-polar H</label><div id="siIdentity"></div>`)}</div><pre id="ord" hidden></pre>`,
          ),
      ) +
      act(
        "notebook",
        "Bench to record",
        "From a bench page to a lab record",
        tabs("pages", [
          '<span class="long">Page 180 · Dihydropyrone sequence (83% and 74%)</span><span class="short">Page 180</span>',
          '<span class="long">Page 054 · Esterification to diazo transfer (90%)</span><span class="short">Page 054</span>',
        ]) +
          spread(
            "lab",
            '<div id="hand"></div>',
            tabs("steps", ["Step 1", "Step 2"]) +
              `<div id="elr" class="grow"></div><div class="foot" id="ledgerSmiles"></div>`,
          ),
      ) +
      act(
        "mechanism",
        "Textbook mechanism",
        "A palladium cycle in fifteen states",
        spread(
          "mech",
          '<div id="clues"></div>',
          `<h4>Directed catalytic cycle</h4>${tabs("phases", ["All 15", "O₂ activation", "Isocyanide insertion", "CMD C-H", "Elimination"])}<div id="network"></div><b>DFT free energy · kcal/mol</b><div id="profile" class="grow"></div><div id="state"></div><div class="row foot"><button id="backStep">Step back</button><button id="nextStep">Step next</button><button id="playPath">Play cycle</button><input aria-label="Reaction coordinate" id="coordinate" type="range" min="0" max="14"></div>`,
        ),
      ),
  );
  function Convergence(root, links, outputs = []) {
    const layer = root.querySelector(".threads"),
      lab = root.id === "lab";
    let pending = false;
    const request = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(draw);
      }
    };
    const observer = new ResizeObserver(request);
    function mark(i) {
      root
        .querySelectorAll("[data-link]")
        .forEach((e) => e.classList.toggle("lit", +e.dataset.link === i));
      layer
        .querySelectorAll("g")
        .forEach(
          (g, k) => (g.style.opacity = i == null ? 1 : i === k ? 0.96 : 0.16),
        );
    }
    function draw() {
      pending = false;
      const box = root.getBoundingClientRect(),
        left = root.children[0].getBoundingClientRect(),
        right = root.children[1].getBoundingClientRect();
      const mobile = right.top >= left.bottom - 1;
      const cx = mobile
          ? box.width / 2
          : (left.right + right.left) / 2 - box.left,
        cy = mobile
          ? left.bottom - box.top + 24
          : Math.min(left.height, right.height) * 0.44;
      const ring = dot(cx, cy, 10, paper, dark) + dot(cx, cy, 5, ink);
      if (mobile) {
        layer.innerHTML = lab
          ? ""
          : line(cx, cy - 24, cx, cy + 24, dark) + ring;
        return;
      }
      const path = (x, y, X, Y) =>
        `M${x} ${y} C${(x + X) / 2} ${y} ${(x + X) / 2} ${Y} ${X} ${Y}`;
      layer.innerHTML =
        map(links(), ([src, dst, exit], i) => {
          const a = src.getBoundingClientRect(),
            b = dst?.getBoundingClientRect();
          const x =
              (exit ? left.left + exit[0] * left.width : a.right) - box.left,
            y =
              (exit ? left.top + exit[1] * left.height : a.top + a.height / 2) -
              box.top;
          const X = b ? b.left - box.left - (lab ? 0 : 8) : cx,
            Y = b ? b.top + b.height / 2 - box.top : cy;
          const edge = left.right - box.left;
          const d = lab
            ? `M${x} ${y} H${edge} ` + path(edge, y, X, Y)
            : path(x, y, cx, cy) + (b ? path(cx, cy, X, Y) : "");
          return `<g fill="none" stroke="${dark}"><path d="${d}" opacity=".32"/><path class="flow" d="${d}" stroke-width="2"/>${dot(x, y, 3, dark) + (b ? dot(X, Y, 3, dark) : "")}</g>`;
        }) +
        map(outputs, (el) => {
          const b = el.getBoundingClientRect(),
            x = b.left - box.left,
            y = b.top + b.height / 2 - box.top;
          return `<path fill="none" stroke="${dark}" opacity=".45" d="${path(cx, cy, x, y)}"/>${dot(x, y, 3, dark)}`;
        }) +
        (lab ? "" : ring);
    }
    return () => {
      observer.disconnect();
      observer.observe(root);
      outputs.forEach((el) => observer.observe(el));
      links().forEach(([a, b], i) => {
        for (const e of [a, b].filter(Boolean)) {
          observer.observe(e);
          e.dataset.link = i;
          if (root.id !== "mech") e.dataset.point = String(i);
          e.dataset.tip = e.getAttribute("aria-label") || e.textContent.trim();
        }
      });
      root.querySelectorAll("[data-link]").forEach((e) => {
        e.onpointerenter = e.onfocusin = () => mark(+e.dataset.link);
        e.onpointerleave = e.onfocusout = () => mark(null);
      });
      request();
    };
  }
  const connect = (id, fn, outputs) => Convergence($("#" + id), fn, outputs);
  const linkSI = connect("si", () =>
    Array.from($("#slivers").children, (el, i) => [
      el,
      $("#record").hidden
        ? $("#ord")
        : $("#fields").querySelectorAll(".field")[i],
    ]),
  );
  const siViewer = Viewers.molecule("si3d");
  siViewer.hide(true);
  $("#siH").onchange = (e) => siViewer.hide(e.target.checked);
  function conform(id) {
    const g = D.siGeometries[id];
    $("#library").value = id;
    siViewer.show({ ...g, elements: g.atoms });
    identity(
      "siIdentity",
      `Remote GFN2-xTB · ${id} · ${g.label} · ${g.formula} · ${g.mw.toFixed(2)} g/mol`,
      g.canonical,
    );
  }
  $("#library").onchange = (e) => conform(e.target.value);
  bind("cases", (k) => {
    const [, id, name, rid, y, ee, regions] = cases[k],
      system = [
        "[Rh(COD)Cl]₂",
        ...[["(S,S,S)-5", "12n"], [name], ["Ag-(R)-TRIP", name]][k],
      ],
      g = D.siGeometries[id];
    put(
      "slivers",
      map(
        regions,
        ([n, title], i) =>
          `<div tabindex="0"><b>p. S${n}</b> ${title}<img loading="lazy" alt="${title}, page S${n}" src="assets/${k === 2 && i === 2 ? "s2d" : "s" + (k + 1) + "abcd"[i]}.png"></div>`,
      ),
    );
    for (let img of document.querySelectorAll("#slivers img")) {
      const [w, h] = D.sliverSizes[img.src.split("/").pop().split(".")[0]];
      img.width = w;
      img.height = h;
    }
    put(
      "fields",
      `<h4>${name} · ${id}</h4>${scheme("M0001", "M0008")}<div class="reaction">10a → 11a</div>` +
        map(
          regions,
          ([n, , title, text]) =>
            `<div class="field" tabindex="0"><small>S${n}</small><b>${title}</b> ${text}</div>`,
        ) +
        `<div class="field"><small>S${regions[0][0]}</small><b>Catalytic system</b> ${system.join(" + ")} in p-xylene (0.05 M)</div><div class="field">Axial dihedral ${g.axial_dihedral_deg > 0 ? "+" : ""}${g.axial_dihedral_deg.toFixed(1)}° · ΔΔG‡ = ${["+1.91", "0", "-2.59"][k]} kcal/mol at 120 °C</div><small>Assembled from ${new Set(regions.map((r) => r[0])).size} pages · 4 multimodal regions</small>`,
    );
    const component = (type, value, reaction_role) => ({
      identifiers: [{ type, value }],
      reaction_role,
    });
    $("#ord").textContent = JSON.stringify(
      {
        reaction_id: rid,
        inputs: {
          substrate: { components: [component("NAME", "10a", "REACTANT")] },
          catalyst: {
            components: system.map((label) => {
              const item = component("NAME", label, "CATALYST");
              if (label === (k === 0 ? "12n" : name))
                item.identifiers.push({ type: "SMILES", value: g.canonical });
              return item;
            }),
          },
          solvent: { components: [component("NAME", "p-xylene", "SOLVENT")] },
        },
        conditions: {
          temperature: { setpoint: { units: "CELSIUS", value: 120 } },
        },
        outcomes: [
          {
            products: [
              {
                identifiers: [{ type: "NAME", value: "11a" }],
                measurements: [
                  { type: "YIELD", percentage: { value: y } },
                  {
                    type: "SELECTIVITY",
                    selectivity: { type: "EE" },
                    percentage: { value: Math.abs(ee) },
                  },
                ],
              },
            ],
          },
        ],
        notes: {
          procedure_details: regions.map((r) => r[3]).join(" ") +
            (ee < 0 ? " Opposite enantiomer (" + ee + "% signed ee)." : ""),
        },
      },
      null,
      2,
    );
    const card = $("#si .flip");
    siViewer.show(null);
    turn(card, false, false);
    card.querySelector(".front").innerHTML =
      `<b>${name} · axial ${g.axial_dihedral_deg.toFixed(1)}°</b>${D.svg[id]}<span>${g.formula} · ${g.mw.toFixed(2)} g/mol</span><b class="dark">Flip for SMILES &amp; 3D ↻</b>`;
    card.querySelector(".front").onclick = () => {
      conform(id);
      turn(card, true);
    };
    card.querySelector(".reverse").onclick = () => {
      turn(card, false);
      siViewer.show(null);
    };
    const highlights = new Set([
      y + "% yield", ee + "% ee", ["4-Ad-2,6-iPr₂C₆H₂", "Ag-(S)-TRIP", "Ag-(R)-TRIP"][k],
      k ? "120 °C" : "120 °C · 16 h · Ar", ["+1.91", "0", "-2.59"][k] + " kcal/mol",
    ]);
    for (let field of document.querySelectorAll("#fields .field")) {
      field.innerHTML = field.innerHTML
        .replace("The caption says iPr₃.", "<del>caption: iPr₃</del>")
        .replace(
          /-?\d+% (?:yield|ee)|Ag-\([RS]\)-TRIP|4-Ad-2,6-iPr₂C₆H₂|[+-]?[0-9.]+ kcal\/mol|120 °C(?: · 16 h · Ar)?/g,
          (x) => (highlights.delete(x) ? `<span class="mark">${x}</span>` : x),
        );
    }
    bind("format", (i) => {
      $("#record").hidden = !!i;
      $("#ord").hidden = !i;
      linkSI();
    });
  });
  function identity(id, info, smiles) {
    put(
      id,
      `<div>${info}</div><button>Copy SMILES</button> Canonical SMILES<code></code>`,
    );
    const root = $("#" + id);
    root.querySelector("code").textContent = smiles;
    root.querySelector("button").onclick = async function () {
      try {
        await navigator.clipboard.writeText(smiles);
        this.textContent = "Copied";
      } catch {
        const selection = getSelection();
        selection.selectAllChildren(root.querySelector("code"));
        this.textContent = "Selected for copying";
      }
    };
  }

  const dialog = $("#inspector"),
    card = dialog.querySelector(".flip");
  let viewer;
  Viewers.wall((index, preview, trigger) => {
    function select(i) {
      index = (i + 52) % 52;
      const t = D.scanWall[index],
        front = card.querySelector(".front");
      viewer?.show(null);
      turn(card, false, false);
      front.innerHTML = `<b>${t.name}</b><span class="pair"></span><span>${t.kind} · ${t.points.length / 2} atoms · ${t.bonds.length} bonds</span><b class="dark">Flip for SMILES &amp; ${t.geo ? "3D" : "2D"} ↻</b>`;
      front.querySelector(".pair").append(...preview(index));
      front.onclick = () => {
        $("#wall3d").hidden = !t.geo;
        put("flat", "");
        if (t.geo) {
          viewer ??= Viewers.molecule("wall3d");
          const g = D.siGeometries[t.geo] || D.geometries[t.geo];
          $("#wall3d .viewTools").children[2].click();
          viewer.show({ ...g, elements: g.atoms || g.elements });
        } else $("#flat").append(preview(index)[1]);
        identity(
          "wallIdentity",
          t.geo
            ? (t.geoKind === "resolved"
                ? "Resolved catalyst 3D"
                : "3D conformer") + " · remote GFN2-xTB"
            : "2D · " + t.kind,
          t.smiles,
        );
        turn(card, true);
      };
      front.focus({ preventScroll: true });
    }
    card.querySelector(".reverse").onclick = () => {
      turn(card, false);
      viewer?.show(null);
    };
    $("#closeMol").onclick = () => dialog.close();
    $("#prevMol").onclick = () => select(index - 1);
    $("#nextMol").onclick = () => select(index + 1);
    dialog.onkeydown = (e) => {
      if (e.target.closest("canvas, .flip[data-flipped] .back, .flip.is-flipped .back")) return;
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        select(index + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    dialog.onclose = () => {
      viewer?.show(null);
      turn(card, false, false);
      trigger.focus({ preventScroll: true });
    };
    dialog.showModal();
    select(index);
  });
  const entries = [
    [
      [0.295, 0.162, 0.375, 0.262],
      [0.598, 0.138, 0.788, 0.278],
      [0.39, 0.128, 0.555, 0.252],
      [0.292, 0.264, 0.555, 0.312],
      [0.22, 0.318, 0.892, 0.428],
      [0.232, 0.435, 0.858, 0.556],
      [0.58, 0.498, 0.742, 0.548],
      [0.208, 0.288, 0.373, 0.478, 0.532],
      ["A||||1 mL", "NBS||||3.95 g", "BPO||||136 mg", "CCl₄||||5 mL"],
      [
        "Combine NBS, BPO and A in a flask. Add CCl₄.",
        "Heat in an oil bath at 95 °C for 14 h.",
      ],
    ],
    [
      [0.215, 0.588, 0.348, 0.718],
      [0.53, 0.578, 0.802, 0.698],
      [0.35, 0.6, 0.52, 0.695],
      [0.215, 0.702, 0.478, 0.748],
      [0.205, 0.746, 0.982, 0.845],
      [0.378, 0.848, 0.49, 0.952],
      [0.492, 0.92, 0.63, 0.968],
      [0.638, 0.725, 0.795, 0.917, 0.959],
      ["B||||1.2 g", "Et₃N||||3.7 mL", "CHCl₃||||20 mL"],
      [
        "Add CHCl₃ to B, then add Et₃N at 0 °C.",
        "Stir for 4 h at 0 °C and purify by column chromatography.",
      ],
    ],
    [
      [0.1, 0.12, 0.308, 0.185],
      [0.455, 0.124, 0.65, 0.194],
      [0.312, 0.098, 0.463, 0.185],
      [0.018, 0.21, 0.24, 0.35],
      [0.14, 0.36, 0.968, 0.434],
      null,
      [0.06, 0.033, 0.31, 0.075],
      [0.055, 0.134, 0.174, 0.28, 0.397],
      ["Acid|215.05|1|10|2.15 g", "EtOH||||", "H₂SO₄||||1 mL"],
      [
        "Dissolve the acid in ethanol. Add concentrated sulfuric acid.",
        "Reflux for about 2 h, evaporate and extract with DCM.",
      ],
    ],
    [
      [0.455, 0.124, 0.65, 0.194],
      [0.775, 0.1, 0.965, 0.228],
      [0.646, 0.09, 0.783, 0.178],
      [0.618, 0.258, 0.782, 0.314],
      [0.14, 0.432, 0.892, 0.502],
      null,
      [0.3, 0.51, 0.538, 0.556],
      [0.128, 0.168, 0.286, 0.467, 0.533],
      ["TosN₃|197.21|1.2||2 mL", "DBU|152.24|~1.2||~1.5 mL", "MeCN||||"],
      [
        "Add TosN₃ and DBU in acetonitrile. Leave overnight at room temperature.",
        "Remove solvent, extract with ethyl acetate and purify by column chromatography (2 g).",
      ],
    ],
  ];
  const labLinks = connect("lab", () =>
    Array.from(document.querySelectorAll("#hand [data-exit]"), (el) => [
      el,
      $("#elr [data-link='" + el.dataset.link + "']"),
      el.dataset.exit.split(",").map(Number),
    ]),
  );
  const table = (head, rows) =>
    `<table><thead><tr>${map(head.split("|"), (s) => `<th>${s}</th>`)}</tr></thead><tbody>${map(rows, (s) => `<tr>${map(s.split("|"), (v) => `<td>${v || "·"}</td>`)}</tr>`)}</tbody></table>`;
  const plate = (k) =>
    svg(
      "TLC schematic, starting material, co-spot and product",
      70,
      100,
      `<rect x="2" y="2" width="66" height="96" fill="none" stroke="${ink}"/>` +
        line(2, 16, 68, 16, ink) +
        line(2, 80, 68, 80, ink) +
        map(
          [13, 34, 56],
          (x, j) =>
            dot(x, 80, 1.7, ink) +
            (j < 2 ? dot(x, k ? 42 : 44, 3, ink) : "") +
            (j > 0 ? dot(x, k ? 63 : 62, 3, ink) : ""),
        ),
    );
  bind("pages", (i) => {
    const p = D.pages[i];
    bind("steps", (k) => {
      const step = p.steps[k],
        entry = entries[i * 2 + k],
        ys = entry[7],
        names =
          i && !k
            ? ["date", "structure", "reagents", "stoich", "conditions"]
            : i
              ? ["structure", "reagents", "stoich", "conditions", "yield"]
              : ["structure", "reagents", "conditions", "analytics", "yield"];
      const targets =
        i && !k ? [6, 1, 2, 3, 4] : i ? [1, 2, 3, 4, 6] : [1, 3, 4, 5, 6];
      put(
        "hand",
        `<img loading="lazy" src="assets/nb_${p.id}.jpg" width="831" height="${i ? 1134 : 1152}" alt="Notebook page ${i ? "054" : "180"}">` +
          map([1 - k, k], (s) =>
            map(i && !s ? [6, 0, 1, 2, 3, 4, 5] : seq(7), (j) => {
              const box = entries[i * 2 + s][j];
              if (!box || (i && s !== k && j === 1 - s)) return "";
              const [a, b, x, y] = box,
                n = targets.indexOf(j),
                link = n < 0 ? (j === 0 ? 0 : 1) : n;
              return `<button aria-label="Step ${s + 1} ${names[link]}" data-step="${s}" data-box="${j}" ${s === k ? `data-link="${link}" ${n >= 0 ? `data-exit="${x},${ys[n]}"` : ""}` : ""} style="left:${a * 100}%;top:${b * 100}%;width:${(x - a) * 100}%;height:${(y - b) * 100}%">${s === k && n >= 0 ? `<i>${n + 1}</i>` : ""}</button>`;
            }),
          ),
      );
      const field = (name, text) => {
        const n = names.indexOf(name);
        return `<div class="field" data-elr-target="${name}" tabindex="0" ${n >= 0 && n < ys.length ? `data-link="${n}"><i>${n + 1}</i>` : ">"}${text}</div>`;
      };
      put(
        "elr",
        `<b ${i && !k ? 'data-link="0" tabindex="0"' : ""}>Entry ${i ? "054" : "180"}-${k + 1} · ${i ? "2023-03-08" : "2025-01-15"} · Step ${k + 1} of 2</b>` +
          field(
            "structure",
            `<h4>${step.title}</h4>${scheme(p.structures[k].id, p.structures[k + 1].id)}`,
          ) +
          (i
            ? field(
                "reagents",
                k ? "TosN₃ and DBU in MeCN" : "EtOH and concentrated H₂SO₄",
              )
            : "") +
          field(
            i ? "stoich" : "reagents",
            table("Reagent|MW|equiv|mmol|mass/vol", entry[8]) +
              (i && k
                ? '<div class="caption">(1.5 mL ≈ 1.0 eq at 10 mmol; notebook lists 1.2 eq)</div>'
                : ""),
          ) +
          field(
            "conditions",
            `<ol>${map(entry[9], (s) => `<li>${s}</li>`)}</ol>`,
          ) +
          field(
            "analytics",
            i
              ? "No TLC or LC-MS recorded"
              : `<div class="plate">${plate(k)} TLC schematic ${k ? "" : " · PE/EA 5:1"} · LC-MS checked</div>`,
          ) +
          field(
            "yield",
            `<strong class="mark">${step.reported ? step.reported + "% reported" + (i ? ", basis unspecified" : "") : "No separate yield"}</strong>`,
          ),
      );
      const strings = [...p.structures.map((s) => s.smiles), step.reaction];
      put(
        "ledgerSmiles",
        "<b>Canonical SMILES</b>" +
          map(
            [
              "Substrate",
              "Intermediate",
              "Product",
              step.reconstructed
                ? "Reaction SMILES (reconstructed)"
                : "Reaction SMILES",
            ],
            (label, j) =>
              `<div>${label}<code>${strings[j]}</code><button>Copy</button></div>`,
          ),
      );
      $("#ledgerSmiles")
        .querySelectorAll("button")
        .forEach(
          (b, j) =>
            (b.onclick = async () => {
              try {
                await navigator.clipboard.writeText(strings[j]);
              } catch {
                getSelection().selectAllChildren(b.previousElementSibling);
                b.textContent = "Selected";
                return;
              }
              b.textContent = "Copied";
            }),
        );
      for (const b of $("#hand").querySelectorAll("button"))
        b.onclick = () => {
          const s = +b.dataset.step,
            j = +b.dataset.box;
          if (s !== k) $("#steps").children[s].click();
        };
      labLinks();
    });
  });

  const energies = [
    0, 8.8, 5.5, 14.6, 4.9, 16.6, 1, 22.9, 2.7, 18.1, -6.8, 20.5, -3.5, 7,
    -32.9,
  ];
  const roles = [
    "Pd(0) tris(isocyanide)",
    "O₂ binds, tBuNC leaves",
    "Peroxo complex",
    "Amide proton transfer",
    "Hydroperoxo complex",
    "H₂O₂ release",
    "Bis(amidate) complex",
    "Highest peak · isocyanide insertion",
    "Carbamimidoyl Pd(II)",
    "Acyl migration",
    "Resting state",
    "CMD C-H cleavage · amide leaves",
    "Cyclopalladated intermediate",
    "Reductive elimination",
    "Product release · tBuNC restores Pd(0)",
  ];
  const label = (i) => "5-" + (237 + (i % 14)) + (i % 2 ? "ts" : "");
  const overall = "Overall aerobic Pd(0)/Pd(II) C-H annulation";
  const scan = (i) =>
    `<img src="assets/fig528-${i}.png" width="${D.bookSizes[i][0]}" height="${D.bookSizes[i][1]}" alt="${i === 15 ? "Overall reaction" : label(i)}">`;
  put(
    "clues",
    map(
      [[15], [7, 9, 11, 13], [0, 6, 10, 12]],
      (band, j) =>
        `<div><b>${["Overall reaction", "Transition states", "Intermediates"][j]}</b><div class="band">${map(band, (i) => `<button data-state="${i % 15}" data-point="${i % 15}" aria-label="${i === 15 ? overall : label(i)}" title="${i === 15 ? overall : label(i)}">${scan(i)}${i === 15 ? "" : label(i)}</button>`)}</div></div>`,
    ) +
      `<div>Yu Lan describes aerobic Pd(0)/Pd(II) oxidative coupling in dioxane at 80 °C (Wiley-VCH 2021, Fig. 5.28, p. 213, after Dang et al., JACS 2016, 138, 2712). The profile uses M06-L/6-311++G(d,p)(SDD)/SMD(dioxane)//B3LYP/6-31G(d,p)(SDD).</div>`,
  );
  const X = (i) => 46 + i * 31,
    Y = (e) => 26 + (25 - e) * 3.65,
    phase = (i) => (i < 7 ? 1 : i < 10 ? 2 : i < 13 ? 3 : 4);
  let active = 7,
    timer,
    filter = 0;
  const energy = (i) => (energies[i] > 0 ? "+" : "") + energies[i].toFixed(1);
  const marks = (fn) =>
    map(energies, (e, i) =>
      pick(
        i,
        label(i) + " · " + energy(i) + " · " + roles[i],
        fn(X(i), Y(e), i, [7, 10, 11].includes(i) ? deep : ink),
      ),
    );
  put(
    "network",
    svg(
      "Catalytic turnover",
      514,
      81,
      line(46, 18, 480, 18) +
        `<path d="M480 18 Q510 69 458 69 H46 Q10 69 41 27 l-4 8 m4-8 5 8" fill="none" stroke="${dark}"/>` +
        marks(
          (x, y, i, c) =>
            dot(x, 18, 6, c) +
            txt(x, 46, 237 + (i % 14), 12) +
            (i < 14 ? txt(x + 15, 22, "›", 16) : ""),
        ),
    ),
  );
  put(
    "profile",
    svg(
      "Free energy",
      514,
      274,
      map(
        [25, 10, 0, -10, -20, -35],
        (e) => txt(29, Y(e) + 4, e, 12, "end") + line(34, Y(e), 501, Y(e)),
      ) +
        map(energies.slice(1), (e, i) =>
          line(X(i) + 9, Y(energies[i]), X(i + 1) - 9, Y(e), ink, 1.6),
        ) +
        line(
          X(10),
          Y(-6.8),
          X(10),
          Y(20.5),
          dark,
          2,
          'stroke-dasharray="4 3"',
        ) +
        marks(
          (x, y, i, c) =>
            line(x - 10, y, x + 10, y, c, 3) +
            dot(x, y, 4, paper, c) +
            txt(x, y + (i % 2 ? -10 : 18), energy(i), 12, "middle", c),
        ),
    ) +
      "<b class='dark'>5-244ts · highest peak +22.9 kcal/mol</b><br>5-247 → 5-248ts · energetic span 27.3 kcal/mol (CMD C-H cleavage)",
  );
  function show(i) {
    active = (i + 15) % 15;
    $("#coordinate").value = active;
    const [amide, isonitrile, product] = D.bookOrganic;
    const organic =
      active === 14
        ? "Product · " + product
        : [3, 5, 11].includes(active)
          ? "Amide · " + amide
          : [0, 1, 7].includes(active)
            ? "tBuNC · " + isonitrile
            : "";
    put(
      "state",
      scan(active) +
        `<div><b>${label(active)} · ΔG ${energy(active)} kcal/mol</b><br>${roles[active]}${organic ? `<code>${organic}</code>` : ""}</div>`,
    );
    document.querySelectorAll("#mech [data-point]").forEach((el) => {
      const n = +el.dataset.point;
      el.classList.toggle("current", n === active);
      el.classList.toggle("muted", !!filter && phase(n) !== filter);
    });
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    $("#playPath").textContent = "Play cycle";
  }
  function choose(i) {
    stop();
    if (filter && phase((i + 15) % 15) !== filter)
      $("#phases").firstChild.click();
    show(i);
  }
  bind("phases", (k) => {
    stop();
    filter = k;
    show(k ? [0, 0, 7, 10, 13][k] : active);
  });
  document.querySelectorAll("#mech [data-point]").forEach((el) => {
    el.onclick = () => choose(+el.dataset.point);
  });
  $("#coordinate").oninput = (e) => choose(+e.target.value);
  $("#backStep").onclick = () => choose(active - 1);
  $("#nextStep").onclick = () => choose(active + 1);
  $("#playPath").onclick = () => {
    if (timer) return stop();
    $("#phases").firstChild.click();
    $("#playPath").textContent = "Pause cycle";
    timer = setInterval(() => show(active + 1), 1100);
  };
  connect("mech", () => Array.from($("#clues").children, (x) => [x]), [
    $("#network"),
    $("#profile"),
  ])();
})();
