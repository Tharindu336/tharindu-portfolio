import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { disciplines, profile, projects } from "../data/content.js";
import { ease, pad, useReady } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import Decode, { DecodeCycle, Reveal } from "../components/Decode.jsx";
import ShapeZone from "../components/ShapeZone.jsx";
import SystemRow from "../components/SystemRow.jsx";
import Footer from "../components/Footer.jsx";
import { Magnetic, Tilt } from "../components/Tilt.jsx";

const featured = projects.filter((p) => p.featured);

export default function Home() {
  return (
    <>
      <Hero />
      <Manifest />
      <Systems />
      <Disciplines />
      <Transmit />
      <Footer cta={false} />
    </>
  );
}

function Hero() {
  const ready = useReady();
  const fade = (delay) => ({
    initial: { opacity: 0, y: 12 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    transition: { duration: 0.9, ease: ease.out, delay }
  });

  return (
    <section className="gutter relative flex h-[100svh] min-h-[620px] flex-col justify-between pb-20 pt-24 md:pt-28">
      <h1 className="sr-only">
        {profile.first} {profile.last} — {profile.roles.join(", ")}
      </h1>

      <motion.div className="flex flex-wrap items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em]" {...fade(0.3)}>
        <div className="space-y-1">
          <p className="text-ink/50">// Subject 001</p>
          <Decode text={`${profile.first} ${profile.last}`} start={ready} trigger="mount" delay={0.4} />
        </div>
        <div className="space-y-1 sm:text-right">
          <p className="text-ink/50">// Status</p>
          <p className="flex items-center gap-2 sm:justify-end">
            <span className="blink h-2 w-2 bg-accent" /> Open to opportunities
          </p>
        </div>
      </motion.div>

      <motion.div className="grid gap-6 border-t border-ink/20 pt-5 md:grid-cols-12 md:items-end" {...fade(1.4)}>
        <div className="md:col-span-5">
          <p className="label mb-2">Current role</p>
          <DecodeCycle words={profile.roles} className="font-display text-[clamp(1.1rem,2.3vw,2rem)] font-extrabold uppercase leading-none tracking-[-0.02em]" />
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink/70 md:col-span-4">
          Data science, software quality and product interfaces — from raw dataset to shipped app.
        </p>
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/55 md:col-span-3 md:text-right">
          <p className="hidden md:block">Move — disturb · Click — shockwave</p>
          <p className="mt-1 hidden md:block">Hold — gravity well · [`] — terminal</p>
          <p className="md:hidden">Tap — shockwave · Hold — gravity well</p>
          <p className="mt-1 flex items-center gap-2 md:justify-end">
            Scroll
            <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-accent">
              ↓
            </motion.span>
          </p>
        </div>
      </motion.div>
    </section>
  );
}

function Manifest() {
  return (
    <ShapeZone shape="sphere" align="right" className="gutter flex min-h-[110svh] items-center py-24">
      <div className="md:w-[58%]">
        <p className="label mb-8">01 // Manifest</p>
        <Decode
          as="p"
          text={profile.intro}
          duration={2400}
          className="font-display text-[clamp(1.35rem,2.6vw,2.6rem)] font-semibold leading-[1.18] tracking-[-0.02em]"
        />
        <Reveal className="mt-12 grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-3" delay={0.2}>
          {[
            ["Degree", "BSc (Hons) IT"],
            ["Institution", "Open University of Sri Lanka"],
            ["Location", profile.location]
          ].map(([k, v]) => (
            <div key={k} className="bg-paper p-4">
              <p className="label mb-2">{k}</p>
              <p className="text-sm">{v}</p>
            </div>
          ))}
        </Reveal>
        <Magnetic className="mt-10">
          <Link to="/about" className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="brackets px-4 py-2.5 transition-colors group-hover:bg-ink group-hover:text-paper">Full profile →</span>
          </Link>
        </Magnetic>
      </div>
    </ShapeZone>
  );
}

function Systems() {
  return (
    <section className="gutter py-24 md:py-32">
      <div className="md:w-[60%]">
        <p className="label mb-6">02 // Systems index</p>
        <h2 className="display mb-4 text-[clamp(2.6rem,7vw,7rem)]">
          <Decode text="Selected" />
          <br />
          <Decode text="systems" delay={0.2} className="text-accent" scrambleClass="text-ink" />
        </h2>
        <p className="mb-12 max-w-md text-sm leading-relaxed text-ink/65">
          Hover a system — the field rebuilds itself into it. On touch devices, just scroll.
        </p>
        <div className="border-b border-ink/15">
          {featured.map((project) => (
            <SystemRow key={project.slug} project={project} index={projects.indexOf(project)} />
          ))}
        </div>
        <Link to="/work" className="group mt-10 inline-flex font-mono text-[11px] uppercase tracking-[0.18em]">
          <span className="brackets px-4 py-2.5 transition-colors group-hover:bg-ink group-hover:text-paper">
            All {pad(projects.length)} systems →
          </span>
        </Link>
      </div>
    </section>
  );
}

function Disciplines() {
  return (
    <ShapeZone shape="layers" align="right" className="gutter py-24 md:py-32">
      <div className="md:w-[60%]">
        <p className="label mb-6">03 // Capabilities</p>
        <h2 className="display mb-12 text-[clamp(2.2rem,5.6vw,6rem)]">
          <Decode text="Four modes" />
          <br />
          <Decode text="of operation" delay={0.2} />
        </h2>
        <div className="grid gap-px border border-ink/15 bg-ink/15 [perspective:1200px] sm:grid-cols-2">
          {disciplines.map((d, i) => (
            <Reveal key={d.title} delay={i * 0.06} className="h-full">
              <Tilt {...hoverShape(d.shape, "right")} className="group h-full overflow-hidden bg-paper p-6 md:p-8">
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-y-100" />
                <div className="relative transition-colors duration-500 group-hover:text-paper">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
                    <span className="text-accent">M.{pad(i + 1)}</span>
                    <span className="opacity-50">{d.tags.slice(0, 2).join(" / ")}</span>
                  </div>
                  <h3 className="mt-10 font-display text-xl font-extrabold uppercase tracking-[-0.02em] md:text-2xl">{d.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed opacity-70">{d.body}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </ShapeZone>
  );
}

function Transmit() {
  return (
    <ShapeZone shape="torus" align="center" className="gutter flex min-h-[100svh] flex-col items-center justify-center py-24 text-center">
      <p className="label mb-6">04 // Uplink</p>
      <h2 className="display text-[clamp(2.8rem,10vw,10rem)]">
        <Decode text="Build the" />
        <br />
        <Decode text="next system" delay={0.2} className="text-accent" scrambleClass="text-ink" />
      </h2>
      <Magnetic className="mt-12" strength={0.45}>
        <Link to="/contact" data-cursor-label="Transmit" className="group inline-flex font-mono text-xs uppercase tracking-[0.2em]">
          <span className="brackets relative overflow-hidden px-8 py-4 shadow-[0_0_0_rgb(var(--accent)/0)] transition-shadow duration-500 group-hover:shadow-[0_0_60px_rgb(var(--accent)/0.55)]">
            <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-expo group-hover:scale-x-100" />
            <span className="relative transition-colors group-hover:text-paper">[ Open a channel ]</span>
          </span>
        </Link>
      </Magnetic>
    </ShapeZone>
  );
}
