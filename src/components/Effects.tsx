"use client";
import { useEffect } from "react";

// Small progressive enhancements: scroll reveals, active nav link, cursor glow,
// card spotlight/tilt and magnetic buttons. Nothing here blocks the first paint.
export default function Effects() {
  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches;
    const cleanups: Array<() => void> = [];

    const io = new IntersectionObserver(
      (es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }),
      { threshold: 0.12 },
    );
    cleanups.push(() => io.disconnect());

    const links = document.querySelectorAll<HTMLAnchorElement>(".nav a");
    const so = new IntersectionObserver(
      (es) => es.forEach((x) => {
        if (x.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id));
      }),
      { rootMargin: "-45% 0px -50%" },
    );
    cleanups.push(() => so.disconnect());

    if (fine) {
      const glow = document.getElementById("glow");
      const hero = document.querySelector<HTMLElement>(".hero");
      let gx = 0, gy = 0, tx = 0, ty = 0, raf = 0, px = 0, py = 0;
      const move = (ev: PointerEvent) => { tx = ev.clientX; ty = ev.clientY; if (glow) glow.style.opacity = "1"; };
      addEventListener("pointermove", move, { passive: true });
      const loop = () => {
        gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
        if (glow) glow.style.transform = `translate(${gx}px,${gy}px)`;
        if (hero && scrollY < innerHeight) {
          const nx = (gx / innerWidth - 0.5) * 2, ny = (gy / innerHeight - 0.5) * 2;
          px += (nx - px) * 0.5; py += (ny - py) * 0.5;
          hero.style.setProperty("--px", px.toFixed(3)); hero.style.setProperty("--py", py.toFixed(3));
        }
        raf = requestAnimationFrame(loop);
      };
      loop();
      cleanups.push(() => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); });
    }

    // Pointer handlers are attached once per element (data-fx guard), so rescanning is safe.
    const bind = (n: HTMLElement, onMove: (ev: PointerEvent) => void, onLeave: (ev: PointerEvent) => void) => {
      if (n.dataset.fx) return;
      n.dataset.fx = "1";
      n.addEventListener("pointermove", onMove);
      n.addEventListener("pointerleave", onLeave);
      cleanups.push(() => { n.removeEventListener("pointermove", onMove); n.removeEventListener("pointerleave", onLeave); });
    };
    const cardMove = (c: HTMLElement) => (ev: PointerEvent) => {
      const b = c.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
      c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
      c.style.transform = `perspective(900px) rotateX(${(y / b.height - 0.5) * -5}deg) rotateY(${(x / b.width - 0.5) * 5}deg) translateY(-4px)`;
    };
    const btnMove = (b: HTMLElement) => (ev: PointerEvent) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(ev.clientX - r.left - r.width / 2) * 0.18}px,${(ev.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    const reset = (ev: PointerEvent) => { (ev.currentTarget as HTMLElement).style.transform = ""; };

    // One pass over whatever is on screen right now.
    const scan = () => {
      document.querySelectorAll(".rv:not(.in)").forEach((n) => io.observe(n));
      document.querySelectorAll("section[id]").forEach((s) => so.observe(s));
      if (fine) {
        document.querySelectorAll<HTMLElement>(".card").forEach((c) => bind(c, cardMove(c), reset));
        document.querySelectorAll<HTMLElement>(".btn").forEach((b) => bind(b, btnMove(b), reset));
      }
    };

    // The layout stays mounted across client-side navigation, so a page rendered
    // after "back" (or any later DOM change) needs a fresh pass. Without this the
    // new .rv nodes never get .in and the page stays at opacity 0.
    let q = 0;
    const mo = new MutationObserver((ms) => {
      for (const m of ms) if (m.addedNodes.length) {
        if (!q) q = requestAnimationFrame(() => { q = 0; scan(); });
        return;
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    cleanups.push(() => { mo.disconnect(); cancelAnimationFrame(q); });

    scan();
    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}
