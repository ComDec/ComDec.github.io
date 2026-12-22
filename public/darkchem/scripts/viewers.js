"use strict";
// A single frame queue. Idle and offscreen canvases incur no animation work.
const Viewers = (() => {
  const jobs = new Map(),
    queue = new Set();
  let frame = 0;
  function tick(now) {
    frame = 0;
    for (const job of [...queue]) {
      queue.delete(job);
      if (!job.visible) continue;
      const dt = job.last ? Math.min(0.05, (now - job.last) / 1000) : 0;
      job.last = now;
      if (job.draw(dt, now)) job.wake();
      else job.last = 0;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const j = jobs.get(e.target);
      j.visible = e.isIntersecting;
      j.last = 0;
      if (j.visible) j.wake();
      else queue.delete(j);
    }
  });
  function schedule(el, draw) {
    const j = {
      draw,
      visible: false,
      last: 0,
      wake() {
        if (!j.visible) return;
        queue.add(j);
        if (!frame) frame = requestAnimationFrame(tick);
      },
    };
    jobs.set(el, j);
    observer.observe(el);
    new ResizeObserver(j.wake).observe(el);
    document.fonts.ready.then(j.wake);
    return j.wake;
  }
  const style = getComputedStyle(document.documentElement);
  const color = (k) => style.getPropertyValue("--color-" + k).trim();
  const font = (size, f = "ui") =>
    size + "px " + style.getPropertyValue("--font-" + f);
  function surface(canvas, preserve = false) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(2, devicePixelRatio);
    if (!w || !h) return;
    const W = Math.round(w * d),
      H = Math.round(h * d);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const c = canvas.getContext("2d");
    c.setTransform(W / w, 0, 0, H / h, 0, 0);
    if (!preserve) c.clearRect(0, 0, w, h);
    return { c, w, h, d };
  }
  function drag(el, start, move) {
    el.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      start(e);
    };
    el.onpointermove = (e) => {
      if (el.hasPointerCapture(e.pointerId)) move(e);
    };
  }
  function wall(inspect) {
    const el = $("#mosaic"),
      slider = $("#scan"),
      rawImg = new Image(),
      cleanImg = new Image();
    let ready = false,
      progress = reduced.matches ? 1 : 0,
      running = false,
      started = false;
    el.inert = true;
    put(
      "mosaic",
      map(
        D.scanWall,
        ({ box: [x, y, w, h], name }, i) =>
          `<button aria-label="${wallName(i)} · ${wallKind(D.scanWall[i])}" data-point="${i}" style="grid-area:${1 + y / 120}/${1 + x / 120}/span ${h / 120}/span ${w / 120}"></button>`,
      ),
    );
    function preview(i) {
      let box = D.scanWall[i].box.map((n) => 2 * n);
      return [rawImg, cleanImg].map((layer) => {
        const c = document.createElement("canvas");
        c.width = box[2];
        c.height = box[3];
        c.getContext("2d").drawImage(layer, ...box, 0, 0, c.width, c.height);
        return c;
      });
    }
    let startX, dragging, suppressClick;
    el.onclick = (e) => {
      if ((!e.detail || !suppressClick) && e.target.matches("button"))
        inspect(+e.target.dataset.point, preview, e.target);
    };
    const layer = document.createElement("canvas"),
      mask = layer.getContext("2d");
    let target = null,
      velocity = 0;
    let previousX, previousSize, previousCount;
    function paint() {
      slider.value = (target ?? progress) * 100;
      const s = surface($("#scanBeam"), true);
      if (!s || !ready) return;
      const { w, h, c } = s,
        x = w * progress;
      const count = D.scanWall.filter(
        ({ box: [a, , W] }) => a + W / 2 <= progress * 1680,
      ).length;
      if (count !== previousCount) {
        $("#structured").textContent = fmt(verifyCopy.structuredFmt, { count });
        previousCount = count;
      }
      // Outside the union of the previous and current sweep the pixels are unchanged.
      const size = [w, h, c.canvas.width, c.canvas.height].join("/");
      const left =
        size === previousSize
          ? Math.max(0, Math.floor(Math.min(x, previousX)) - 46)
          : 0;
      const right =
        size === previousSize
          ? Math.min(w, Math.ceil(Math.max(x, previousX)) + 6)
          : w;
      previousSize = size;
      previousX = x;
      function clip(ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, 0, right - left, h);
        ctx.clip();
      }
      clip(c);
      c.drawImage(rawImg, 0, 0, w, h);
      if (progress >= 0.999) {
        c.drawImage(cleanImg, 0, 0, w, h);
        c.restore();
        return;
      }
      if (progress > 0) {
        if (
          layer.width !== c.canvas.width ||
          layer.height !== c.canvas.height
        ) {
          layer.width = c.canvas.width;
          layer.height = c.canvas.height;
        }
        mask.setTransform(c.getTransform());
        clip(mask);
        mask.globalCompositeOperation = "source-over";
        mask.drawImage(cleanImg, 0, 0, w, h);
        const fade = mask.createLinearGradient(
          Math.max(0, x - 36),
          0,
          Math.min(w, x + 4),
          0,
        );
        fade.addColorStop(0, color("ink"));
        fade.addColorStop(1, "transparent");
        mask.globalCompositeOperation = "destination-in";
        mask.fillStyle = fade;
        mask.fillRect(0, 0, w, h);
        mask.restore();
        c.drawImage(layer, 0, 0, w, h);
      }
      c.globalAlpha = Math.min(1, (1 - progress) / 0.06);
      const glow = c.createLinearGradient(x, 0, x - 44, 0);
      glow.addColorStop(0, color("scan-glow"));
      glow.addColorStop(1, "transparent");
      c.fillStyle = glow;
      c.fillRect(x - 44, 0, 44, h);
      c.fillStyle = color("beam");
      c.fillRect(x - 1, 0, 2, h);
      c.restore();
    }
    let elapsed = 0;
    const wake = schedule(el, (dt) => {
      if (running && !$("#distill").classList.contains("paused")) {
        elapsed += dt;
        progress = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, elapsed / 2.8));
        running = elapsed < 2.8;
      }
      if (target !== null) {
        const error = progress - target,
          decay = Math.exp(-18 * dt),
          v = velocity + 18 * error;
        progress = target + (error + v * dt) * decay;
        velocity = (velocity - 18 * v * dt) * decay;
        if (
          Math.abs(progress - target) < 0.0001 &&
          Math.abs(velocity) < 0.002
        ) {
          progress = target;
          target = null;
          velocity = 0;
        }
      }
      paint();
      return (
        target !== null ||
        (running && !$("#distill").classList.contains("paused"))
      );
    });
    new MutationObserver(() => {
      el.closest(".act").parentElement.classList.toggle(
        "paused",
        $("#distill").classList.contains("paused"),
      );
      wake();
    }).observe($("#distill"), { attributes: true, attributeFilter: ["class"] });
    function set(v) {
      started = true;
      running = false;
      target = Math.max(0, Math.min(1, v));
      if (!reduced.matches) return wake();
      progress = target;
      target = null;
      velocity = 0;
      paint();
    }
    slider.oninput = () => set(+slider.value / 100);
    $("#again").onclick = () => {
      started = true;
      target = null;
      velocity = 0;
      progress = reduced.matches ? 1 : 0;
      elapsed = 0;
      running = !reduced.matches;
      wake();
    };
    const enter = new IntersectionObserver(
      ([e]) => {
        if (!started && e.intersectionRatio >= 0.4 && ready)
          $("#again").click();
      },
      { threshold: 0.4 },
    );
    const scrub = (e) =>
      set((e.clientX - el.getBoundingClientRect().left) / el.clientWidth);
    el.onpointerdown = (e) => {
      suppressClick = false;
      startX = e.clientX;
      dragging = false;
      e.target.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (
        e.target.hasPointerCapture(e.pointerId) &&
        Math.abs(e.clientX - startX) > 4
      ) {
        dragging = true;
        scrub(e);
      }
    };
    el.onpointerup = el.onpointercancel = () => {
      suppressClick = dragging;
      dragging = false;
    };
    reduced.onchange = () => {
      if (reduced.matches) set(1);
    };
    new IntersectionObserver(
      ([e], io) => {
        if (e.isIntersecting) {
          io.disconnect();
          rawImg.src = BASE + "assets/scan_wall_raw.webp";
          cleanImg.src = BASE + "assets/scan_wall_clean.webp";
          Promise.all([rawImg.decode(), cleanImg.decode()]).then(() => {
            ready = true;
            el.inert = false;
            paint();
            enter.observe(el);
          });
        }
      },
      { rootMargin: "1200px" },
    ).observe(el);
    addEventListener("resize", paint);
  }
  const palette = {
    C: "carbon",
    O: "oxygen",
    H: "hydrogen",
    N: "model",
    Pd: "gold",
    Rh: "teal",
    Si: "si",
    Ag: "ag",
    P: "p",
    F: "f",
    S: "s",
    Cl: "f",
    Br: "rust",
  };
  function molecule(id) {
    const root = $("#" + id);
    root.innerHTML = `<canvas tabindex="0" role="img" aria-label="${verifyCopy.viewer3dAria}"></canvas>
 <div class="viewTools"><button aria-label="${verifyCopy.zoomOut}">−</button><button aria-label="${verifyCopy.zoomIn}">+</button><button>${verifyCopy.resetView}</button><button aria-pressed="false">${verifyCopy.orbit}</button></div>`;
    const el = root.querySelector("canvas"),
      [out, into, reset, spin] = root.querySelectorAll("button");
    let yaw = 0,
      pitch = 0,
      zoom = 1,
      orbit = false,
      lastX,
      lastY,
      geometry,
      hidden = false;
    const wake = schedule(el, (dt) => {
      if (orbit) yaw += dt * 0.42;
      const s = surface(el);
      if (!s || !geometry) return false;
      const { c, w, h } = s;
      function render(g) {
        const { coords, elements, bonds } = g;
        const radius =
          g.radius || Math.max(...coords.map((p) => Math.hypot(...p))) + 0.45;
        const scale =
          zoom *
          0.47 *
          (g.transfer
            ? Math.min(w / g.extent[0], h / g.extent[1])
            : Math.min(w, h) / radius);
        const ca = Math.cos(yaw),
          sa = Math.sin(yaw),
          cb = Math.cos(pitch),
          sb = Math.sin(pitch);
        const pts = coords.map(([x, y, z], i) => {
          const v = z * ca - x * sa;
          const r =
            scale *
            ({
              Pd: 0.56,
              H: i === g.transfer?.polarH[0] ? 0.29 : 0.18,
              Rh: 0.48,
              Si: 0.4,
              Br: 0.39,
            }[elements[i]] || 0.31);
          return {
            x: w / 2 + scale * (x * ca + z * sa),
            y: h / 2 - scale * (y * cb - v * sb),
            z: v * cb + y * sb,
            r,
          };
        });
        const shapes = [];
        const omit = new Set();
        if (hidden)
          for (const [i, j] of bonds) {
            if (elements[i] === "H" && elements[j] === "C") omit.add(i);
            if (elements[j] === "H" && elements[i] === "C") omit.add(j);
          }
        for (const i of g.polarH || []) omit.delete(i);
        c.globalAlpha = 1;
        pts.forEach(({ x, y, z, r }, i) => {
          if (omit.has(i)) return;
          const symbol = elements[i],
            paint = color(palette[symbol]),
            core = ["Pd", "Rh", "Si", "Ag"].includes(symbol);
          if (core) {
            c.fillStyle = paint;
            c.globalAlpha = 0.14;
            c.beginPath();
            c.arc(x, y, r * 1.75, 0, Math.PI * 2);
            c.fill();
            c.globalAlpha = 1;
          }
          shapes.push([
            z,
            () => {
              const gradient = c.createRadialGradient(
                x - r * 0.34,
                y - r * 0.42,
                0,
                x,
                y,
                r,
              );
              gradient.addColorStop(0, color("paper"));
              gradient.addColorStop(0.32, paint);
              gradient.addColorStop(0.74, paint);
              gradient.addColorStop(1, color(symbol === "H" ? "muted" : "ink"));
              c.fillStyle = gradient;
              c.beginPath();
              c.arc(x, y, r, 0, Math.PI * 2);
              c.fill();
              if (core || i === g.transfer?.polarH[0]) {
                c.fillStyle = color(symbol === "H" ? "ink" : "paper");
                c.textAlign = "center";
                c.textBaseline = "middle";
                c.font = font(Math.max(10, r * 0.82));
                c.fillText(symbol, x, y);
              }
            },
          ]);
        });
        for (const [a, b, t] of bonds) {
          if (omit.has(a) || omit.has(b)) continue;
          const p = pts[a],
            q = pts[b],
            dx = q.x - p.x,
            dy = q.y - p.y,
            len = Math.hypot(dx, dy);
          const start = p.r * 0.89,
            end = len - q.r * 0.89;
          if (end <= start) continue;
          shapes.push([
            (p.z + q.z) / 2,
            () => {
              c.save();
              c.translate(p.x, p.y);
              c.rotate(Math.atan2(dy, dx));
              const r = scale * (t >= 1.5 ? 0.043 : 0.085);
              if (t === 0.5) {
                c.setLineDash([4, 4]);
                c.lineWidth = 1.6;
                c.strokeStyle = color("teal");
                c.beginPath();
                c.moveTo(start, 0);
                c.lineTo(end, 0);
                c.stroke();
              } else
                for (const u of t >= 1.5 ? [-2, 2] : [0]) {
                  const y = r * u,
                    shade = c.createLinearGradient(0, y - r, 0, y + r);
                  shade.addColorStop(0, color("ink-2"));
                  shade.addColorStop(0.35, color("hydrogen"));
                  shade.addColorStop(1, color("ink-2"));
                  c.fillStyle = shade;
                  c.beginPath();
                  c.moveTo(start, y - r);
                  c.lineTo(end, y - r * 0.82);
                  c.lineTo(end, y + r * 0.82);
                  c.lineTo(start, y + r);
                  c.fill();
                }
              c.restore();
            },
          ]);
        }
        for (const { a, b, kind } of g.transfer?.active_bonds || []) {
          const breaking = kind === "break",
            u = breaking ? 1 - g.s : g.s;
          const p = pts[a],
            q = pts[b],
            dx = q.x - p.x,
            dy = q.y - p.y,
            len = Math.hypot(dx, dy);
          const smooth = (t) => {
            t = Math.max(0, Math.min(1, t));
            return t * t * (3 - 2 * t);
          };
          const solid = smooth((u - 0.5) / 0.42),
            alpha = smooth((u - 0.05) / 0.45);
          if (len <= p.r + q.r) continue;
          shapes.push([
            Infinity,
            () => {
              c.save();
              c.translate(p.x, p.y);
              c.rotate(Math.atan2(dy, dx));
              c.globalAlpha = breaking ? alpha : 0.13 + 0.87 * alpha;
              c.lineWidth = Math.max(2, scale * 0.14);
              c.strokeStyle = color(breaking ? "beam" : "model");
              const period = (len - p.r - q.r) / 3;
              c.setLineDash([
                period * (0.6 + 0.4 * solid),
                period * 0.4 * (1 - solid),
              ]);
              c.beginPath();
              c.moveTo(p.r, 0);
              c.lineTo(len - q.r, 0);
              c.stroke();
              c.restore();
            },
          ]);
        }
        shapes.sort((a, b) => a[0] - b[0]).forEach((s) => s[1]());
      }
      el.dataset.yaw = yaw;
      render(geometry);
      return orbit;
    });
    drag(
      el,
      (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
      },
      (e) => {
        yaw += (e.clientX - lastX) * 0.012;
        pitch += (e.clientY - lastY) * 0.012;
        lastX = e.clientX;
        lastY = e.clientY;
        wake();
      },
    );
    let origin, dragMoved;
    el.addEventListener("pointerdown", (e) => {
      origin = [e.clientX, e.clientY];
      dragMoved = false;
      el.dataset.dragged = "false";
    });
    const trackDrag = (e) => {
      if (origin)
        dragMoved ||= Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) >= 5;
    };
    el.addEventListener("pointermove", trackDrag);
    el.addEventListener("pointerup", (e) => {
      trackDrag(e);
      el.dataset.dragged = String(dragMoved);
      origin = null;
    });
    el.addEventListener("pointercancel", () => (origin = null));
    el.onkeydown = (e) => {
      if (
        ![
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "+",
          "-",
          "=",
        ].includes(e.key)
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "+" || e.key === "=") return into.click();
      if (e.key === "-") return out.click();
      yaw += { ArrowLeft: -0.14, ArrowRight: 0.14 }[e.key] || 0;
      pitch += { ArrowDown: 0.14, ArrowUp: -0.14 }[e.key] || 0;
      wake();
    };
    into.onclick = () => {
      zoom = Math.min(2.8, zoom * 1.2);
      wake();
    };
    out.onclick = () => {
      zoom = Math.max(0.5, zoom / 1.2);
      wake();
    };
    reset.onclick = () => {
      zoom = 1;
      pitch = yaw = 0;
      if (orbit) spin.click();
      wake();
    };
    spin.onclick = () => {
      orbit = !orbit;
      spin.setAttribute("aria-pressed", orbit);
      spin.textContent = orbit ? verifyCopy.stopOrbit : verifyCopy.orbit;
      wake();
    };
    return {
      morph(traj, s) {
        const i = Math.min(3, Math.floor(4 * s)),
          f = 4 * s - i;
        const coords = traj.frames[i].map((p, j) =>
          p.map((x, k) => x + (traj.frames[i + 1][j][k] - x) * f),
        );
        const radius =
          geometry?.transfer === traj
            ? geometry.radius
            : Math.max(...traj.frames.flat().map((p) => Math.hypot(...p))) +
              0.4;
        const extent =
          geometry?.transfer === traj
            ? geometry.extent
            : [0, 1].map(
                (k) =>
                  Math.max(...traj.frames.flat().map((p) => Math.abs(p[k]))) +
                  0.4,
              );
        geometry = {
          coords,
          radius,
          extent,
          s,
          transfer: traj,
          bonds: traj.static_bonds,
          elements: traj.elements,
          polarH: traj.polarH,
        };
        wake();
      },
      show(g) {
        if (!g) {
          if (orbit) spin.click();
          el.getContext("2d").clearRect(0, 0, el.width, el.height);
        }
        geometry = g;
        wake();
      },
      hide(v) {
        hidden = v;
        wake();
      },
    };
  }

  function scaling(series) {
    const canvas = $("#scalePlot"),
      slider = $("#size"),
      play = $("#play"),
      ghost = document.createElement("canvas");
    // Draw the same cubic segments as the canvas, then hand back to its
    // checkpoint mask on completion or the first direct interaction.
    canvas.insertAdjacentHTML("afterend",
      '<svg class="curve-intro" aria-hidden="true"><path pathLength="1" stroke-dasharray="1" fill="none" stroke="var(--color-model)" stroke-width="3"/></svg>');
    const intro = $(".curve-intro"), trace = intro.firstChild;
    let drawing = !reduced.matches;
    function finishIntro() {
      if (!drawing) return;
      drawing = false;
      intro.style.display = "none";
      wake();
    }
    trace.addEventListener("animationend", finishIntro);
    $("#scaling").addEventListener("pointerdown", finishIntro);
    $("#scaling").addEventListener("keydown", finishIntro);
    reduced.addEventListener("change", finishIntro);
    let u = 4,
      target = 4,
      velocity = 0,
      playing = false,
      cache = "",
      left = 40,
      right = 500;
    const models = [
      "ChemBERTa-2",
      "ChemBERTa-2",
      "MoLFormer-XL",
      "MoLFormer-XL",
      "Reaction-BERT",
      "Reaction-BERT",
      "Reaction Fingerprints",
      "Chiral Morgan",
      "2D GNN / GATv2",
      "2D Reaction GNN",
      "2D Reaction GNN",
      "3D Steric Descriptors",
      "3D Steric Descriptors",
      "Uni-Mol 3D",
      "Uni-Mol 3D",
      "Uni-Mol2 3D",
      "MACE-OMol 3D",
      null,
      "EE-Net",
    ].map(localizedModel);
    const ranking = $("#ranking");
    let active = [],
      dragging = false,
      rangeActive = false,
      down = null;
    const buttons = [...$("#checkpoints").children];
    function sync() {
      const i = Math.min(3, Math.floor(u)),
        t = u - i,
        n = Math.round(1000 * D.dev_x[i] ** (1 - t) * D.dev_x[i + 1] ** t);
      canvas.dataset.display = u;
      canvas.dataset.target = target;
      if (!dragging && !rangeActive)
        slider.value = (playing ? u : target) * 250;
      const summary = fmt(netCopy.scalingSummary, {
        n: n.toLocaleString("en-US"),
        dc: series[18].spline.at(u).toFixed(3),
        mean: series[17].spline.at(u).toFixed(3),
        interp: Number.isInteger(u) ? "" : netCopy.scalingInterp,
      });
      slider.setAttribute("aria-valuetext", summary);
      $("#scaleValue").textContent = summary;
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", target === i));
    }
    function pause() {
      playing = false;
      play.textContent = netCopy.playScaling;
      target = u;
      velocity = 0;
    }
    const wake = schedule(canvas, (dt) => {
      if (target !== u) {
        // Exact solution of the critically damped oscillator over this time step.
        const k = playing ? 2.15 : 15,
          a = u - target,
          b = velocity + k * a,
          f = Math.exp(-k * dt);
        velocity = (velocity - k * b * dt) * f;
        u = Math.min(4, Math.max(0, target + (a + b * dt) * f));
        if (Math.abs(target - u) < 0.001 || reduced.matches) {
          u = target;
          pause();
        }
        sync();
      }
      const s = surface(canvas);
      if (!s) return;
      const { c, w, h } = s,
        mobile = innerWidth < 540,
        base = h - 32;
      right = w - 24;
      const X = (i) => left + ((right - left) * i) / 4,
        Y = (v) => base - ((base - 32) * (v - 0.49)) / 0.36,
        x = X(u);
      const stamp = [canvas.width, canvas.height, w, mobile].join();
      if (stamp !== cache) {
        cache = stamp;
        ghost.width = canvas.width;
        ghost.height = canvas.height;
        const g = ghost.getContext("2d");
        g.setTransform(c.getTransform());
        g.font = font(11);
        g.fillStyle = color("ink-2");
        g.strokeStyle = color("rule");
        for (const v of [0.5, 0.6, 0.7, 0.8]) {
          g.fillText(v.toFixed(1), 6, Y(v) + 4);
          g.beginPath();
          g.moveTo(left, Y(v));
          g.lineTo(right, Y(v));
          g.stroke();
        }
        g.font = font(12);
        g.fillText(netCopy.scalingYAxis, 4, 16);
        g.textAlign = "center";
        D.dev_x.forEach((v, i) => g.fillText(v + "k", X(i), h - 9));
        series.forEach(({ spline }, i) => {
          const p = new Path2D();
          p.moveTo(left, Y(spline.at(0)));
          spline.segments.forEach(([, b, c, d], j) =>
            p.bezierCurveTo(
              X(j + 1 / 3),
              Y(b),
              X(j + 2 / 3),
              Y(c),
              X(j + 1),
              Y(d),
            ),
          );
          spline.path = p;
          if (i === 18 && drawing) {
            intro.setAttribute("viewBox", `0 0 ${w} ${h}`);
            trace.setAttribute("d", `M${left} ${Y(spline.at(0))}` +
              spline.segments.map(([, b, c, d], j) =>
                `C${X(j + 1/3)} ${Y(b)} ${X(j + 2/3)} ${Y(c)} ${X(j + 1)} ${Y(d)}`).join(""));
          }
        });
        const band = new Path2D();
        for (const direction of [1, -1])
          for (let j = 0; j <= 320; j++) {
            const z = direction > 0 ? j / 80 : 4 - j / 80;
            band.lineTo(
              X(z),
              Y(
                (direction > 0 ? Math.min : Math.max)(
                  ...series.slice(0, 17).map((a) => a.spline.at(z)),
                ),
              ),
            );
          }
        band.closePath();
        ghost.band = band;
        paint(g, true);
      }
      function paint(g, faint) {
        g.save();
        if (mobile) {
          g.globalAlpha = faint ? 0.045 : 0.13;
          g.fillStyle = color("ink-2");
          g.fill(ghost.band);
        }
        series.forEach(({ spline }, i) => {
          if ((i < 17 && mobile) || (drawing && i === 18)) return;
          g.strokeStyle = color(i === 18 ? "model" : "ink-2");
          g.lineWidth = i === 18 ? 3 : i === 17 ? 2 : 1;
          g.setLineDash(i === 17 ? [6, 4] : []);
          g.globalAlpha =
            (active.length ? 0.18 : 1) *
            (i < 17 ? 0.35 : 1) *
            (faint ? 0.18 : 1);
          g.stroke(spline.path);
        });
        g.restore();
      }
      c.drawImage(ghost, 0, 0, w, h);
      // Composite the foreground independently so the mask never erases grid lines.
      const layer = (canvas.layer ??= document.createElement("canvas"));
      if (layer.width !== canvas.width || layer.height !== canvas.height) {
        layer.width = canvas.width;
        layer.height = canvas.height;
      }
      const g = layer.getContext("2d");
      g.setTransform(c.getTransform());
      g.clearRect(0, 0, w, h);
      g.save();
      const ribbon = new Path2D(series[18].spline.path);
      ribbon.lineTo(right, base);
      ribbon.lineTo(left, base);
      ribbon.closePath();
      g.fillStyle = color("model");
      g.globalAlpha = 0.09;
      g.fill(ribbon);
      g.globalAlpha = 1;
      paint(g, false);
      const mask = g.createLinearGradient(x - 13, 0, x + 13, 0);
      mask.addColorStop(0, color("ink"));
      mask.addColorStop(1, color("clear"));
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = mask;
      if (u < 4) g.fillRect(0, 0, w, h);
      g.restore();
      c.drawImage(layer, 0, 0, w, h);
      c.strokeStyle = color("rule-strong");
      c.beginPath();
      c.moveTo(x, 30);
      c.lineTo(x, base);
      c.stroke();
      series.forEach(({ spline }, i) => {
        if (mobile && i < 17) return;
        c.fillStyle = color(i === 18 ? "model" : i === 17 ? "ink" : "muted");
        c.beginPath();
        c.arc(x, Y(spline.at(u)), i >= 17 ? 4 : 1.6, 0, 2 * Math.PI);
        c.fill();
      });
      for (const i of active) {
        c.strokeStyle = color(i === 18 ? "model" : "dark-text");
        c.lineWidth = 3;
        c.stroke(series[i].spline.path);
      }
      for (const i of [17, 18]) {
        const v = series[i].spline.at(u),
          label = (i === 17 ? netCopy.scalingMean : "EE-Net ") + v.toFixed(3);
        c.font = font(11, "mono");
        const W = c.measureText(label).width + 12;
        const a = x + W + 9 > w ? x - W - 9 : x + 9,
          b = Y(v) + (i === 17 ? -18 : 0);
        c.fillStyle = color(i === 17 ? "ink-2" : "model");
        c.fillRect(a, b, W, 20);
        c.fillStyle = color("paper");
        c.fillText(label, a + 6, b + 14);
      }
      return target !== u;
    });
    function highlight(indices) {
      active = indices;
      canvas.dataset.curves = indices.join();
      if (!indices.length)
        canvas.setAttribute("aria-label", $("#scaleValue").textContent);
      ranking.querySelectorAll("[data-model]").forEach((row) =>
        row.classList.toggle(
          "linked",
          indices.some((i) => models[i] === row.dataset.model),
        ),
      );
      wake();
    }
    for (const type of ["pointerover", "focusin", "click"])
      ranking.addEventListener(type, (e) => {
        const row = e.target.closest("[data-model]");
        if (row)
          highlight(
            models.flatMap((m, i) => (m === row.dataset.model ? [i] : [])),
          );
      });
    ranking.onpointerleave = (e) => {
      if (
        e.pointerType === "mouse" &&
        !$("#scaling [aria-pressed=true][data-point]")
      )
        highlight([]);
    };
    ranking.onfocusout = () => highlight([]);
    $("#firewall").addEventListener("click", () => highlight([]));
    const at = (e) =>
      Math.min(
        4,
        Math.max(
          0,
          (4 * (e.clientX - canvas.getBoundingClientRect().left - left)) /
            (right - left),
        ),
      );
    function identify(e) {
      const z = at(e),
        h = canvas.clientHeight,
        r = canvas.getBoundingClientRect();
      let best = 18,
        idx = -1;
      series.forEach(({ spline }, i) => {
        const dy = Math.abs(
          h -
            32 -
            ((h - 64) * (spline.at(z) - 0.49)) / 0.36 -
            (e.clientY - r.top),
        );
        if (dy <= best) {
          best = dy;
          idx = i;
        }
      });
      highlight(idx < 0 ? [] : [idx]);
      if (idx < 0) return;
      const item = series[idx];
      canvas.setAttribute(
        "aria-label",
        `${item.arm} · MAE ${item.spline.at(z).toFixed(3)} kcal/mol`,
      );
    }
    function scrub(v) {
      playing = false;
      play.textContent = netCopy.playScaling;
      target = Math.max(0, Math.min(4, v));
      if (reduced.matches) {
        u = target;
        velocity = 0;
      }
      sync();
      wake();
    }
    function release() {
      const i = Math.round(target);
      if (Math.abs(target - i) <= 0.14) {
        scrub(i);
        if (!reduced.matches)
          buttons[i].animate(
            [
              { backgroundColor: color("model-soft") },
              { backgroundColor: color("clear") },
            ],
            { duration: 420 },
          );
      } else sync();
    }
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      down = e.clientX;
      if (e.pointerType === "mouse") {
        dragging = true;
        scrub(at(e));
      }
    };
    canvas.onpointermove = (e) => {
      if (canvas.getAttribute("aria-pressed") === "true" && down === null)
        return;
      if (down === null) {
        if (e.pointerType === "mouse") identify(e);
        return;
      }
      if (Math.abs(e.clientX - down) > 6) dragging = true;
      if (dragging) {
        highlight([]);
        scrub(at(e));
      }
    };
    canvas.onpointerup = (e) => {
      down = null;
      if (!dragging) return identify(e);
      dragging = false;
      release();
      identify(e);
    };
    canvas.onpointercancel = () => {
      down = null;
      dragging = false;
      sync();
    };
    canvas.onpointerleave = (e) => {
      if (
        e.pointerType === "mouse" &&
        !$("#scaling [aria-pressed=true][data-point]")
      )
        highlight([]);
    };
    slider.onpointerdown = () => (rangeActive = true);
    slider.oninput = () => scrub(slider.valueAsNumber / 250);
    slider.onchange = () => {
      rangeActive = false;
      release();
    };
    slider.onpointerup = slider.onpointercancel = () => {
      rangeActive = false;
      release();
    };
    slider.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        scrub(
          e.key === "ArrowRight"
            ? Math.floor(target) + 1
            : Math.ceil(target) - 1,
        );
      }
    };
    buttons.forEach((b, i) => (b.onclick = () => scrub(i)));
    play.onclick = () => {
      if (playing) {
        pause();
        sync();
        return;
      }
      if (u >= 3.999) u = 0;
      playing = true;
      velocity = 0;
      target = 4;
      play.textContent = netCopy.pauseScaling;
      sync();
      wake();
    };
    sync();
  }
  return { schedule, wall, molecule, scaling };
})();
