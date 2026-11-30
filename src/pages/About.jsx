import { motion } from "framer-motion";
import { disciplines, profile, stackGroups } from "../data/content.js";
import { ease, pad } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import Decode, { Reveal } from "../components/Decode.jsx";
import ShapeZone from "../components/ShapeZone.jsx";
import Footer from "../components/Footer.jsx";

export default function About() {
  const dossier = [
    ["Name", `${profile.first} ${profile.last}`],
    ["Programme", profile.degree],
    ["Institution", profile.school],
    ["Location", `${profile.location} · ${profile.coordinates}`],
    ["Modes", profile.roles.join(" / ")]
  ];

  return (
    <>
      <section className="gutter flex min-h-[100svh] flex-col justify-center pb-20 pt-32">
        <div className="md:w-[58%]">
          <p className="label mb-6">Subject profile // 001</p>
          <h1 className="display text-[clamp(2.8rem,6vw,7rem)]">
            <Decode text="Curious" trigger="mount" delay={0.4} />
            <br />
            <Decode text="by default" trigger="mount" delay={0.6} className="text-accent" scrambleClass="text-ink" />
          </h1>
          <motion.p
            className="mt-8 max-w-lg text-lg leading-relaxed text-ink/75"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 1 }}
          >
            I'm {profile.first} — an undergraduate at {profile.school}, studying for a {profile.degree}. I like problems that start as
            messy data and end as something people can use.
          </motion.p>
          <motion.dl
            className="mt-12 border-t border-ink/20 font-mono text-[11px] uppercase tracking-[0.14em]"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 1.1 } } }}
          >
            {dossier.map(([k, v]) => (
              <motion.div
                key={k}
                className="grid grid-cols-12 gap-3 border-b border-ink/15 py-3"
                variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: ease.out } } }}
              >
                <dt className="col-span-4 text-ink/50">{k}</dt>
                <dd className="col-span-8">{v}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </section>

      <ShapeZone shape="graph" align="right" className="gutter flex min-h-[90svh] items-center py-24">
        <div className="md:w-[58%]">
          <p className="label mb-8">01 // Approach</p>
          <Decode
            as="p"
            duration={2200}
            className="font-display text-[clamp(1.35rem,2.6vw,2.6rem)] font-semibold leading-[1.18] tracking-[-0.02em]"
            text="Good models need good data, and good software needs someone checking it. I sit across both — analysing and modelling data, testing the products built on it, and designing the interfaces people see."
          />
        </div>
      </ShapeZone>

      <section className="gutter py-24">
        <div className="md:w-[60%]">
          <p className="label mb-6">02 // Modes of operation</p>
          <div className="border-b border-ink/15">
            {disciplines.map((d, i) => (
              <ShapeZone key={d.title} as="div" shape={d.shape} align="right">
                <div {...hoverShape(d.shape, "right")} className="group grid grid-cols-12 gap-3 border-t border-ink/15 py-7">
                  <span className="col-span-2 font-mono text-[11px] text-accent">M.{pad(i + 1)}</span>
                  <div className="col-span-10">
                    <h3 className="font-display text-[clamp(1.5rem,3vw,2.8rem)] font-black uppercase leading-none tracking-[-0.03em] transition-transform duration-500 ease-expo group-hover:translate-x-2">
                      {d.title}
                    </h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">{d.body}</p>
                  </div>
                </div>
              </ShapeZone>
            ))}
          </div>
        </div>
      </section>

      <ShapeZone shape="blocks" align="right" className="gutter py-24">
        <div className="md:w-[60%]">
          <p className="label mb-6">03 // Toolkit</p>
          <h2 className="display mb-12 text-[clamp(2rem,4.8vw,5rem)]">
            <Decode text="Instruments" />
          </h2>
          <div className="grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2">
            {stackGroups.map((group, gi) => (
              <Reveal key={group.title} delay={gi * 0.06} className="bg-paper p-6">
                <p className="label mb-5 flex justify-between">
                  <span>{group.title}</span>
                  <span className="text-accent">{pad(group.items.length)}</span>
                </p>
                <ul className="space-y-1.5 font-mono text-sm">
                  {group.items.map((item) => (
                    <li key={item} className="group flex items-center gap-3">
                      <span className="h-1.5 w-1.5 bg-ink/30 transition-colors group-hover:bg-accent" />
                      <span className="transition-transform duration-300 group-hover:translate-x-1">{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </ShapeZone>

      <Footer />
    </>
  );
}
