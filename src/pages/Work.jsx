import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { categories, projects } from "../data/content.js";
import { ease, pad } from "../lib/hooks.js";
import Decode from "../components/Decode.jsx";
import SystemRow from "../components/SystemRow.jsx";
import Footer from "../components/Footer.jsx";

export default function Work() {
  const [filter, setFilter] = useState("All");
  const list = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <section className="gutter pb-10 pt-32 md:pt-40">
        <div className="md:w-[60%]">
          <p className="label mb-6">Index // {pad(projects.length)} systems online</p>
          <h1 className="display text-[clamp(3.4rem,11vw,11rem)]">
            <Decode text="Work" trigger="mount" delay={0.4} />
            <span className="ml-3 align-top font-mono text-[clamp(0.9rem,1.6vw,1.3rem)] font-normal tracking-normal text-accent">
              [{pad(list.length)}]
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/65">
            Public projects from GitHub — ML notebooks, mobile apps, backends and logic programming. Every system has its own
            signature in the field.
          </p>
        </div>
      </section>

      <section className="gutter pb-8" aria-label="Filter systems">
        <LayoutGroup id="work-filter">
          <div className="flex flex-wrap gap-1 font-mono text-[11px] uppercase tracking-[0.14em] md:w-[60%]">
            {categories.map((c) => {
              const selected = c === filter;
              const count = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={selected}
                  className={`relative border border-ink/20 px-3 py-2 transition-colors ${selected ? "text-paper" : "hover:border-ink/60"}`}
                >
                  {selected && <motion.span layoutId="filter" className="absolute inset-0 bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative">
                    {c} <span className="opacity-50">{pad(count)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </section>

      <section className="gutter pb-24">
        <motion.ul layout className="border-b border-ink/15 md:w-[60%]">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((project) => (
              <motion.li
                key={project.slug}
                layout
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.45, ease: ease.out }}
              >
                <SystemRow project={project} index={projects.indexOf(project)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </section>
      <Footer />
    </>
  );
}
