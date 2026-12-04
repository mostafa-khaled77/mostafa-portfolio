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
    document.querySelectorAll(".rv").forEach((n) => io.observe(n));
    cleanups.push(() => io.disconnect());

    const links = document.querySelectorAll<HTMLAnchorElement>(".nav a");
    const so = new IntersectionObserver(
      (es) => es.forEach((x) => {
        if (x.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id));
      }),
      { rootMargin: "-45% 0px -50%" },
    );
    document.querySelectorAll("section[id]").forEach((s) => so.observe(s));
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

      document.querySelectorAll<HTMLElement>(".card").forEach((c) => {
        const m = (ev: PointerEvent) => {
          const b = c.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
          c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
          c.style.transform = `perspective(900px) rotateX(${(y / b.height - 0.5) * -5}deg) rotateY(${(x / b.width - 0.5) * 5}deg) translateY(-4px)`;
        };
        const l = () => (c.style.transform = "");
        c.addEventListener("pointermove", m); c.addEventListener("pointerleave", l);
      });
      document.querySelectorAll<HTMLElement>(".btn").forEach((b) => {
        const m = (ev: PointerEvent) => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(ev.clientX - r.left - r.width / 2) * 0.18}px,${(ev.clientY - r.top - r.height / 2) * 0.3}px)`;
        };
        const l = () => (b.style.transform = "");
        b.addEventListener("pointermove", m); b.addEventListener("pointerleave", l);
      });
    }
    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}
