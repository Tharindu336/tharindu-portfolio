import { Link } from "react-router-dom";
import { pad } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import ShapeZone from "./ShapeZone.jsx";

/** A project row: hover (or scroll through it on touch) to morph the field into the project's shape. */
export default function SystemRow({ project, index }) {
  return (
    <ShapeZone as="div" shape={project.art} align="right" tint={project.accent}>
      <Link
        to={`/work/${project.slug}`}
        {...hoverShape(project.art, "right", project.accent)}
        data-cursor-label="Open system"
        className="jitter group relative grid grid-cols-12 items-center gap-x-3 gap-y-2 border-t border-ink/15 px-1 py-6 md:py-8"
      >
        <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-x-100 group-focus-visible:scale-x-100" />
        <span className="relative col-span-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50 transition-colors group-hover:text-accent md:col-span-2">
          Sys.{pad(index + 1)}
        </span>
        <span className="jitter-target relative col-span-9 font-display text-[clamp(1.4rem,3.2vw,3.2rem)] font-black uppercase leading-[0.95] tracking-[-0.03em] transition-[color,transform] duration-500 ease-expo group-hover:translate-x-2 group-hover:text-paper md:col-span-7">
          {project.title}
        </span>
        <span className="relative col-span-9 col-start-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55 transition-colors group-hover:text-paper/60 md:col-span-2 md:col-start-auto">
          {project.category}
        </span>
        <span className="relative hidden text-right font-mono text-[11px] text-ink/55 transition-colors group-hover:text-accent md:col-span-1 md:block">
          ↗
        </span>
      </Link>
    </ShapeZone>
  );
}
