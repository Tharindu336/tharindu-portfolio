import { Link } from "react-router-dom";
import { profile } from "../data/content.js";
import { useLocalTime } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import { scrollToTop, useLenis } from "../lib/smooth.jsx";
import Decode from "./Decode.jsx";

export default function Footer({ cta = true }) {
  const lenis = useLenis();
  const time = useLocalTime(profile.timezone);

  return (
    <footer className="gutter relative z-10 pb-24 pt-16">
      {cta && (
        <Link to="/contact" {...hoverShape("torus", "center")} data-cursor-label="Transmit" className="jitter group block border-t border-ink/20 pt-10">
          <p className="label mb-6">// Next transmission</p>
          <h2 className="display jitter-target text-[clamp(2.6rem,9.5vw,10rem)] transition-colors duration-500 group-hover:text-accent">
            <Decode text="Open a channel" />
            <span className="ml-3 inline-block transition-transform duration-700 ease-expo group-hover:translate-x-4">→</span>
          </h2>
        </Link>
      )}
      <div className="mt-16 grid gap-6 border-t border-ink/15 pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60 md:grid-cols-4">
        <div className="flex gap-5">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
              {s.label} ↗
            </a>
          ))}
        </div>
        <span>
          {profile.location} · {time} LKT
        </span>
        <span>React · Three.js · GLSL</span>
        <button type="button" onClick={() => scrollToTop(lenis, false)} className="text-left uppercase transition-colors hover:text-accent md:text-right">
          [ Return to top ↑ ]
        </button>
      </div>
      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/35">— End of transmission · © {new Date().getFullYear()}</p>
    </footer>
  );
}
