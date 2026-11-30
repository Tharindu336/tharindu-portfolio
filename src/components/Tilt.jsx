import { useRef } from "react";

const fine = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Card that tilts in 3D toward the cursor, with a glare that follows it. */
export function Tilt({ children, className = "", max = 9, ...rest }) {
  const ref = useRef(null);
  const onMove = (event) => {
    const el = ref.current;
    if (!el || !fine()) return;
    const r = el.getBoundingClientRect();
    const px = (event.clientX - r.left) / r.width;
    const py = (event.clientY - r.top) / r.height;
    el.style.setProperty("--rx", ((px - 0.5) * 2 * max).toFixed(2));
    el.style.setProperty("--ry", ((0.5 - py) * 2 * max).toFixed(2));
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    el.classList.add("is-active");
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0");
    el.style.setProperty("--ry", "0");
    el.classList.remove("is-active");
  };
  return (
    <div ref={ref} className={`tilt relative ${className}`} onPointerMove={onMove} onPointerLeave={onLeave} {...rest}>
      {children}
      <span className="tilt-glare" aria-hidden="true" />
    </div>
  );
}

/** Wrapper that pulls its content toward the cursor while hovered. */
export function Magnetic({ children, className = "", strength = 0.35 }) {
  const ref = useRef(null);
  const onMove = (event) => {
    const el = ref.current;
    if (!el || !fine()) return;
    const r = el.getBoundingClientRect();
    const x = (event.clientX - (r.left + r.width / 2)) * strength;
    const y = (event.clientY - (r.top + r.height / 2)) * strength;
    el.style.transition = "transform 0.15s ease-out";
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = "transform 0.7s cubic-bezier(0.19, 1, 0.22, 1)";
    el.style.transform = "translate3d(0, 0, 0)";
  };
  return (
    <span ref={ref} className={`inline-block ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </span>
  );
}
