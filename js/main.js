/* EZ.dev — all interaction in one small, dependency-free script. */
{
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Split the statement into words so each can darken as you scroll
  document.querySelectorAll("[data-words]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.style.setProperty("--n", words.length);
    el.innerHTML = words.map((w, i) => `<span aria-hidden="true" style="--i:${i}">${w.replace(/[&<>]/g, "")} </span>`).join("");
  });

  // Duplicate ticker content so it can loop seamlessly
  const tickers = [...document.querySelectorAll("[data-ticker]")];
  tickers.forEach((t) => { const html = t.innerHTML; t.innerHTML = html + html + html; });

  // Scroll reveal
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((el) => revealer.observe(el));

  // Scroll-linked effects
  const progressEls = [...document.querySelectorAll("[data-progress]")];
  const outEls = [...document.querySelectorAll("[data-scrollout]")];
  let drift = 0, last = performance.now();
  const onScroll = () => {
    const vh = innerHeight;
    root.classList.toggle("scrolled", scrollY > 24);
    for (const el of progressEls) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--p", Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height)).toFixed(3));
    }
    for (const el of outEls) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--o", Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3));
    }
    if (!reduce) for (const t of tickers) {
      const third = t.scrollWidth / 3;
      t.style.transform = `translate3d(${-((scrollY * 0.45 + drift) % third)}px,0,0)`;
    }
  };
  const frame = (now) => { drift += (now - last) * 0.04; last = now; onScroll(); requestAnimationFrame(frame); };
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  if (!reduce) requestAnimationFrame(frame);

  // Pointer: card tilt, magnetic buttons, design-tool crosshair
  const cross = document.querySelector(".crosshair");
  const label = cross && cross.querySelector("span");
  if (fine && !reduce) {
    document.addEventListener("pointermove", (ev) => {
      const t = ev.target;
      if (cross) {
        cross.style.setProperty("--x", ev.clientX + "px");
        cross.style.setProperty("--y", ev.clientY + "px");
        label.textContent = `x ${Math.round(ev.clientX)}  y ${Math.round(ev.clientY + scrollY)}`;
        cross.classList.toggle("on", !t.closest(".band-ink, .ticker, .foot, input, textarea, select"));
      }
      const tilt = t.closest("[data-tilt]");
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
        tilt.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
      }
      const mag = t.closest("[data-magnetic]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        mag.style.setProperty("--tx", `${((ev.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px`);
        mag.style.setProperty("--ty", `${((ev.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`);
      }
    }, { passive: true });
    document.addEventListener("pointerout", (ev) => {
      const el = ev.target.closest("[data-tilt],[data-magnetic]");
      if (el && !el.contains(ev.relatedTarget)) ["--rx", "--ry", "--tx", "--ty"].forEach((k) => el.style.removeProperty(k));
    });
    document.documentElement.addEventListener("pointerleave", () => cross && cross.classList.remove("on"));
  }

  // Hero word cycler with a "decode" scramble
  const cyc = document.querySelector(".cycler-word");
  if (cyc && !reduce) {
    const words = ["prototypes", "wireframes", "landing pages", "dashboards", "online stores"];
    const glyphs = "▢▣▤▥▦▧▨▩#/<>{}";
    let i = 0;
    setInterval(() => {
      i = (i + 1) % words.length;
      const target = words[i];
      let f = 0;
      const step = () => {
        f++;
        const done = Math.floor(f / 2);
        cyc.textContent = target.split("").map((ch, k) => (k < done || ch === " " ? ch : glyphs[(k + f) % glyphs.length])).join("");
        if (done < target.length) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 2600);
  }

  // Blueprint dot grid that bends toward the cursor and meshes around it
  const c = document.querySelector(".bp-canvas");
  if (c) {
    const ctx = c.getContext("2d");
    const gap = 44, R = 170;
    let w = 0, h = 0, pts = [], visible = true, t = 0;
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (let y = gap / 2; y < h + gap; y += gap)
        for (let x = gap / 2; x < w + gap; x += gap) pts.push({ x, y, ox: x, oy: y, ph: Math.random() * 6.28 });
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12;
      const near = [];
      for (const p of pts) {
        const dx = p.ox - m.x, dy = p.oy - m.y, d = Math.hypot(dx, dy);
        const f = d < R ? 1 - d / R : 0;
        const wob = reduce ? 0 : Math.sin(t * 0.0012 + p.ph) * 1.4;
        p.x = p.ox + wob - dx * f * 0.22; p.y = p.oy + wob - dy * f * 0.22;
        ctx.fillStyle = `rgba(10,10,10,${0.13 + f * 0.75})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.1 + f * 2, 0, 6.283); ctx.fill();
        if (f > 0.15) near.push(p);
      }
      for (let i = 0; i < near.length; i++)
        for (let j = i + 1; j < near.length; j++) {
          const a = near[i], b = near[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < gap * 1.5) {
            ctx.strokeStyle = `rgba(10,10,10,${0.4 * (1 - d / (gap * 1.5))})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
    };
    const loop = (now) => { t = now; if (visible) draw(); requestAnimationFrame(loop); };
    const host = c.parentElement;
    host.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      m.tx = e.clientX - r.left; m.ty = e.clientY - r.top;
      if (m.x < -999) { m.x = m.tx; m.y = m.ty; }
      if (reduce) draw();
    });
    host.addEventListener("pointerleave", () => { m.tx = m.ty = -9999; });
    const canvasIO = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    canvasIO.observe(c);
    const canvasRO = new ResizeObserver(resize);
    canvasRO.observe(c);
    if (!reduce) requestAnimationFrame(loop);
  }

  // Work slider: advances one tile every 3 s and loops; pauses while hovered, focused, off screen or in a hidden tab.
  // Swipe on touch, drag with a mouse, arrow buttons, or arrow keys when focused. Off for reduced motion.
  document.querySelectorAll("[data-slider]").forEach((slider) => {
    const track = slider.querySelector(".slide-track");
    const bar = slider.querySelector(".slider-bar");
    const DELAY = 3000;
    const step = () => { const s = track.querySelector(".slide"); return s ? s.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth; };
    const atEnd = () => track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const go = (dir) => {
      if (dir > 0 && atEnd()) track.scrollTo({ left: 0, behavior: reduce ? "auto" : "smooth" });
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: track.scrollWidth, behavior: reduce ? "auto" : "smooth" });
      else track.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" });
    };
    let elapsed = 0, prev = 0, hovering = false, focused = false, visible = false, dragging = false;
    const restart = () => { elapsed = 0; };
    slider.querySelectorAll(".slider-btn").forEach((b) => b.addEventListener("click", () => { go(+b.dataset.dir); restart(); }));
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(e.key === "ArrowRight" ? 1 : -1); restart(); } });
    slider.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
    slider.addEventListener("pointerleave", () => { hovering = false; restart(); });
    slider.addEventListener("focusin", (e) => { focused = e.target.matches(":focus-visible"); });
    slider.addEventListener("focusout", () => { focused = false; });
    track.addEventListener("touchstart", restart, { passive: true });
    track.addEventListener("wheel", restart, { passive: true });
    // Mouse drag
    let sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; track.classList.add("dragging"); }
      track.scrollLeft = sl - dx;
    });
    const endDrag = () => {
      if (!dragging) return; dragging = false; track.classList.remove("dragging"); restart();
      if (moved) { const i = Math.round(track.scrollLeft / step()); track.scrollTo({ left: i * step(), behavior: "smooth" }); }
    };
    track.addEventListener("pointerup", endDrag); track.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.2 }).observe(track);
    if (reduce) { if (bar) bar.hidden = true; return; }
    const tick = (now) => {
      const dt = prev ? Math.min(now - prev, 100) : 0; prev = now;
      if (visible && !hovering && !focused && !dragging && !document.hidden) elapsed += dt;
      if (elapsed >= DELAY) { go(1); elapsed = 0; }
      if (bar) bar.style.setProperty("--t", (elapsed / DELAY).toFixed(3));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // Contact form: composes an email in the visitor's mail app (no server needed)
  const form = document.querySelector(".form");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = form.querySelector(".form-note");
    if (!form.checkValidity()) { note.textContent = "Please add your name and a few words about the idea."; form.querySelector(":invalid").focus(); return; }
    const d = new FormData(form), to = form.dataset.email;
    const subject = `Project enquiry: ${d.get("type")}`;
    const body = `Hi Ezinwa,\n\n${d.get("message")}\n\nBudget: ${d.get("budget")}\n\n${d.get("name")}`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = `Your email app should open now. If it doesn't, write to ${to}.`;
  });
}
