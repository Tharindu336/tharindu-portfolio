import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ease } from "../lib/hooks.js";
import { projects } from "../data/content.js";
import { PARTICLE_COUNT } from "../scene/shapes.js";
import Decode from "./Decode.jsx";

const LINES = [
  ["Boot sequence", "TA/OS v3.0"],
  ["Mounting /data/projects", `${projects.length} modules`],
  ["Allocating particle field", `${PARTICLE_COUNT.toLocaleString("en-US")} pts`],
  ["Compiling shaders", "GLSL OK"],
  ["Bloom / trails / lensing", "Online"],
  ["Singularity", "Critical"],
  ["Locale", "Sri Lanka · UTC+05:30"],
  ["Subject", "Tharindu Abeysinghe"],
  ["Status", "Ready"]
];

export default function Boot({ onDone }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? 40 : 280;
    let n = 0;
    let timeout = 0;
    const id = window.setInterval(() => {
      n += 1;
      setCount(n);
      if (n >= LINES.length) {
        window.clearInterval(id);
        timeout = window.setTimeout(onDone, reduce ? 80 : 650);
      }
    }, step);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = Math.round((count / LINES.length) * 100);
  const filled = Math.round(pct / 5);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex flex-col justify-between bg-gradient-to-r from-paper/85 via-paper/30 to-paper/10 p-6 font-mono text-xs uppercase tracking-[0.16em] md:p-10"
      exit={{ opacity: 0, scale: 1.12, filter: "blur(14px)", transition: { duration: 0.7, ease: ease.out } }}
      initial={{ opacity: 1 }}
      role="status"
      aria-label="Loading"
    >
      <div className="flex justify-between text-ink/60">
        <span>TA/OS</span>
        <span>{new Date().getFullYear()}</span>
      </div>

      <div className="max-w-xl space-y-2">
        {LINES.slice(0, count).map(([key, value], i) => (
          <p key={key} className="flex justify-between gap-6 border-b border-ink/10 pb-2">
            <span className="text-ink/50">
              {String(i + 1).padStart(2, "0")} &gt; {key}
            </span>
            <Decode text={value} trigger="mount" duration={320} className={i === LINES.length - 1 ? "text-accent" : "text-ink"} />
          </p>
        ))}
        <p className="blink text-accent">█</p>
      </div>

      <div className="flex items-end justify-between gap-4">
        <span className="text-ink/70">
          [{"█".repeat(filled)}
          <span className="text-ink/20">{"░".repeat(20 - filled)}</span>]
        </span>
        <span className="font-display text-[clamp(3rem,12vw,9rem)] font-black leading-none tracking-[-0.04em]">
          {String(pct).padStart(3, "0")}
        </span>
      </div>
    </motion.div>
  );
}
