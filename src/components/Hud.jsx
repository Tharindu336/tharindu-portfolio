import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { profile } from "../data/content.js";
import { ease, useLocalTime, useReady } from "../lib/hooks.js";
import { SHAPE_LABELS, useActiveShape } from "../lib/sceneStore.js";
import { scrollToTop, useLenis } from "../lib/smooth.jsx";
import { PARTICLE_COUNT } from "../scene/shapes.js";
import { sound } from "../lib/sound.js";
import { HoverDecode } from "./Decode.jsx";

export const NAV = [
  { to: "/", label: "Index" },
  { to: "/work", label: "Work" },
  { to: "/certifications", label: "Certifications" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" }
];

const isActive = (pathname, to) => (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`));

function SoundBars({ on }) {
  return (
    <span className="mr-1 inline-flex h-2.5 items-end gap-[2px] align-middle" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className={`w-[2px] ${on ? "bg-accent" : "bg-ink/40"}`}
          animate={on ? { height: ["30%", "100%", "45%", "80%", "30%"] } : { height: "30%" }}
          transition={on ? { duration: 0.9 + i * 0.15, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
        />
      ))}
    </span>
  );
}

export default function Hud({ menuOpen, setMenuOpen, openTerminal }) {
  const ready = useReady();
  const [soundOn, setSoundOn] = useState(sound.isOn());
  useEffect(() => sound.subscribe(setSoundOn), []);
  const lenis = useLenis();
  const { pathname } = useLocation();
  const time = useLocalTime(profile.timezone);
  const shape = useActiveShape();
  const { scrollYProgress } = useScroll();
  const [pct, setPct] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setMenuOpen]);

  const same = (to) => (event) => {
    if (pathname === to) {
      event.preventDefault();
      setMenuOpen(false);
      scrollToTop(lenis, false);
    }
  };

  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-50 font-mono text-[10px] uppercase tracking-[0.18em] text-ink"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.4 }}
      >
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-paper via-paper/80 to-transparent transition-colors duration-700" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-paper via-paper/80 to-transparent transition-colors duration-700" />
        <div className="brackets absolute inset-3 md:inset-4" style={{ "--s": "18px" }} />

        <header className="absolute inset-x-0 top-0 flex items-start justify-between px-6 py-6 md:px-10">
          <Link to="/" onClick={same("/")} className="pointer-events-auto flex items-center gap-3" data-cursor-label="Index">
            <span className="font-display text-sm font-black tracking-[-0.02em]">
              TA<span className="text-accent">/</span>OS
            </span>
            <span className="hidden text-ink/50 sm:inline">Tharindu Abeysinghe — Portfolio</span>
          </Link>

          <nav aria-label="Primary" className="pointer-events-auto hidden md:block">
            <ul className="flex gap-1">
              {NAV.map((item, i) => {
                const active = isActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={same(item.to)}
                      aria-current={active ? "page" : undefined}
                      className={`relative block px-2.5 py-1.5 transition-colors ${active ? "text-paper" : "hover:text-accent"}`}
                    >
                      {active && <motion.span layoutId="hud-nav" className="absolute inset-0 bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                      <span className="relative">
                        <span className="opacity-50">[{String(i + 1).padStart(2, "0")}]</span> <HoverDecode text={item.label} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="menu"
            className="pointer-events-auto border border-ink/40 px-3 py-1.5 md:hidden"
          >
            {menuOpen ? "[ Close ]" : "[ Menu ]"}
          </button>
        </header>

        <div className="absolute bottom-0 left-0 flex items-center gap-4 px-6 py-6 text-ink/60 md:px-10">
          <button type="button" onClick={openTerminal} className="pointer-events-auto uppercase transition-colors hover:text-accent" data-cursor-label="Terminal">
            <span className="text-accent">&gt;_</span> Terminal <span className="hidden opacity-50 lg:inline">[`]</span>
          </button>
          <button
            type="button"
            onClick={() => sound.toggle()}
            aria-pressed={soundOn}
            className="pointer-events-auto uppercase transition-colors hover:text-accent"
            data-cursor-label={soundOn ? "Mute" : "Sound on"}
          >
            <SoundBars on={soundOn} /> Snd {soundOn ? "on" : "off"}
          </button>
          <span className="hidden xl:inline">
            {profile.coordinates} · {time} LKT
          </span>
        </div>
        <div className="absolute bottom-0 right-0 flex items-center gap-4 px-6 py-6 text-ink/60 md:px-10">
          <span className="hidden sm:inline">
            Field <span className="text-accent">{SHAPE_LABELS[shape] || shape}</span>
          </span>
          <span className="hidden lg:inline">{PARTICLE_COUNT.toLocaleString("en-US")} pts</span>
          <span>Scr {String(pct).padStart(3, "0")}%</span>
        </div>

        <div className="absolute left-6 top-1/2 hidden h-[34vh] w-px -translate-y-1/2 bg-ink/15 md:block">
          {Array.from({ length: 11 }, (_, i) => (
            <span key={i} className={`absolute left-0 h-px bg-ink/40 ${i % 5 === 0 ? "w-3" : "w-1.5"}`} style={{ top: `${i * 10}%` }} />
          ))}
          <span className="absolute -left-[3px] h-[7px] w-[7px] bg-accent transition-[top] duration-200" style={{ top: `calc(${pct}% - 3px)` }} />
        </div>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu"
            className="fixed inset-0 z-[45] flex flex-col justify-between bg-paper px-6 pb-10 pt-28"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: ease.inOut }}
          >
            <ul>
              {NAV.map((item, i) => (
                <motion.li
                  key={item.to}
                  className="border-t border-ink/15 last:border-b"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, ease: ease.out, delay: 0.25 + i * 0.06 }}
                >
                  <Link
                    to={item.to}
                    onClick={same(item.to)}
                    className={`flex items-baseline gap-4 py-4 font-display text-[clamp(2.4rem,11vw,4.5rem)] font-black uppercase leading-none tracking-[-0.03em] ${
                      isActive(pathname, item.to) ? "text-accent" : ""
                    }`}
                  >
                    <span className="font-mono text-xs font-normal text-ink/40">[{String(i + 1).padStart(2, "0")}]</span>
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.16em]">
              {profile.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
