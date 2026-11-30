import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ease } from "../lib/hooks.js";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>[]";
const WINDOW = 6;
const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/**
 * Text that "decodes" left to right: settled characters, then a short window
 * of scrambling accent glyphs, then invisible placeholder text (so layout never shifts).
 */
export default function Decode({
  text,
  className = "",
  as: Tag = "span",
  trigger = "view",
  start = true,
  delay = 0,
  duration,
  scrambleClass = "text-accent"
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const run = start && (trigger === "mount" || inView);
  const [pos, setPos] = useState(0);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!run) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPos(text.length + WINDOW);
      return undefined;
    }
    const total = text.length + WINDOW;
    const dur = duration ?? Math.min(1700, 320 + text.length * 30);
    let raf = 0;
    let t0 = null;
    const step = (now) => {
      if (t0 === null) t0 = now + delay * 1000;
      const elapsed = now - t0;
      if (elapsed >= 0) {
        const p = Math.min(1, elapsed / dur);
        setPos(Math.floor(p * total));
        setTick((x) => x + 1);
        if (p >= 1) return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, text, delay, duration]);

  const settled = Math.max(0, Math.min(text.length, pos - WINDOW));
  const front = Math.min(text.length, pos);
  const done = settled >= text.length;
  let scramble = "";
  for (let i = settled; i < front; i += 1) scramble += text[i] === " " ? " " : glyph();

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {done ? (
          text
        ) : (
          <>
            {text.slice(0, settled)}
            <span className={scrambleClass}>{scramble}</span>
            <span className="opacity-0">{text.slice(front)}</span>
          </>
        )}
      </span>
    </Tag>
  );
}

/** Static text that re-scrambles briefly each time it's hovered. */
export function HoverDecode({ text, className = "" }) {
  const [run, setRun] = useState(0);
  return (
    <span className={className} onMouseEnter={() => setRun((n) => n + 1)}>
      {run === 0 ? text : <Decode key={run} text={text} trigger="mount" duration={380} />}
    </span>
  );
}

/** Block that fades/unblurs in when scrolled into view. */
export function Reveal({ children, className = "", delay = 0, as = "div" }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, ease: ease.out, delay }}
    >
      {children}
    </Tag>
  );
}

/** Cycles through words, decoding each one. */
export function DecodeCycle({ words, className = "", interval = 2600 }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => window.clearInterval(id);
  }, [words.length, interval]);
  return <Decode key={i} text={words[i]} trigger="mount" className={className} duration={700} />;
}
