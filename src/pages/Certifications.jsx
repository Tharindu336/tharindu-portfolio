import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { certCategories, certifications, certStats, formatDate } from "../data/certifications.js";
import { ease, pad } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import Decode, { Reveal } from "../components/Decode.jsx";
import ShapeZone from "../components/ShapeZone.jsx";
import Footer from "../components/Footer.jsx";

export default function Certifications() {
  const [filter, setFilter] = useState("All");
  const list = filter === "All" ? certifications : certifications.filter((c) => c.category === filter);
  const stats = certStats();
  const readout = [
    ["Records", stats.records],
    ["Issuers", stats.issuers],
    ["Courses completed", stats.courses],
    ["Verifiable online", stats.verifiable]
  ];

  return (
    <>
      <section className="gutter pb-10 pt-32 md:pt-40">
        <div className="md:w-[60%]">
          <p className="label mb-6">Credentials // {pad(certifications.length)} records on file</p>
          <h1 className="display text-[clamp(2.8rem,8vw,8rem)]">
            <Decode text="Certifications" trigger="mount" delay={0.4} />
            <br />
            <Decode text="& licences" trigger="mount" delay={0.6} className="text-accent" scrambleClass="text-ink" />
            <span className="ml-3 align-top font-mono text-[clamp(0.9rem,1.6vw,1.3rem)] font-normal tracking-normal text-accent">
              [{pad(list.length)}]
            </span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/65">
            Professional certificates, specializations and courses from IBM, Oracle, AWS, Google, Microsoft, Anthropic and others.
            Each record opens with the certificate itself as proof, what it covered, and a link to verify it.
          </p>
        </div>
      </section>

      <section className="gutter pb-12" aria-label="Summary">
        <motion.dl
          className="grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-4 md:w-[60%]"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.9 } } }}
        >
          {readout.map(([k, v]) => (
            <motion.div
              key={k}
              className="bg-paper p-5"
              variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } } }}
            >
              <dt className="label">{k}</dt>
              <dd className="mt-3 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-black leading-none tracking-[-0.03em]">{pad(v)}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </section>

      <section className="gutter pb-8" aria-label="Filter credentials">
        <LayoutGroup id="cert-filter">
          <div className="flex flex-wrap gap-1 font-mono text-[11px] uppercase tracking-[0.14em] md:w-[60%]">
            {certCategories.map((c) => {
              const selected = c === filter;
              const count = c === "All" ? certifications.length : certifications.filter((x) => x.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={selected}
                  className={`relative border border-ink/20 px-3 py-2 transition-colors ${selected ? "text-paper" : "hover:border-ink/60"}`}
                >
                  {selected && <motion.span layoutId="cert-filter-pill" className="absolute inset-0 bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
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
            {list.map((cert) => (
              <motion.li
                key={cert.slug}
                layout
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.45, ease: ease.out }}
              >
                <CertRow cert={cert} index={certifications.indexOf(cert)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        <Reveal className="mt-8 max-w-md font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-ink/50 md:w-[60%]">
          Coursera records can be checked at coursera.org/verify with the credential ID shown on each record.
        </Reveal>
      </section>
      <Footer />
    </>
  );
}

/** A credential row: issuer, title and date, opening the full record. */
function CertRow({ cert, index }) {
  return (
    <ShapeZone as="div" shape={cert.art} align="right" tint={cert.accent}>
      <Link
        to={`/certifications/${cert.slug}`}
        {...hoverShape(cert.art, "right", cert.accent)}
        data-cursor-label="Open record"
        className="jitter group relative grid grid-cols-12 items-center gap-x-3 gap-y-2 border-t border-ink/15 px-1 py-6 md:py-7"
      >
        <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-x-100 group-focus-visible:scale-x-100" />
        <span className="relative col-span-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50 transition-colors group-hover:text-accent md:col-span-2">
          Cred.{pad(index + 1)}
        </span>
        <span className="relative col-span-9 md:col-span-7">
          <span className="jitter-target block font-display text-[clamp(1.15rem,2.2vw,2.1rem)] font-black uppercase leading-[0.98] tracking-[-0.025em] transition-[color,transform] duration-500 ease-expo group-hover:translate-x-2 group-hover:text-paper">
            {cert.title}
          </span>
          <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55 transition-colors group-hover:text-paper/60">
            {cert.issuer} · {cert.type}
          </span>
        </span>
        <span className="relative col-span-9 col-start-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55 transition-colors group-hover:text-paper/60 md:col-span-2 md:col-start-auto">
          {formatDate(cert.date, { short: true })}
        </span>
        <span className="relative hidden text-right font-mono text-[11px] text-ink/55 transition-colors group-hover:text-accent md:col-span-1 md:block">
          {cert.verifyUrl ? "✓" : "↗"}
        </span>
      </Link>
    </ShapeZone>
  );
}
