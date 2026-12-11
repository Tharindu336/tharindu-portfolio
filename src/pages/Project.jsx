import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { projects } from "../data/content.js";
import { ease, fitTitle, pad } from "../lib/hooks.js";
import { SHAPE_LABELS, hoverShape } from "../lib/sceneStore.js";
import Page from "../components/Page.jsx";
import Decode, { Reveal } from "../components/Decode.jsx";
import Footer from "../components/Footer.jsx";
import NotFound from "./NotFound.jsx";

export default function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return (
      <Page title="Signal lost">
        <NotFound message="No system is registered under that ID." />
      </Page>
    );
  }

  const project = projects[index];
  return (
    <Page title={project.title}>
      <Detail project={project} index={index} next={projects[(index + 1) % projects.length]} />
    </Page>
  );
}

function ActionLink({ href, cursor, text }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" data-cursor-label={cursor} className="group inline-flex font-mono text-xs uppercase tracking-[0.2em]">
      <span className="brackets relative overflow-hidden px-8 py-4">
        <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-expo group-hover:scale-x-100" />
        <span className="relative transition-colors group-hover:text-paper">{text}</span>
      </span>
    </a>
  );
}

function Detail({ project, index, next }) {
  const telemetry = [
    ["System ID", `SYS.${pad(index + 1)}`],
    ["Category", project.category],
    ["Year", project.year],
    ["Stack", project.stack.join(" / ")],
    ["Field signature", SHAPE_LABELS[project.art] || project.art]
  ];

  return (
    <>
      <section className="gutter pb-16 pt-28 md:pt-36">
        <div className="md:w-[58%]">
          <Link to="/work" className="group mb-12 inline-flex font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60 hover:text-accent">
            <span className="mr-2 inline-block transition-transform duration-500 ease-expo group-hover:-translate-x-1">←</span> Index
          </Link>
          <p className="label mb-5">
            Sys.{pad(index + 1)} / {pad(projects.length)} — {project.category}
          </p>
          <h1 className="display text-[length:var(--fs-m)] md:text-[length:var(--fs-d)]" style={fitTitle(project.title)}>
            <Decode text={project.title} trigger="mount" delay={0.4} duration={1100} />
          </h1>
          <motion.p
            className="mt-8 max-w-xl text-lg leading-relaxed text-ink/75 md:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.9 }}
          >
            {project.summary}
          </motion.p>

          <motion.dl
            className="mt-12 border-t border-ink/20 font-mono text-[11px] uppercase tracking-[0.14em]"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 1 } } }}
          >
            {telemetry.map(([k, v]) => (
              <motion.div
                key={k}
                className="grid grid-cols-12 gap-3 border-b border-ink/15 py-3"
                variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: ease.out } } }}
              >
                <dt className="col-span-5 text-ink/50 sm:col-span-4">{k}</dt>
                <dd className="col-span-7 sm:col-span-8">{v}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </section>

      <section className="gutter py-20">
        <div className="md:w-[58%]">
          <p className="label mb-8">// Overview</p>
          <div className="space-y-6">
            {project.description.map((para, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p className="font-display text-[clamp(1.15rem,1.9vw,1.75rem)] font-semibold leading-[1.3] tracking-[-0.015em]">{para}</p>
              </Reveal>
            ))}
          </div>

          <p className="label mb-6 mt-20">// Highlights</p>
          <ul className="border-b border-ink/15">
            {project.highlights.map((h, i) => (
              <Reveal as="li" key={h} delay={i * 0.06} className="flex items-baseline gap-5 border-t border-ink/15 py-5">
                <span className="font-mono text-[11px] text-accent">[{pad(i + 1)}]</span>
                <span className="text-lg md:text-xl">{h}</span>
              </Reveal>
            ))}
          </ul>

          <div className="mt-14 flex flex-wrap gap-4">
            {project.live && <ActionLink href={project.live} cursor="Live" text="[ Open live site ↗ ]" />}
            {project.apk && <ActionLink href={project.apk} cursor="Download" text="[ Download Android APK ↓ ]" />}
            {project.url && <ActionLink href={project.url} cursor="GitHub" text="[ Access source ↗ ]" />}
          </div>
        </div>
      </section>

      <section className="gutter py-20">
        <Link
          to={`/work/${next.slug}`}
          {...hoverShape(next.art, "right")}
          data-cursor-label="Next system"
          className="jitter group block border-t border-ink/20 pt-8 md:w-[70%]"
        >
          <p className="label mb-5">Next system →</p>
          <h2
            className="display jitter-target text-[length:var(--fs-m)] transition-colors duration-500 group-hover:text-accent md:text-[length:var(--fs-d)]"
            style={fitTitle(next.title, { desktop: 64 })}
          >
            {next.title}
          </h2>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/55">{next.category}</p>
        </Link>
      </section>
      <Footer />
    </>
  );
}
