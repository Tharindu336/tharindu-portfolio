import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/** Full-screen crosshair with a bracket reticle and a live coordinate readout. */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState({ active: false, label: "" });
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.4 });
  const readout = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    const onMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const el = event.target instanceof Element ? event.target : null;
      const interactive = el?.closest("a, button, [data-cursor-label]");
      const label = interactive ? interactive.getAttribute("data-cursor-label") || "Open" : "";
      setMode((prev) => (prev.active === !!interactive && prev.label === label ? prev : { active: !!interactive, label }));
      if (readout.current && !interactive) {
        readout.current.textContent = `X ${String(event.clientX).padStart(4, "0")} · Y ${String(event.clientY).padStart(4, "0")}`;
      }
    };
    const onLeave = () => {
      x.set(-100);
      y.set(-100);
    };
    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;
  const size = mode.active ? 54 : 22;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      <motion.div className="absolute left-0 top-0 h-px w-full bg-ink/10" style={{ y }} />
      <motion.div className="absolute left-0 top-0 h-full w-px bg-ink/10" style={{ x }} />
      <motion.div className="absolute left-0 top-0" style={{ x: sx, y: sy }}>
        <div className="-translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="brackets"
            style={{ "--b": mode.active ? "rgb(var(--accent))" : "rgb(var(--ink) / 0.8)", "--s": "7px" }}
            animate={{ width: size, height: size, rotate: mode.active ? 90 : 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
          />
        </div>
        <div className="absolute left-5 top-4 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em]">
          {mode.active ? <span className="bg-accent px-1.5 py-0.5 text-paper">{mode.label}</span> : <span ref={readout} className="text-ink/50" />}
        </div>
      </motion.div>
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <div className="h-1 w-1 -translate-x-1/2 -translate-y-1/2 bg-accent" />
      </motion.div>
    </div>
  );
}
