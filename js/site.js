/* EZ.dev: small shared script for every page (no dependencies). */
{
  document.documentElement.classList.add("js");

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Fade sections in as they scroll into view
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
  document.querySelectorAll("[data-reveal]").forEach((el) => revealer.observe(el));

  // Website previews: on touch screens (no hover), each preview scrolls through its page by itself while on screen
  if (matchMedia("(hover: none)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const player = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle("play", e.isIntersecting);
    }, { threshold: 0.5 });
    document.querySelectorAll(".site:not(.is-soon)").forEach((el) => player.observe(el));
  }

  // Scroll bounce, top and bottom: scrolling past either end stretches the page a little
  // (stiffer the further you go), then it springs back. It works with a mouse wheel, a trackpad
  // or a finger, and looks the same on every device; CSS turns off the browser's own bounce.
  // The listeners are passive, so normal scrolling is never slowed down.
  const pulled = [document.querySelector("main"), document.querySelector(".foot")].filter(Boolean);
  if (pulled.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const MAX = 90;                       // px: the furthest the page can stretch
    let raw = 0;                          // how far past the end (+ = pulled down at the top, - = pulled up at the bottom)
    let target = 0, pos = 0, vel = 0;     // spring: where it's heading, where it is, its speed
    let following = false;                // a finger is dragging: follow it exactly
    let holding = false;                  // the wheel is still turning: glide, no wobble
    let loop = 0, last = 0, idle = 0, edgeY = null, shown = null;

    const root = document.documentElement;
    const atTop = () => scrollY <= 0;
    const atBottom = () => scrollY + innerHeight >= root.scrollHeight - 1;
    const stretch = (amount) => {         // rubber band: easy at first, then stiffer
      raw = amount;
      target = Math.sign(raw) * MAX * (1 - Math.exp(-Math.abs(raw) / 260));
      run();
    };
    const letGo = () => { clearTimeout(idle); raw = target = 0; holding = following = false; run(); };
    const draw = (px) => {
      const r = Math.round(px);           // whole pixels: no hairline seams
      if (r === shown) return;
      shown = r;
      for (const el of pulled) el.style.transform = r ? `translateY(${r}px)` : "";
    };
    const frame = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      if (following) { pos = target; vel = 0; }
      else {                              // wheel turning: smooth glide; released: a slightly bouncy spring home
        const k = holding ? 900 : 380, c = 2 * Math.sqrt(k) * (holding ? 1 : 0.55);
        vel += (k * (target - pos) - c * vel) * dt;
        pos += vel * dt;
      }
      draw(pos);
      if (!following && !holding && target === 0 && Math.abs(pos) < 0.5 && Math.abs(vel) < 8) {
        pos = vel = 0; draw(0); loop = 0;
        for (const el of pulled) el.style.willChange = "";
        return;
      }
      loop = requestAnimationFrame(frame);
    };
    const run = () => {
      if (loop) return;
      for (const el of pulled) el.style.willChange = "transform";
      last = performance.now();
      loop = requestAnimationFrame(frame);
    };

    // Mouse wheel and trackpad
    addEventListener("wheel", (e) => {
      if (e.ctrlKey) return;              // pinch-zoom
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if ((dy < 0 && atTop() && raw >= 0) || (dy > 0 && atBottom() && raw <= 0)) {
        holding = true;
        stretch(raw - dy);
        clearTimeout(idle);
        idle = setTimeout(letGo, 90);     // wheel stopped: spring back
      } else if (raw !== 0) letGo();      // turned the other way: spring back while the page scrolls
    }, { passive: true });

    // Touch screens: drag past the top or the bottom
    addEventListener("touchmove", (e) => {
      if (e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      if (!atTop() && !atBottom()) { edgeY = null; return; }
      if (edgeY === null) edgeY = y;      // the finger reached an end here
      const d = (y - edgeY) * 1.4;
      following = true;
      stretch((d > 0 && atTop()) || (d < 0 && atBottom()) ? d : 0);
    }, { passive: true });
    const touchEnd = () => { edgeY = null; if (following || raw) letGo(); };
    addEventListener("touchend", touchEnd, { passive: true });
    addEventListener("touchcancel", touchEnd, { passive: true });
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Main headline: the phrases take turns every few seconds. It waits while the pointer or keyboard
  // focus is on the headline (so "Your brand" can be clicked) and while the tab is in the background.
  const says = document.querySelector("[data-says]");
  if (says) {
    const phrases = [...says.querySelectorAll(".say")];
    // a phrase too wide for the screen is scaled down to fit (lines never wrap or get cut off)
    const fit = () => {
      const room = says.clientWidth;
      for (const p of phrases) {
        p.style.removeProperty("--fit");
        const widest = Math.max(...[...p.querySelectorAll(".line > span")].map((s) => s.offsetWidth));
        if (widest > room) p.style.setProperty("--fit", `${(room / widest).toFixed(3)}em`);
      }
    };
    fit();
    addEventListener("resize", fit);
    if (document.fonts) document.fonts.ready.then(fit);

    let current = 0, timer = 0, held = false;
    const show = (next) => {
      if (next === current) return;
      if (!says.classList.contains("rolling")) { says.classList.add("rolling"); void says.offsetWidth; }
      const old = phrases[current];
      old.classList.remove("on"); old.classList.add("out");
      setTimeout(() => {                    // once it has left, park it below, ready to come in again
        if (old.classList.contains("on")) return;
        old.classList.add("reset"); old.classList.remove("out"); void old.offsetWidth; old.classList.remove("reset");
      }, 1200);
      phrases[next].classList.remove("out", "reset");
      phrases[next].classList.add("on");
      current = next;
    };
    const tick = () => { if (!held && !document.hidden) show((current + 1) % phrases.length); };
    if (!calm && phrases.length > 1) timer = setInterval(tick, 3600);
    says.addEventListener("pointerenter", () => (held = true));
    says.addEventListener("pointerleave", () => (held = false));
    says.addEventListener("focusin", () => { held = true; show(0); });  // tabbing to "Your brand" brings it back
    says.addEventListener("focusout", () => (held = false));
  }

  // Custom cursor (mouse and trackpad only): a lime dot plus a ring that follows a little behind
  if (finePointer && !calm) {
    const root = document.documentElement;
    const dot = document.createElement("div"), ring = document.createElement("div");
    dot.className = "cursor-dot"; ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = "<span></span>";
    document.body.append(dot, ring);
    root.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, moving = 0;
    const follow = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      moving = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(follow) : 0;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      root.classList.add("c-on");
      if (!moving) moving = requestAnimationFrame(follow);
    }, { passive: true });
    document.addEventListener("pointerleave", () => root.classList.remove("c-on"));
    // what's under the pointer decides the ring's look
    addEventListener("pointerover", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const view = t && t.closest(".site-link:not([aria-disabled])");
      const text = t && t.closest("input, textarea, select");
      const link = t && t.closest("a, button, label, [role=button]");
      const lime = t && t.closest(".row, .btn:not(.btn-line), .btn-line:hover, .quiz-opt input:checked + span");
      root.classList.toggle("c-view", !!view);
      root.classList.toggle("c-text", !!text);
      root.classList.toggle("c-link", !!link && !view && !text);
      root.classList.toggle("c-dark", !!lime);
      ring.firstChild.textContent = view ? "Open" : "";
    }, { passive: true });
  }

  // Magnetic buttons: buttons and small links lean a few pixels towards the pointer
  if (finePointer && !calm) {
    for (const el of document.querySelectorAll(".btn, .menu a, .logo, .title-link, .quiz-opt, .quiz-back, .foot-mail")) {
      el.classList.add("magnet");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), pull = 0.22, most = 10;
        const dx = Math.max(-most, Math.min(most, (e.clientX - r.left - r.width / 2) * pull));
        const dy = Math.max(-most, Math.min(most, (e.clientY - r.top - r.height / 2) * pull));
        el.classList.add("pulling");
        el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      });
      el.addEventListener("pointerleave", () => { el.classList.remove("pulling"); el.style.translate = ""; });
    }
  }

  // Scroll-linked headlines: big headings slide gently sideways as they pass, the hero heading drifts
  // up a little slower than the page and the lime glow sinks behind it
  if (!calm) {
    const drifters = [...document.querySelectorAll(".rows .row h2, .band-title")].map((el, i) => ({ el, dir: i % 2 ? 1 : -1 }));
    const heroWrap = document.querySelector(".hero .wrap"), glow = document.querySelector(".hero .glow");
    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight, reach = Math.min(36, innerWidth * 0.03);   // px: how far a heading slides (less on phones)
      for (const d of drifters) {
        const r = d.el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));   // -1 above the middle, +1 below
        d.el.style.translate = `${(p * d.dir * reach).toFixed(1)}px 0`;
      }
      const y = Math.min(scrollY, vh);
      if (heroWrap) heroWrap.style.translate = y ? `0 ${(y * 0.12).toFixed(1)}px` : "";
      if (glow) glow.style.translate = y ? `0 ${(y * 0.3).toFixed(1)}px` : "";
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // Project quiz (main page): one question at a time; picking an answer moves on to the next.
  // Keyboard: arrow keys choose, Enter moves on. The last step sums up and sends the answers to the contact form.
  const quiz = document.querySelector("[data-quiz]");
  if (quiz) {
    const steps = [...quiz.querySelectorAll(".quiz-step")], done = quiz.querySelector(".quiz-done");
    const top = quiz.querySelector(".quiz-top"), num = quiz.querySelector("[data-quiz-num]");
    const back = quiz.querySelector("[data-quiz-back]"), bar = quiz.querySelector(".quiz-bar"), sum = quiz.querySelector("[data-quiz-sum]");
    let at = 0;
    const go = (n, focus) => {
      at = n;
      steps.forEach((s, i) => { s.hidden = i !== n; s.classList.toggle("enter", i === n); });
      done.hidden = n < steps.length;
      done.classList.toggle("enter", n === steps.length);
      num.textContent = Math.min(n + 1, steps.length);
      bar.style.setProperty("--p", n / steps.length);
      back.disabled = n === 0;
      if (n === steps.length) {
        const picked = steps.map((s) => s.querySelector("input:checked + span").textContent);
        sum.innerHTML = picked.map((t) => `<span>${t}</span>`).join(", ");
        sum.hidden = false;
      }
      if (focus) {
        const target = n < steps.length ? steps[n].querySelector("input:checked") || steps[n].querySelector("input") : done.querySelector(".btn");
        target.focus({ preventScroll: true });
      }
    };
    quiz.noValidate = true;                              // steps are checked one by one instead
    top.hidden = false;
    go(0);
    // a click or tap on an answer moves on (keyboard choices wait for Enter, so the arrows can be used)
    quiz.addEventListener("click", (e) => {
      const input = e.target.closest(".quiz-opt input");
      if (!input || e.detail === 0) return;
      const from = at;
      setTimeout(() => { if (at === from) go(at + 1, false); }, 260);
    });
    quiz.addEventListener("submit", (e) => {
      if (at >= steps.length) return;                    // last step: off to the contact form
      e.preventDefault();
      if (steps[at].querySelector("input:checked")) go(at + 1, true);
      else steps[at].querySelector("input").focus();
    });
    back.addEventListener("click", () => go(Math.max(0, at - 1), true));
  }

  // Contact form: links such as contact.html?type=brand&when=month&budget=mid (the main page's quiz sends these)
  // pick the matching options in the form
  const params = new URLSearchParams(location.search);
  const picks = {
    type: { brand: "A brand website", web: "Web design", prototype: "A prototype or wireframes", app: "A fullstack web app", other: "Something else" },
    when: { asap: "As soon as possible", month: "Within a month", later: "In 2 to 3 months", open: "No fixed date" },
    budget: { small: "Under $1,000", mid: "$1,000 to $5,000", large: "$5,000+", unsure: "Not sure yet" },
  };
  for (const [name, options] of Object.entries(picks)) {
    const select = document.querySelector(`.form select[name="${name}"]`), wanted = options[params.get(name)];
    if (select && wanted) select.value = wanted;
  }

  // Contact form: opens the visitor's email app with the enquiry filled in (no server needed)
  const form = document.querySelector(".form");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = form.querySelector(".form-note");
    if (!form.checkValidity()) {
      note.textContent = "Please add your name and a few words about the project.";
      form.querySelector(":invalid").focus();
      return;
    }
    const d = new FormData(form), to = form.dataset.email;
    const subject = `Project enquiry: ${d.get("type")}`;
    const body = `Hi Ezinwa,\n\n${d.get("message")}\n\nWhen: ${d.get("when")}\nBudget: ${d.get("budget")}\n\n${d.get("name")}`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = `Your email app should open now. If it doesn't, write to ${to}.`;
  });
}
