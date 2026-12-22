"use strict";
(() => {
  const V = verifyCopy,
    ELR = window.DARKCHEM_COPY.en.secVerify;
  const flip = (front, back) =>
    `<div class="flip grow"><div class="inner"><button class="face front" aria-expanded="false">${front}</button><div class="face back" inert><button class="reverse" aria-label="${V.flipBackAria}">↺</button>${back}<small class="flipHint">${V.flipHintBack}</small></div></div></div>`;
  function turn(card, on, focus = true) {
    card.toggleAttribute("data-flipped", on);
    const front = card.querySelector(".front");
    front.setAttribute("aria-expanded", on);
    front.inert = on;
    card.querySelector(".back").inert = !on;
    // A hidden face cannot receive focus until the midpoint.
    const target = on ? card.querySelector(".reverse") : front;
    const focusFace = () => {
      if (card.hasAttribute("data-flipped") === on)
        target.focus({ preventScroll: true });
    };
    if (focus) {
      const face = target.closest(".face");
      if (getComputedStyle(face).visibility === "visible") focusFace();
      else face.addEventListener("transitionend", focusFace, { once: true });
    }
  }
  const act = (id, label, title, body) =>
    `<div class="act" id="ocsr-${id}">${label ? `<b class="dark">${label}</b>` : ""}<h3>${title}</h3>${body}</div>`;
  const spread = (id, left, right) =>
    `<div class="assembly spread eq" id="${id}"><div>${left}</div><div>${right}</div><svg class="threads" aria-hidden="true"></svg></div>`;
  const scheme = (a, b) =>
    `<div class="reaction">${D.svg[a]}<span>→</span>${D.svg[b]}</div>`;
  const cases = [
    ["M0029", "Ag_12n", "ts6_08", 83, 84, [16, 16, 12, 5]],
    ["M0080", "(S)-SEGPHOS", "s1_08", 16, 0, [6, 6, 11, 10]],
    ["M0073", "(R,R,R)-S8", "scheme_s2_03", 15, -93, [13, 13, 10, 12]],
  ].map(([id, name, rid, y, ee, pages], i) => {
    const { tab, regions } = V.siCases[i];
    return [
      tab,
      id,
      name,
      rid,
      y,
      ee,
      regions.map((row, j) => [pages[j], ...row]),
    ];
  });

  put(
    "acts",
    act(
      "scan",
      V.part0Eyebrow,
      V.part0H3,
      `<p>${V.part0P}</p>
<div class="wall"><canvas id="scanBeam"></canvas><div id="mosaic"></div></div>
<div class="row"><button id="again">${V.scanAgain}</button><input id="scan" type="range" aria-label="${V.scanSliderAria}" step="1" value="0"><output id="structured">${fmt(V.structuredFmt, { count: 0 })}</output></div><dialog id="inspector" aria-label="${V.inspectorAria}"><div class="row"><button id="prevMol">${V.prevMol}</button><button id="nextMol">${V.nextMol}</button><button id="closeMol">${V.closeMol}</button></div>${flip("", "<div id='wall3d'></div><div id='flat'></div><div id='wallIdentity'></div>")}</dialog>`,
    ) +
      act(
        "paper",
        V.act1Eyebrow,
        V.act1H3,
        tabs(
          "cases",
          cases.map((c) => c[0]),
        ) +
          spread(
            "si",
            '<div id="slivers"></div>',
            tabs("format", [V.recordTab, V.jsonTab]) +
              `<div id="record"><div id="fields"></div><div class="ligand-pair grow">${map(["si", "partner"], (id) => flip("", `<div class="ligView" id="${id}3d"></div><div class="ligInfo" id="${id}Identity"></div>`))}</div><div class="foot"><button class="lig-trigger" role="combobox" aria-controls="lig-listbox" aria-expanded="false" aria-haspopup="listbox" aria-labelledby="lig-label lig-value"><span class="sr-only" id="lig-label">${V.siSelectAria}</span><span id="lig-value"></span><svg aria-hidden="true" viewBox="0 0 12 12"><path d="M1 4L6 9L11 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><select id="library" class="sr-only" tabindex="-1" aria-hidden="true" title="${V.browseAll12}" aria-label="${V.siSelectAria}">${map(Object.values(D.siGeometries), (g) => `<option value="${g.id}">${g.id} · ${g.label}</option>`)}</select><label><input type="checkbox" id="siH" checked> ${V.hideNonPolarH}</label></div></div><pre id="ord" hidden></pre>`,
          ),
      ) +
      act(
        "notebook",
        V.act2Eyebrow,
        V.act2H3,
        tabs("pages", [
          `<span class="long">${V.page1Long}</span><span class="short">${V.page1Short}</span>`,
          `<span class="long">${V.page2Long}</span><span class="short">${V.page2Short}</span>`,
        ]) +
          spread(
            "lab",
            '<div id="hand"></div>',
            tabs("steps", [V.step1, V.step2]) +
              `<div id="elr" lang="en" class="grow"></div><div class="foot" id="ledgerSmiles"></div>`,
          ),
      ) +
      act(
        "mechanism",
        V.act3Eyebrow,
        V.act3H3,
        spread(
          "mech",
          '<div id="clues"></div>',
          tabs("phases", V.mechTabs) +
            tabs("mechView", V.mechViewTabs) +
            `<div id="profile"></div><div id="transfer" class="grow"><small>${V.xtbPathNote}</small><div id="ts3d"></div><div id="readout"><b id="phase"></b><div id="distances"></div></div></div><pre id="graph" class="grow" hidden></pre><div class="row foot"><button id="playPath">${V.playTransfer}</button><input aria-label="${V.coordAria}" id="coordinate" type="range" min="0" max="1000" value="500"><label><input type="checkbox" id="tsH" checked> ${V.hideNonPolarH}</label></div>`,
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
    root.addEventListener("animationend", e => {
      if (e.animationName === "settle-in") request();
    });
    root.addEventListener("transitionend", e => {
      if (e.propertyName === "transform" && e.target.matches("#slivers > div,#clues > div")) request();
    });
    function mark(i) {
      root
        .querySelectorAll("[data-link]")
        .forEach((e) => e.classList.toggle("lit", +e.dataset.link === i));
      layer
        .querySelectorAll("g")
        .forEach(
          g => {
            const k = +g.dataset.source;
            g.classList.toggle("lit", i === k);
            g.style.opacity = i == null || i === k ? 1 : 0.16;
          },
        );
      if (!outputs.length) {
        if (root.id === "si" && !$("#ord").hidden)
          $("#ord").classList.toggle("lit", i != null);
        return;
      }
      // Scheme and energy table feed the profile. TS drawings and prose
      // explain the selected transfer, or the graph in structured view.
      const target = $("#graph").hidden ? outputs[[0, 1, 1, 0][i]] : $("#graph");
      outputs.forEach(el => {
        const lit = i != null && el === target;
        el.classList.toggle("linked-output", lit);
        layer.querySelector('[data-to="' + el.id + '"]')?.classList.toggle("lit", lit);
      });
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
          return `<g data-source="${src.dataset.link}" fill="none" stroke="${dark}"><path d="${d}" opacity=".32"/><path class="flow" d="${d}" stroke-width="2"/>${dot(x, y, 3, dark) + (b ? dot(X, Y, 3, dark) : "")}</g>`;
        }) +
        map(outputs, (el) => {
          if (!el.getClientRects().length) return "";
          const b = el.getBoundingClientRect(),
            x = b.left - box.left - (el.id === "graph" ? 0 : 10),
            y = b.top + b.height / 2 - box.top;
          return `<path data-to="${el.id}" fill="none" stroke="${dark}" opacity=".45" d="${path(cx, cy, x, y)}"/>${dot(x, y, 3, dark)}`;
        }) +
        (lab ? "" : ring);
      const selected = root.querySelector("[data-link].lit");
      if (selected) mark(+selected.dataset.link);
    }
    return () => {
      observer.disconnect();
      observer.observe(root);
      outputs.forEach((el) => observer.observe(el));
      links().forEach(([a, b], i) => {
        for (const e of [a, b].filter(Boolean)) {
          observer.observe(e);
          if (!lab) e.dataset.link = i;
          if (root.id !== "mech") e.dataset.point = e.dataset.link;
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
  document.querySelectorAll(".flip .back").forEach((back) =>
    back.addEventListener("click", (e) => {
      if (
        e.target.closest("button, select, input, label, a, code, .viewTools") ||
        e.target.matches('canvas[data-dragged="true"]')
      )
        return;
      back.querySelector(".reverse").click();
    }),
  );
  const viewers = ["si", "partner"].map((id) => Viewers.molecule(id + "3d"));
  const hide = () => viewers.forEach((view) => view.hide($("#siH").checked));
  hide();
  $("#siH").onchange = hide;
  const formatFormula = formula => formula.replace(/([A-Za-z)])(\d+)/g, "$1<sub>$2</sub>");

  function ligandPicker() {
    const select = $("#library"), trigger = $(".lig-trigger");
    const items = Object.values(D.siGeometries);
    document.body.insertAdjacentHTML("beforeend", `
      <div id="lig-scrim" hidden></div>
      <ul role="listbox" id="lig-listbox" aria-label="${V.siSelectAria}" hidden>
      ${map(items, (g,i) => `<li role="option" id="lig-${i}">${g.label} · ${g.id}
        <code>${formatFormula(g.formula)}${g.axial_dihedral_deg == null ? "" : " · " + g.axial_dihedral_deg.toFixed(1) + "°"}</code></li>`)}
      </ul>`);
    const list = $("#lig-listbox"), scrim = $("#lig-scrim");
    let active, buffer = "", timer;
    function place() {
      if (list.hidden) return;
      if (innerWidth <= 640) return list.removeAttribute("style");
      const r = trigger.getBoundingClientRect(), w = Math.max(r.width, 270);
      const above = innerHeight - r.bottom < 326 && r.top > innerHeight - r.bottom;
      Object.assign(list.style, {
        width: w + "px", left: Math.max(8, Math.min(r.left, innerWidth-w-8))+"px",
        maxHeight: Math.min(310, (above ? r.top : innerHeight-r.bottom)-16)+"px",
        bottom: above ? innerHeight-r.top+8+"px" : "auto",
        top: above ? "auto" : r.bottom+8+"px"
      });
    }
    function highlight(index) {
      active = Math.max(0, Math.min(items.length-1, index));
      const row = list.children[active];
      list.querySelector(".active")?.classList.remove("active");
      row.classList.add("active");
      trigger.setAttribute("aria-activedescendant", row.id);
      if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
    function close(commit = false) {
      list.hidden = scrim.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      trigger.removeAttribute("aria-activedescendant");
      buffer = "";
      if (commit) {
        select.selectedIndex = active;
        select.dispatchEvent(new Event("change", {bubbles:true}));
      }
    }
    function open() {
      trigger.focus({preventScroll:true});
      list.hidden = scrim.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      place();
      highlight(select.selectedIndex);
    }
    trigger.onclick = () => list.hidden ? open() : close();
    trigger.onkeydown = e => {
      const k = e.key, wasOpen = !list.hidden;
      if (k === "Tab") return close(wasOpen);
      if (k === "Escape") return close();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!["ArrowDown","ArrowUp","Home","End","Enter"," "].includes(k) && k.length !== 1) return;
      e.preventDefault();
      if (!wasOpen) open();
      if (k === "Enter" || k === " ") return wasOpen && close(true);
      if (k === "Home" || k === "End") return highlight(k === "Home" ? 0 : items.length-1);
      if (k.startsWith("Arrow")) return wasOpen && highlight(active + (k === "ArrowDown" ? 1 : -1));
      clearTimeout(timer);
      buffer += k.toLowerCase();
      timer = setTimeout(() => buffer = "", 500);
      const i = items.findIndex(g => [g.id,g.label].some(x => x.toLowerCase().startsWith(buffer)));
      if (i >= 0) highlight(i);
    };
    list.onmousedown = e => e.preventDefault();
    list.onclick = e => {
      const row = e.target.closest("li");
      if (row) {
        highlight([...list.children].indexOf(row));
        close(true);
      }
    };
    document.addEventListener("pointerdown", e => {
      if (!list.hidden && !list.contains(e.target) && !trigger.contains(e.target)) close();
    });
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return id => {
      select.value = id;
      $("#lig-value").textContent = select.selectedOptions[0]?.textContent || id;
      [...list.children].forEach((row,i) => row.setAttribute("aria-selected", i === select.selectedIndex));
    };
  }
  const syncLigand = ligandPicker();

  function conform(side, id, name, role, page) {
    const g = D.siGeometries[id] || D.paired[id],
      geo = D.geometries[id] || g;
    const view = viewers[side],
      card = document.querySelectorAll("#si .flip")[side];
    if (!side) syncLigand(id);
    const info = [
      formatFormula(g.formula),
      g.axial_dihedral_deg == null
        ? ""
        : V.axialPrefix + " " + g.axial_dihedral_deg.toFixed(1) + "°",
    ]
      .filter(Boolean)
      .join(" · ");
    card.querySelector(".front").innerHTML =
      `<small>${role}${page ? " · p. S" + page : ""}</small><b>${name}</b>${D.svg[id]}<span>${info}</span><b class="dark">${V.flipFor3D}</b>`;
    const vector = card.querySelector(".front svg");
    const bounds = vector.getBBox();
    if (bounds.width)
      vector.setAttribute(
        "viewBox",
        [
          bounds.x - 8,
          bounds.y - 8,
          bounds.width + 16,
          bounds.height + 16,
        ].join(" "),
      );
    identity(side ? "partnerIdentity" : "siIdentity", name, g.canonical);
    card.querySelector(".viewTools").children[2].click();
    const show = () =>
      view.show({ ...geo, elements: geo.elements || geo.atoms });
    if (card.hasAttribute("data-flipped")) show();
    card.querySelector(".front").onclick = () => {
      show();
      turn(card, true);
    };
    card.querySelector(".reverse").onclick = () => {
      turn(card, false);
      view.show(null);
    };
  }
  $("#library").onchange = (e) => {
    const g = D.siGeometries[e.target.value];
    conform(0, g.id, g.label, g.id);
  };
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
          `<div tabindex="0"><b>p. S${n}</b> ${title}<img loading="eager" decoding="async" alt="${title} · S${n}" src="${BASE}assets/${k === 2 && i === 2 ? "s2d" : "s" + (k + 1) + "abcd"[i]}.png"></div>`,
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
        `<div class="field"><small>S${regions[0][0]}</small><b>${V.catalyticSystem}</b> ${system.join(" + ")}${V.inPXylene}</div><div class="field">${fmt(V.axialDihedralLine, { deg: (g.axial_dihedral_deg > 0 ? "+" : "") + g.axial_dihedral_deg.toFixed(1), ddg: ["+1.91", "0", "-2.59"][k] })}</div><small>${fmt(V.assembledLine, { pages: new Set(regions.map((r) => r[0])).size })}</small>`,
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
          procedure_details: [
            V.siCases[k].tab,
            ...regions.map((r) => r[3]),
          ].join(" "),
        },
      },
      null,
      2,
    );
    document.querySelectorAll("#si .flip").forEach((card, i) => {
      turn(card, false, false);
      viewers[i].show(null);
    });
    const r = V.pairRoles;
    conform(0, id, name, k ? r.ligand : r.counteranion, regions[0][0]);
    conform(
      1,
      ...[
        ["wall_b01_ligand5", "(S,S,S)-Ligand 5", r.coligand, 12],
        ["M0020", "Ag-(S)-TRIP", r.control, 10],
        ["M0020_R", "Ag-(R)-TRIP", r.override, 10],
      ][k],
    );
    const highlights = new Set(V.siCases[k].highlights);

    for (let field of document.querySelectorAll("#fields .field")) {
      field.innerHTML = field.innerHTML
        .replace(/(original caption prints |原图注误印为 )iPr₃/, "$1<del>iPr₃</del>")
        .replace(
          /The caption says iPr₃\.|原图注误写为 iPr₃。/,
          V.siCaptionStruck,
        )
        .replace(
          /-?\d+% (?:yield|产率|ee)|\(S\)-SEGPHOS|Ag-\([RS]\)-TRIP|4-Ad-2,6-iPr₂C₆H₂|[+-]?[0-9.]+ kcal\/mol|120 °C(?: · 16 h · Ar)?/g,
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
      `<div>${info}</div><div class="smiles"><div class="smiles-head"><span>${V.canonicalSmilesLabel}</span><button>${V.copySmiles}</button></div><code></code></div>`,
    );
    const root = $("#" + id);
    root.querySelector("code").textContent = smiles;
    root.querySelector("button").onclick = async function () {
      try {
        await navigator.clipboard.writeText(smiles);
        this.textContent = V.copied;
        settle(this, true);
      } catch {
        const selection = getSelection();
        selection.selectAllChildren(root.querySelector("code"));
        this.textContent = V.selectedCopy;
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
      front.innerHTML = `<b>${wallName(index)}</b><span class="pair"></span><span>${fmt(V.atomsBonds, { kind: wallKind(t), atoms: t.atoms, bonds: t.bonds })}</span><b class="dark">${t.geo ? V.flipFor3D : V.flipFor2D}</b>`;
      front.querySelector(".pair").append(...preview(index));
      front.onclick = () => {
        card.querySelector(".flipHint").textContent = t.geo ? V.flipHintBack : V.flipHintBack2D;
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
            ? t.geoKind === "resolved"
              ? V.wallGeoResolved
              : V.wallGeoStandard
            : fmt(V.wallGeo2D, { kind: wallKind(t) }),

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
      if (
        e.target.closest(
          "canvas, .flip[data-flipped] .back, .flip.is-flipped .back",
        )
      )
        return;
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
      ELR.reagentRows[0],
      ELR.procedures[0],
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
      ELR.reagentRows[1],
      ELR.procedures[1],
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
      ELR.reagentRows[2],
      ELR.procedures[2],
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
      ELR.reagentRows[3],
      ELR.procedures[3],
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
      ELR.tlcAria,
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
        `<img loading="eager" decoding="async" src="${BASE}assets/nb_${p.id}.jpg" width="831" height="${i ? 1134 : 1152}" alt="${fmt(V.notebookAlt, { page: i ? "054" : "180" })}">` +
          map([1 - k, k], (s) =>
            map(i && !s ? [6, 0, 1, 2, 3, 4, 5] : seq(7), (j) => {
              const box = entries[i * 2 + s][j];
              if (!box || (i && s !== k && j === 1 - s)) return "";
              const [a, b, x, y] = box,
                n = targets.indexOf(j),
                link = n < 0 ? (j === 0 ? 0 : 1) : n;
              return `<button aria-label="${fmt(V.stepBoxAria, { step: s + 1, name: V.boxNames[names[link]] || names[link] })}" data-step="${s}" data-box="${j}" ${s === k ? `data-link="${link}" ${n >= 0 ? `data-exit="${x},${ys[n]}"` : ""}` : ""} style="left:${a * 100}%;top:${b * 100}%;width:${(x - a) * 100}%;height:${(y - b) * 100}%">${s === k && n >= 0 ? `<i>${n + 1}</i>` : ""}</button>`;
            }),
          ),
      );
      const field = (name, text) => {
        const n = names.indexOf(name);
        return `<div class="field" data-elr-target="${name}" tabindex="0" ${n >= 0 && n < ys.length ? `data-link="${n}"><i>${n + 1}</i>` : ">"}${text}</div>`;
      };
      put(
        "elr",
        `<b ${i && !k ? 'data-link="0" tabindex="0"' : ""}>${fmt(ELR.entryFmt, { page: i ? "054" : "180", step: k + 1, date: i ? "2023-03-08" : "2025-01-15" })}</b>` +
          field(
            "structure",
            `<h4>${ELR.stepTitles[i][k]}</h4>${scheme(p.structures[k].id, p.structures[k + 1].id)}`,
          ) +
          (i ? field("reagents", ELR.page2Reagents[k]) : "") +
          field(
            i ? "stoich" : "reagents",
            table(ELR.reagentHead, entry[8]) +
              (i && k ? `<div class="caption">${ELR.dbuNote}</div>` : ""),
          ) +
          field(
            "conditions",
            `<ol>${map(entry[9], (s) => `<li>${s}</li>`)}</ol>`,
          ) +
          field(
            "analytics",
            i
              ? ELR.noTlc
              : `<div class="plate">${plate(k)} ${k ? ELR.tlcStep2 : ELR.tlcStep1}</div>`,
          ) +
          field(
            "yield",
            `<strong class="mark">${step.reported ? fmt(i ? ELR.yieldUnspecified : ELR.yieldReported, { y: step.reported }) : ELR.yieldNone}</strong>`,
          ),
      );
      const strings = [...p.structures.map((s) => s.smiles), step.reaction];
      put(
        "ledgerSmiles",
        `<b>${V.canonicalSmilesLabel}</b>` +
          map(
            [
              ...V.smilesRows.slice(0, 3),
              V.smilesRows[step.reconstructed ? 4 : 3],
            ],

            (label, j) =>
              `<div>${label}<code>${strings[j]}</code><button>${V.copyShort}</button></div>`,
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
                b.textContent = V.selectedShort;
                return;
              }
              b.textContent = V.copied;
              settle(b, true);
            }),
        );
      for (const b of $("#hand").querySelectorAll("button")) {
        const s = +b.dataset.step;
        if (s === k) continue;
        b.onclick = () => $("#steps").children[s].click();
        // An annotation on the other step needs its own record and links.
        b.onpointermove = e => {
          if (e.pointerType !== "mouse") return;
          b.click();
          const box = $("#hand [data-step='" + s + "'][data-box='" + b.dataset.box + "']");
          box?.onpointerenter?.();
        };
      }
      labLinks();
    });
  });

  const energies = [
    0, 8.8, 5.5, 14.6, 4.9, 16.6, 1, 22.9, 2.7, 18.1, -6.8, 20.5, -3.5, 7,
    -32.9,
  ];
  const steps = ["cmd", "insert", "elim"].map((k) => D.fig528Traj[k]);
  const sign = (n) => (n > 0 ? "+" : "") + n.toFixed(1);
  put(
    "clues",
    map(V.mechClueCards, ([title, body], i) => {
      const image = (n) =>
        `<img width="${D.bookSizes[n][0]}" height="${D.bookSizes[n][1]}" src="${BASE}assets/fig528-${n}.png" alt="${n === 15 ? V.overallTitle : "5-" + (237 + n) + "ts"}">`;
      const art =
        i === 0
          ? image(15)
          : i === 1
            ? `<div class="band">${map([7, 11, 13], (n) => `<button data-step="${[11, 7, 13].indexOf(n)}">${image(n)}5-${237 + n}ts</button>`)}</div>`
            : "";
      return `<div><b>${title}</b>${art}<div>${i === 2 ? body.replace(/5-244ts|5-248ts|27[.]3 kcal\/mol/g, '<span class="mark">$&</span>') : body}</div></div>`;
    }),
  );
  const X = (i) => 20 + 32 * i,
    Y = (e) => 58 - e * 1.68;
  put(
    "profile",
    `<b>${V.dftTitle}</b>` +
      svg(
        V.dftTitle,
        488,
        138,
        `<rect id="shade" width="84" height="138" fill="${dark}" opacity=".09"/>` +
          line(0, Y(0), 488, Y(0)) +
          map(
            energies,
            (e, i) =>
              (i
                ? line(X(i - 1), Y(energies[i - 1]), X(i), Y(e), ink, 1.5)
                : "") +
              dot(X(i), Y(e), 3, ink, "none", 'class="state-node"') +
              txt(X(i), Y(e) + (i % 2 ? -9 : 16), sign(e), 11),
          ) +
          `<circle id="cursor" r="6" fill="${dark}" stroke="${paper}"/>` +
          map(
            steps,
            ({ state_indices: [, i] }, j) =>
              `<rect data-step="${j}" role="button" tabindex="0" aria-label="${V.mechTabs[j]}" x="${X(i) - 39}" width="78" height="138" fill="transparent"/>`,
          ),
      ),
  );
  // The transparent phase buttons must keep their full click area.
  const profile = $("#profile svg");
  const nodes = [...profile.querySelectorAll(".state-node")];
  profile.onpointermove = e => {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(profile.getScreenCTM().inverse());
    nodes.forEach((n, i) => n.classList.toggle("near",
      Math.hypot(pt.x - X(i), pt.y - Y(energies[i])) < 9));
  };
  profile.onpointerleave = () => nodes.forEach(n => n.classList.remove("near"));
  const ts = Viewers.molecule("ts3d"),
    slider = $("#coordinate"),
    play = $("#playPath");
  ts.hide(true);
  $("#tsH").onchange = (e) => ts.hide(e.target.checked);
  let traj,
    raf,
    progress = 0.5;
  function update(s) {
    progress = s;
    slider.value = Math.round(s * 1000);
    ts.morph(traj, s);
    const [first] = traj.state_indices,
      u = 2 * s,
      i = Math.min(1, Math.floor(u)),
      f = u - i;
    $("#cursor").setAttribute("cx", X(first + u));
    $("#cursor").setAttribute(
      "cy",
      Y(traj.energies[i] * (1 - f) + traj.energies[i + 1] * f),
    );
    const phase = Math.round(u);
    $("#phase").textContent =
      V.phaseLabels[phase] +
      " " +
      traj.states[phase] +
      (phase === 1 ? " (" + sign(traj.energies[1]) + ")" : "");
    const j = Math.min(3, Math.floor(s * 4)),
      t = s * 4 - j;
    traj.active_bonds.forEach(({ distances: d }, k) => {
      $("#length" + k).textContent = (d[j] * (1 - t) + d[j + 1] * t).toFixed(2);
    });
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = null;
    play.textContent = V.playTransfer;
  }
  bind("phases", (k) => {
    stop();
    traj = steps[k];
    const { states, energies, active_bonds } = traj;
    const group = (kind) =>
      active_bonds
        .filter((b) => b.kind === kind)
        .map(({ a, b, label, distances: d }) => ({
          atoms: [a, b],
          label,
          angstrom: [d[0], d[2], d[4]],
        }));
    $("#graph").textContent = JSON.stringify(
      {
        states,
        literature_DFT_kcal_mol: energies,
        step_barrier_kcal_mol: +(energies[1] - energies[0]).toFixed(1),
        cycle_energetic_span_kcal_mol: 27.3,
        atom_index_base: 0,
        bonds_breaking: group("break"),
        bonds_forming: group("form"),
        geometry_model:
          "Constrained remote GFN2-xTB 5-frame scan; literature DFT energies shown separately",
      },
      null,
      2,
    );
    put(
      "distances",
      map(
        ["break", "form"],
        (kind, n) =>
          `<div class="${kind}">${n ? V.bondForm : V.bondBreak} ${map(active_bonds, (b, i) => (b.kind === kind ? `<span>${b.label} <strong id="length${i}"></strong> Å</span>` : ""))}</div>`,
      ),
    );
    $("#shade").setAttribute("x", X(traj.state_indices[1]) - 42);
    document
      .querySelectorAll("#mech [data-step]")
      .forEach((el) => el.setAttribute("aria-pressed", +el.dataset.step === k));
    $("#ts3d .viewTools").children[2].click();
    update(0.5);
  });
  document.querySelectorAll("#mech [data-step]").forEach((el) => {
    el.onclick = () => $("#phases").children[el.dataset.step].click();
    if (el.tagName === "rect")
      el.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          el.onclick();
        }
      };
  });
  bind("mechView", (i) => {
    stop();
    $("#graph").hidden = !i;
    $("#transfer").hidden = !!i;
  });
  slider.onpointerdown = stop;
  slider.oninput = () => {
    stop();
    update(+slider.value / 1000);
  };
  function motion() {
    stop();
    play.disabled = reduced.matches;
  }
  reduced.addEventListener("change", motion);
  motion();
  play.onclick = () => {
    if (raf) return stop();
    if (reduced.matches) return;
    const start = performance.now() - progress * 4500;
    play.textContent = V.pauseTransfer;
    function frame(now) {
      update((Math.max(0, now - start) % 4500) / 4500);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  };
  connect("mech", () => Array.from($("#clues").children, (x) => [x]), [
    $("#profile"),
    $("#readout"),
    $("#graph"),
  ])();
})();
