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
  function refresh(j) {
    j.visible = j.inView && !document.hidden;
    j.last = 0;
    if (j.visible) j.wake();
    else {
      queue.delete(j);
      if (!queue.size && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }
  }
  document.addEventListener("visibilitychange", () => jobs.forEach(refresh));
  function observe(entries) {
    for (const e of entries) {
      const j = jobs.get(e.target);
      j.inView = e.isIntersecting && e.intersectionRatio >= j.threshold;
      refresh(j);
    }
  }
  const observer = new IntersectionObserver(observe);
  const pocketObserver = new IntersectionObserver(observe, { threshold: 0.08 });
  function schedule(el, draw, visibility = observer) {
    const j = {
      draw,
      threshold: visibility.thresholds[0],
      inView: false,
      visible: false,
      last: 0,
      wake() {
        if (!j.visible) return;
        queue.add(j);
        if (!frame) frame = requestAnimationFrame(tick);
      },
    };
    jobs.set(el, j);
    visibility.observe(el);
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
  async function loadImage(img, primarySrc, fallbackSrc) {
    const load = src => new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("Cannot load " + src));
      img.src = src;
      if (img.complete && img.naturalWidth) resolve();
    });
    try {
      await load(primarySrc).catch(() => load(fallbackSrc));
      if (img.decode) await img.decode().catch(() => {});
    } finally {
      img.onload = img.onerror = null;
    }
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
      const [x, y, w, h] = D.scanWall[i].box;
      return [rawImg, cleanImg].map((layer) => {
        const c = document.createElement("canvas");
        const edge = (n, size, span) => Math.max(0, Math.min(size, Math.round(n * size / span)));
        const X = n => edge(n, layer.naturalWidth, 1680);
        const Y = n => edge(n, layer.naturalHeight, 840);
        const box = [X(x), Y(y), X(x + w) - X(x), Y(y + h) - Y(y)];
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
          const small = el.clientWidth * Math.min(2, devicePixelRatio || 1) <= 1680;
          const fetchLayer = (img, name) => {
            const base = BASE + "assets/scan_wall_" + name;
            const full = base + ".webp";
            return loadImage(img, small ? base + "_1680.webp" : full,
              small ? full : full + "?retry=" + Date.now());
          };
          Promise.all([fetchLayer(rawImg, "raw"), fetchLayer(cleanImg, "clean")]).then(() => {
            ready = true;
            el.inert = false;
            paint();
            enter.observe(el);
          }).catch(err => {
            console.error(err);
            slider.disabled = $("#again").disabled = true;
            const status = document.createElement("p");
            status.setAttribute("role", "status");
            status.textContent = IS_ZH ? "图像加载失败，请刷新页面重试。" : "Images unavailable. Reload the page to retry.";
            el.parentElement.after(status);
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
        dragMoved ||=
          Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) >= 5;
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
    canvas.insertAdjacentHTML(
      "afterend",
      '<svg class="curve-intro" aria-hidden="true"><path pathLength="1" stroke-dasharray="1" fill="none" stroke="var(--color-model)" stroke-width="3"/></svg>',
    );
    const intro = $(".curve-intro"),
      trace = intro.firstChild;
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
            trace.setAttribute(
              "d",
              `M${left} ${Y(spline.at(0))}` +
                spline.segments
                  .map(
                    ([, b, c, d], j) =>
                      `C${X(j + 1 / 3)} ${Y(b)} ${X(j + 2 / 3)} ${Y(c)} ${X(j + 1)} ${Y(d)}`,
                  )
                  .join(""),
            );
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
        const a = Math.max(8, x + W + 17 > w ? x - W - 9 : x + 9),
          b = Math.max(4, Math.min(base - 20, Y(v) + (i === 17 ? -22 : 1)));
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
  function jak3d(stage, { labels, reset }) {
    const data = D.jak3d,
      canvas = stage.querySelector("canvas"),
      pins = [...stage.querySelectorAll(".hotspot")];
    const [minus, plus, home, spin] =
      stage.querySelectorAll(".jak-tools button");
    const ink = "#1C1917",
      paper = "#F4F0E6",
      blue = "#2D6080",
      red = "#B8522E",
      white = "#FAF9F5";
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
      mix = (a, b, t) => a + (b - a) * t;
    const blend = (a, b, t) =>
      "rgb(" + a.map((x, i) => Math.round(mix(x, b[i], t))).join(",") + ")";
    const pocket = document.createElement("canvas");
    const placements = new Map();
    const YAW_MAX = 30, PITCH_MAX = 20;
    const rad = Math.PI / 180, baseCos = Math.cos(-74 * rad), baseSin = Math.sin(-74 * rad);
    const limit = (x, max) => clamp(x, -max, max);
    function rubber(x, max) {
      const excess = Math.abs(x) - max;
      return excess <= 0 ? x : Math.sign(x) * (max + 5 * Math.tanh(excess / 18));
    }
    const presets = [
      [0, 0, 1, 1.8],
      [-10, 4, 1.24, -3.2],
      [14, -5, 1.26, 2],
      [-14, 12, 1.12, 5],
    ];
    let camera = presets[0].slice(),
      target = -1,
      flight,
      morph = 0,
      swap,
      orbit = null,
      sway = 0,
      yawOffset = 0,
      pitchOffset = 0,
      entrance = 0,
      clock = 0,
      origin;
    const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3);
    function stop() {
      orbit = null;
      spin.textContent = verifyCopy.orbit;
      spin.setAttribute("aria-pressed", "false");
    }
    function snap() {
      spin.disabled = reduced.matches;
      if (reduced.matches) {
        entrance = 1;
        clock = sway = yawOffset = pitchOffset = 0;
        stop();
        if (flight) camera = flight.end.slice();
        if (swap) morph = swap.end;
        flight = swap = null;
      }
      wake();
    }
    function manual() {
      stop();
      flight = null;
      if (!origin) {
        camera[0] = limit(camera[0], YAW_MAX);
        camera[1] = limit(camera[1], PITCH_MAX);
      }
      wake();
    }
    function zoom(k) {
      manual();
      camera[2] = clamp(camera[2] * k, 0.85, 1.55);
    }
    minus.onclick = () => zoom(1 / 1.15);
    plus.onclick = () => zoom(1.15);
    home.onclick = () => {
      target = null;
      reset();
    };
    // Transfer the displayed pose to the controls without a jump on grab.
    function takeControl() {
      camera[0] += yawOffset * 180 / Math.PI;
      camera[1] += pitchOffset * 180 / Math.PI;
      entrance = 1;
      sway = yawOffset = pitchOffset = 0;
    }
    spin.onclick = () => {
      if (orbit) stop();
      else if (!reduced.matches) {
        takeControl();
        // Approach the smaller showcase cone before starting the sweep.
        const from = [limit(camera[0], 25), limit(camera[1], 12)];
        flight = from.some((x, i) => x !== camera[i])
          ? { from: camera.slice(), end: [...from, ...camera.slice(2)], start: performance.now() }
          : null;
        orbit = { from, elapsed: 0 };
        spin.textContent = verifyCopy.stopOrbit;
        spin.setAttribute("aria-pressed", "true");
        wake();
      }
    };
    drag(
      canvas,
      (e) => {
        manual();
        takeControl();
        origin = [e.clientX, e.clientY, ...camera];
        origin.id = e.pointerId;
      },
      (e) => {
        if (origin?.id !== e.pointerId) return;
        const [x, y, yaw, pitch] = origin,
          dx = e.clientX - x,
          dy = e.clientY - y;
        if (e.pointerType === "touch" && !origin.locked) {
          if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy)) return;
          origin.locked = true;
        }
        camera[0] = rubber(yaw + dx * 0.28, YAW_MAX);
        camera[1] = rubber(pitch + dy * 0.24, PITCH_MAX);
        wake();
      },
    );
    canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (origin?.id !== e.pointerId) return;
      origin = null;
      const end = camera.slice();
      end[0] = limit(end[0], YAW_MAX);
      end[1] = limit(end[1], PITCH_MAX);
      if (end[0] !== camera[0] || end[1] !== camera[1]) {
        flight = { from: camera.slice(), end, start: performance.now(), spring: true };
        snap();
      }
    };
    canvas.onkeydown = (e) => {
      const d = {
        ArrowLeft: [-5, 0],
        ArrowRight: [5, 0],
        ArrowUp: [0, -5],
        ArrowDown: [0, 5],
      }[e.key];
      if (!d) return;
      e.preventDefault();
      manual();
      takeControl();
      camera[0] = limit(camera[0] + d[0], YAW_MAX);
      camera[1] = limit(camera[1] + d[1], PITCH_MAX);
    };
    const wake = schedule(canvas, (dt, now) => {
      if (flight) {
        const t = clamp((now - flight.start) / (flight.spring ? 280 : 520));
        const progress = flight.spring ? 1 - (1 + 5 * t) * (1 - t) ** 5 : ease(t);
        camera = flight.end.map((x, i) => mix(flight.from[i], x, progress));
        if (t === 1) {
          camera = flight.end.slice();
          flight = null;
        }
      }
      if (swap) {
        const t = clamp((now - swap.start) / 560);
        morph = mix(swap.from, swap.end, ease(t));
        if (t === 1) {
          morph = swap.end;
          swap = null;
        }
      }
      const live = !reduced.matches;
      if (live) {
        clock += dt;
        if (orbit && !flight) {
          orbit.elapsed += dt;
          const phase = orbit.elapsed * 0.55;
          const blendIn = ease(clamp(orbit.elapsed / 1.2));
          camera[0] = mix(orbit.from[0], 24 * Math.sin(phase), blendIn);
          camera[1] = mix(orbit.from[1], 9 * Math.sin(2 * phase), blendIn);
        }
        const amplitude = origin || orbit || flight ? 0 : target >= 0 ? 0.35 : 1;
        sway += (amplitude - sway) * (1 - Math.exp(-5 * dt));
        entrance = clamp(entrance + dt / 0.85);
        yawOffset = 12 * rad * (1 - entrance) ** 3 + sway * 0.052 * Math.sin(clock * 0.48);
        pitchOffset = sway * 0.024 * Math.cos(clock * 0.34);
        // Fade idle motion at the stops, leaving only deliberate overscroll.
        yawOffset *= clamp((YAW_MAX - Math.abs(camera[0])) / 3);
        pitchOffset *= clamp((PITCH_MAX - Math.abs(camera[1])) / 1.4);
      }
      const s = surface(canvas);
      if (!s) return false;
      const { c, w, h } = s,
        small = w < 430,
        [yaw, pitch, zoom, pan] = camera;
      canvas.dataset.yaw = yaw;
      canvas.dataset.pitch = pitch;
      canvas.dataset.morph = morph;
      canvas.dataset.zoom = zoom;
      const a = yaw * rad + yawOffset, b = pitch * rad + pitchOffset,
        ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b),
        // Reserve headroom for the hinge at compound tilts without
        // changing magnification abruptly as either axis crosses zero.
        span = 21 + 3 * sa ** 2 + 7 * sb ** 2,
        scale = Math.min(w / 31, h / span) * zoom;
      const cx = w / 2 - pan * scale,
        cy = h * 0.49;
      // Rx(pitch) Ry(yaw) Rx(-74°). Restore the pivot before perspective
      // division so zero rotation retains the original framing at every depth.
      function project([x, y, z]) {
        const px0 = 1, vx = x - px0,
          vy = y * baseCos - z * baseSin,
          vz = y * baseSin + z * baseCos,
          rx = vx * ca + vz * sa,
          rz1 = vz * ca - vx * sa,
          ry = vy * cb - rz1 * sb,
          depth = vy * sb + rz1 * cb;
        const k = (scale * 65) / (65 - depth);
        return { x: cx + k * (rx + px0), y: cy - k * ry, z: depth, k };
      }
      const active = blend([45, 96, 128], [184, 82, 46], morph),
        focus = (i) => (target < 0 || target === i ? 1 : 0.42);
      const nodes = data.A.map((p, i) =>
        project(p.map((x, j) => mix(x, data.B[i][j], morph))),
      );
      // jak.py aligns +X with cleft entry and +Y toward the glycine-rich loop.
      const bob = 0.22 * Math.sin(2 * Math.PI * clock / 3.6);
      const anchors = data.anchors.map(project),
        ghost = data.atp.nodes.map(([x, y, z]) =>
          project([x + 0.28 - 0.55 * morph + bob, y * 0.74, z + y * 0.67]),
        );
      const wash = c.createRadialGradient(w / 2, cy, 0, w / 2, cy, w * 0.55);
      wash.addColorStop(0, "#ECE4D3");
      wash.addColorStop(1, paper);
      c.fillStyle = wash;
      c.fillRect(0, 0, w, h);
      c.lineCap = c.lineJoin = "round";
      function disk(x, y, r, color) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, 2 * Math.PI);
        c.fill();
      }
      function line(p, q, width, color, dx = 0, dy = 0) {
        c.beginPath();
        c.moveTo(p.x + dx, p.y + dy);
        c.lineTo(q.x + dx, q.y + dy);
        c.strokeStyle = color;
        c.lineWidth = width;
        c.stroke();
      }
      c.save();
      c.translate(cx - scale, cy + 8.3 * scale);
      c.scale(1, 0.1);
      c.filter = "blur(7px)";
      disk(0, 0, scale * 7.5, "#5C483D36");
      c.restore();
      // Offset terminator follows the fixed upper-left studio light.
      function cel({ x, y }, r, base, shade, hatch = false) {
        disk(x, y, r, base);
        c.save();
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.clip();
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.moveTo(x + 0.72 * r, y - 0.4 * r);
        c.arc(x - 0.28 * r, y - 0.4 * r, r, 0, Math.PI * 2);
        c.clip("evenodd");
        c.fillStyle = shade;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
        if (hatch)
          for (let i = 0; i < 4; i++) {
            const v = x + r * (0.38 + i * 0.15);
            line(
              { x: v - r * 0.53, y: y + r },
              { x: v + r * 0.44, y: y - r * 0.42 },
              0.85,
              "rgba(28,25,23,.16)",
            );
          }
        c.restore();
      }
      function thermal([x, y, z], weight = 1) {
        const phase = clock * 1.65 + x * 0.28 + z * 0.17;
        const dy = live ? 0.045 * (1 - morph) * weight * Math.sin(phase) : 0;
        return project([x, y + dy, z]);
      }
      // One opaque cutaway, composited once even during a focus flight.
      if (pocket.width !== canvas.width || pocket.height !== canvas.height) {
        pocket.width = canvas.width;
        pocket.height = canvas.height;
      }
      const g = pocket.getContext("2d");
      g.setTransform(c.getTransform());
      g.clearRect(0, 0, w, h);
      const shell = new Path2D();
      const wall = data.beads.map(({p, r}) => {
        const q = thermal(p);
        return {...q, r: r * q.k};
      });
      // Bridge adjacent cross sections with clockwise subpaths so folds
      // in projection never punch holes in the nonzero winding mask.
      function bridge(p, q) {
        const angle = Math.atan2(q.y - p.y, q.x - p.x);
        const x = -Math.sin(angle), y = Math.cos(angle);
        shell.moveTo(p.x - x*p.r, p.y - y*p.r);
        shell.lineTo(q.x - x*q.r, q.y - y*q.r);
        shell.lineTo(q.x + x*q.r, q.y + y*q.r);
        shell.lineTo(p.x + x*p.r, p.y + y*p.r);
        shell.closePath();
      }
      const row = wall.length / 2;
      wall.forEach((p, i) => {
        shell.moveTo(p.x + p.r, p.y);
        shell.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (i % row) bridge(wall[i-1], p);
        if (i >= row) bridge(wall[i-row], p);
      });
      g.lineJoin = "round";
      g.lineWidth = small ? 2.6 : 3.6;
      g.strokeStyle = "#827362";
      g.stroke(shell);
      g.fillStyle = "#D7C7AD";
      g.fill(shell);
      g.save();
      g.clip(shell);
      g.strokeStyle = "#84694B55";
      g.lineWidth = 0.8;
      g.beginPath();
      for (let x = 0; x < w + h; x += 6) {
        g.moveTo(x, 0);
        g.lineTo(x - h * 0.64, h);
      }
      g.stroke();
      g.translate(-scale * 0.42, -scale * 0.67);
      g.fillStyle = "#F9F4E8";
      g.fill(shell);
      g.restore();
      c.globalAlpha = target < 0 ? 1 : 0.42;
      c.drawImage(pocket, 0, 0, w, h);
      c.globalAlpha = 1;
      const queue = [];
      function add(z, alpha, draw) {
        queue.push({ z, alpha, draw });
      }
      const breath = 0.14 * (1 - morph) * Math.sin(2 * Math.PI * clock / 4.2);
      // B atom 26 (F) approaches residue 883 on the trimmed spline.
      const clash = data.ploop[data.clashSample].map((v, i) => v - data.B[26][i]);
      const cycle = clock % 1.8;
      const flutter = 0.085 * morph * Math.exp(-2.5 * cycle) *
        Math.sin(10 * Math.PI * cycle) / Math.hypot(...clash);
      const loop = data.ploop.map(([x, y, z], i) => {
        const weight = clamp(
          Math.min(i - data.apex[0] + 4, data.apex.at(-1) + 4 - i) / 4,
        );
        const kick = flutter * Math.exp(-0.25 * (i - data.clashSample) ** 2);
        return project([
          x + kick * clash[0],
          y + weight * (0.85 * clamp((morph - 0.55) / 0.45) + breath) + kick * clash[1],
          z + kick * clash[2],
        ]);
      });
      function ribbon(points, part) {
        const hero = part === "ploop",
          hinge = part === "hinge";
        const base = hero ? "#FAF6EC" : "#EDE3D0";
        const width = scale * (hero ? 0.72 : 0.62);
        // Muted ribbons form a continuous background behind the focus.
        // Stroke the entire path once per pass so no internal caps remain.
        if (focus(hinge ? 0 : 1) < 1) {
          const fill = hero ? "#F7F3E9" : "#F1EBDD";
          add(-30, 1, () => {
            c.beginPath();
            for (const p of points) c.lineTo(p.x, p.y);
            c.strokeStyle = "#B5AC9D";
            c.lineWidth = width + 3;
            c.stroke();
            c.strokeStyle = fill;
            c.lineWidth = width;
            c.stroke();
          });
          return;
        }
        // Stroke neighboring spans together to avoid seams at the joins.
        for (let i = 0; i < points.length - 1; i += 4) {
          const path = points.slice(i, i + 5),
            z = path.reduce((s, p) => s + p.z, 0) / path.length;
          // Cut away foreground framing spans inside the ligand window.
          // The overhanging loop always participates at its actual depth.
          const recessed =
            !hero &&
            path.some((p) =>
              [...nodes, ...anchors].some(
                (q) =>
                  p.z > q.z - 1 &&
                  Math.hypot(p.x - q.x, p.y - q.y) < scale * 2.4,
              ),
            );
          const depth = recessed ? -12 + z * 0.2 : z;

          const body =
            hero && i <= data.clashSample && i + 4 >= data.clashSample
              ? blend([250, 246, 236], [244, 221, 211], morph)
              : base;
          for (let pass = 0; pass < 4; pass++) {
            const col = [
              hero ? ink : "#4B4239",
              hero ? "#E6DCC7" : "#C7B99D",
              body,
              white,
            ][pass];
            const offset = [0, 0, -0.105, -0.28][pass] * width;
            add(depth + [-0.75, -0.12, 0, 0.05][pass], 1, () => {
              for (let j = 1; j < path.length; j++)
                line(
                  path[j - 1],
                  path[j],
                  [
                    width + 4 + 0.25 * Math.sin(i + j),
                    width,
                    width * 0.78,
                    1.2,
                  ][pass],
                  col,
                  offset * 0.6,
                  offset,
                );
            });
          }
        }
      }
      // Two fine brush strokes with pointed ends, behind the ligand.
      for (const part of ["nlobe", "clobe"]) {
        // Use the six projected C-alpha positions as Bezier controls.
        const controls = data[part][0].filter((_, i) => i % 2 === 0).map(p => thermal(p));
        const points = Array.from({length: 33}, (_, i) => {
          const curve = controls.slice();
          for (let n = curve.length - 1; n; n--)
            for (let j = 0; j < n; j++)
              curve[j] = {
                x: mix(curve[j].x, curve[j+1].x, i / 32),
                y: mix(curve[j].y, curve[j+1].y, i / 32),
              };
          return curve[0];
        });
        for (const outline of [true, false]) {
          for (let i = 1; i < points.length; i++) {
            const t = Math.sin(Math.PI * (i - 0.5) / (points.length - 1));
            c.globalAlpha = t * focus(1);
            line(points[i-1], points[i], t * (scale * 0.22 + (outline ? 2 : 0)),
              outline ? "#A6947D" : "#F6EEDD");
          }
        }
      }
      c.globalAlpha = 1;
      ribbon(data.hinge.map(project), "hinge");
      ribbon(loop, "ploop");
      const head = new Set(data.headIndices);
      function bond(p, q, col, order, alpha) {
        const dx = q.x - p.x,
          dy = q.y - p.y,
          len = Math.hypot(dx, dy) || 1;
        const width = clamp(scale * 0.25, 2.6, 6) * (order === 2 ? 0.55 : 1);
        add(Math.min((p.z + q.z) / 2, p.z + 0.45, q.z + 0.45), alpha, () => {
          for (const sign of order === 2 ? [-1, 1] : [0]) {
            const x = ((sign * dy) / len) * (width + 0.45),
              y = ((-sign * dx) / len) * (width + 0.45);
            line(p, q, width + 3.2, ink, x, y);
            c.fillStyle = col;
            c.beginPath();
            for (const [point, k] of [
              [p, -0.55],
              [q, -0.38],
              [q, 0.38],
              [p, 0.55],
            ]) {
              c.lineTo(
                point.x + x + (k * width * dy) / len,
                point.y + y - (k * width * dx) / len,
              );
            }
            c.closePath();
            c.fill();
            line(p, q, 0.85, white, x - width * 0.16, y - width * 0.21);
          }
        });
      }
      function atom(p, el, col, alpha) {
        const r = clamp(
          p.k * (el === "C" ? 0.285 : 0.43),
          el === "C" ? 3 : 6,
          el === "C" ? 8 : 11,
        );
        add(p.z + 0.58, alpha, () => {
          disk(p.x, p.y, r + 1.9, ink);
          cel(p, r, col, "#17131050");
          if (el === "C") {
            disk(p.x - r * 0.39, p.y - r * 0.45, r * 0.16, white);
          } else {
            c.fillStyle = white;
            c.font = "bold " + clamp(r * 1.32, 8, 11) + "px sans-serif";
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.globalAlpha = 1;
            c.fillText(el, p.x, p.y + 0.6);
          }
        });
      }
      for (const [i, j, n] of data.bonds) {
        const fixed = head.has(i) && head.has(j);
        bond(
          nodes[i],
          nodes[j],
          fixed ? "#6A645E" : active,
          n,
          focus(fixed ? 0 : 1),
        );
      }
      nodes.forEach((p, i) => {
        const el = data.elements[i];
        atom(
          p,
          el,
          { N: blue, O: red, F: "#3B7D6B" }[el] ||
            (head.has(i) ? "#5C5650" : active),
          focus(head.has(i) ? 0 : 1),
        );
      });
      data.hbonds.forEach(([i, coord], j) => {
        const p = project(coord),
          q = nodes[i];
        bond(anchors[j * 2], p, "#827567", 1, focus(0));
        atom(p, j ? "N" : "O", j ? blue : red, focus(0));
        if (live) add(p.z + 0.59, focus(0), () => {
          c.save();
          const pulse = 0.5 + 0.5 * Math.sin(clock * 1.7);
          c.globalAlpha *= (target === 0 ? 0.42 : 0.26) * (0.65 + 0.35 * pulse);
          c.strokeStyle = blue;
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(p.x, p.y, clamp(p.k * 0.4, 6, 11) + 4 + pulse * 2, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        });
        add((p.z + q.z) / 2 - 0.2, focus(0), () => {
          c.save();
          c.setLineDash([4, 5]);
          c.lineDashOffset = -clock * 12;
          line(p, q, 2.2, blue);
          c.restore();
        });
      });
      queue
        .sort((p, q) => p.z - q.z)
        .forEach(({ alpha, draw }) => {
          c.globalAlpha = alpha;
          draw();
        });
      c.globalAlpha = 0.45 * focus(2);
      for (const [i, j] of data.atp.bonds) line(ghost[i], ghost[j], 5, paper);
      for (const [i, j] of data.atp.bonds) line(ghost[i], ghost[j], 1.7, ink);
      c.setLineDash([3, 2]);
      ghost.slice(-3).forEach((p) => {
        disk(p.x, p.y, p.k * 0.36, paper);
        c.strokeStyle = ink;
        c.lineWidth = 1.6;
        c.stroke();
      });
      c.setLineDash([]);
      const atp = ghost[10];
      const showATP = target !== 0 && target !== 1;
      c.globalAlpha = 1 - morph;
      if (showATP) line(
        { x: atp.x - 2 * scale, y: atp.y + 1.48 * scale },
        { x: atp.x + 2.35 * scale, y: atp.y - 1.48 * scale },
        4,
        red,
      );
      const hit = project(data.clashPoint);
      if (morph > 0.45) {
        c.globalAlpha = focus(1) * clamp((morph - 0.45) / 0.4);
        c.save();
        c.translate(hit.x, hit.y);
        const burst = 1 + 0.04 * (1 - Math.cos(2 * Math.PI * cycle / 1.8));
        c.scale(burst, burst);
        c.lineDashOffset = -clock * 5;
        for (let i = 0; i < 12; i++) {
          c.rotate(Math.PI / 6);
          const r = scale * (i % 2 ? 1.58 : 2.24);
          c.beginPath();
          c.moveTo(-2.8, scale * 0.95);
          c.lineTo(0, r);
          c.lineTo(2.8, scale * 0.96);
          c.fillStyle = red;
          c.fill();
        }
        c.setLineDash([6, 4]);
        c.strokeStyle = red;
        c.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(0, 0, scale * (1.12 + 0.25 * i), -2.9, -0.25);
          c.stroke();
        }
        c.restore();
      }
      c.globalAlpha = 1;
      // Reserve UI and atom bounds before packing projected annotations.
      const boxes = [
        [0, 0, w, 32],
        [0, h - 48, 226, h],
      ];
      for (const p of [...nodes, anchors[1], anchors[3], ...loop, ...ghost])
        boxes.push([p.x - 7, p.y - 7, p.x + 7, p.y + 7]);
      // Keep click targets stationary and avoid re-packing text on every breath.
      const layout = [w, h, ...camera, morph, target, live].join("/");
      function place(key, p, width, height, dx, dy, other = null) {
        const prior = placements.get(key);
        if (prior?.layout === layout && Math.hypot(prior.p.x - p.x, prior.p.y - p.y) < 10) {
          const tx = typeof key === "string" ? clamp(p.x - prior.p.x, 10 - prior.box[0], w - 10 - prior.box[2]) : 0;
          const ty = typeof key === "string" ? clamp(p.y - prior.p.y, 10 - prior.box[1], h - 10 - prior.box[3]) : 0;
          boxes.push(prior.box.map((v, i) => v + (i % 2 ? ty : tx)));
          return { x: prior.x + tx, y: prior.y + ty };
        }
        let best = Infinity,
          winner;
        const ox = clamp(p.x + dx, width / 2 + 10, w - width / 2 - 10),
          oy = clamp(p.y + dy, height / 2 + 10, h - height / 2 - 10);
        for (let r = 0; r < Math.max(w, h); r += 5) {
          for (let i = 0; i < (r ? 24 : 1); i++) {
            const x = ox + r * Math.cos((i * Math.PI) / 12),
              y = oy + r * Math.sin((i * Math.PI) / 12);
            const l = x - width / 2,
              t = y - height / 2,
              right = l + width,
              bottom = t + height;
            if (l < 10 || right > w - 10 || t < 10 || bottom > h - 10) continue;
            // Keep each numbered CIP label on its own side of the projected C3–C4 bisector.
            const misplaced = other &&
              Math.hypot(x - p.x, y - p.y) > Math.hypot(x - other.x, y - other.y);
            const score = boxes.reduce(
              (n, [a, b, c, d]) =>
                n + (l < c && right > a && t < d && bottom > b ? 1 : 0),
              misplaced ? 1 : 0,
            );
            if (score < best) {
              best = score;
              winner = { x, y, box: [l, t, right, bottom] };
            }
            if (!best) break;
          }
          if (!best) break;
        }
        placements.set(key, { ...winner, layout, p });
        boxes.push(winner.box);
        return winner;
      }
      // Draw every leader beneath the glyphs, including those packed earlier.
      const glyphs = [];
      function label(text, p, dx, dy, col = ink, cip = false, badge = false) {
        c.font = cip
          ? "bold italic " + (small ? 14 : 17) + "px Georgia"
          : "bold " + font(small ? 10 : 12);
        const width = c.measureText(text).width + 10;
        const other = cip ? nodes[p === nodes[data.c3Idx] ? data.c4Idx : data.c3Idx] : null;
        const q = place(text, p, width, 20, dx, dy, other);
        c.textAlign = "center";
        c.textBaseline = "middle";
        if (
          Math.hypot(q.x - p.x, q.y - p.y) > (cip ? 18 : 32) &&
          p.x > 0 &&
          p.x < w &&
          p.y > 0 &&
          p.y < h
        ) {
          // Leave the glyphs on the hinge atoms and the impact center clear.
          const gap = Math.min(13, 0.45 * scale + 2) / Math.hypot(q.x-p.x, q.y-p.y);
          const start = { x: mix(p.x,q.x,gap), y: mix(p.y,q.y,gap) };
          line(start, q, 2.6, paper);
          line(start, q, 1, col);
        }
        const face = c.font, opacity = c.globalAlpha;
        glyphs.push(() => {
          c.font = face;
          c.globalAlpha = opacity;
          if (badge) {
            c.fillStyle = red;
            c.beginPath();
            c.roundRect(q.x - width / 2, q.y - 10, width, 20, 5);
            c.fill();
          } else {
            c.strokeStyle = paper;
            c.lineWidth = 6;
            c.strokeText(text, q.x, q.y);
          }
          c.fillStyle = badge ? white : col;
          c.fillText(text, q.x, q.y);
        });
      }
      // C3 (ethyl) and C4 (heteroaryl), in the order verified by jak.py.
      const mirror = morph > 0.5;
      c.globalAlpha = clamp(Math.abs(morph - 0.5) / 0.12);
      label(mirror ? "3R" : "3S", nodes[data.c3Idx], mirror ? 18 : -13, mirror ? 0 : 14, active, true);
      label(mirror ? "4S" : "4R", nodes[data.c4Idx], -10, mirror ? 18 : -17, active, true);
      c.globalAlpha = 1;
      const pinTargets = [
        [anchors[1], -40, -38],
        [nodes[4], 12, small ? 47 : 65],
        [atp, 19, -48],
      ];
      pins.forEach((pin, i) => {
        const [p, x, y] = pinTargets[i],
          q = place(pin, p, Math.max(44, w * 0.12), Math.max(44, h * 0.12), x, y);
        pin.style.transform =
          "translate(" + q.x + "px," + q.y + "px) translate(-50%,-50%)";
      });
      if (morph > 0.45) label(labels.clash, hit, 60, -54, red, false, true);
      if (showATP) {
        c.globalAlpha = clamp(Math.abs(morph - 0.5) / 0.12);
        const text = mirror ? labels.atpUnblocked || labels.atpBlocked : labels.atpBlocked;
        label(text, atp, 4, small ? 40 : 48, mirror ? "#4B4239" : red);
        c.globalAlpha = 1;
      }
      label("Glu957", anchors[1], -42, 17);
      label("Leu959", anchors[3], -40, -14);
      label(labels.ploop, loop[data.apex[0]], -12, small ? -36 : -53);
      label(labels.nLobe, project([-6, 7, 2]), -10, -8);
      label(labels.cLobe, project([-5, -6, -2]), 9, 11);
      for (const draw of glyphs) draw();
      return live;
    }, pocketObserver);
    reduced.addEventListener("change", snap);
    snap();
    return {
      mirror(value) {
        swap = { from: morph, end: +value, start: performance.now() };
        snap();
      },
      focus(i) {
        if (
          target === i &&
          !orbit && !flight?.spring && (flight || camera.every((x, k) => x === presets[i + 1][k]))
        )
          return;
        stop();
        takeControl();
        target = i;
        flight = {
          from: camera.slice(),
          end: presets[i + 1],
          start: performance.now(),
        };
        snap();
      },
    };
  }

  return { schedule, jak3d, wall, molecule, scaling };
})();
