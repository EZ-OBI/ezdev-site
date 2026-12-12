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
    const body = `Hi Ezinwa,\n\n${d.get("message")}\n\nBudget: ${d.get("budget")}\n\n${d.get("name")}`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = `Your email app should open now. If it doesn't, write to ${to}.`;
  });
}
