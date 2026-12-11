import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { certifications, formatDate } from "../data/certifications.js";
import { ease, fitTitle, pad } from "../lib/hooks.js";
import { hoverShape } from "../lib/sceneStore.js";
import Page from "../components/Page.jsx";
import Decode, { Reveal } from "../components/Decode.jsx";
import Footer from "../components/Footer.jsx";
import NotFound from "./NotFound.jsx";

export default function CertificationPage() {
  const { slug } = useParams();
  const index = certifications.findIndex((c) => c.slug === slug);

  if (index === -1) {
    return (
      <Page title="Signal lost">
        <NotFound message="No credential is registered under that ID." />
      </Page>
    );
  }

  const cert = certifications[index];
  return (
    <Page title={cert.title}>
      <Detail cert={cert} index={index} next={certifications[(index + 1) % certifications.length]} />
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

function Detail({ cert, index, next }) {
  const record = [
    ["Record ID", `CRED.${pad(index + 1)}`],
    ["Issued by", cert.issuer],
    ["Delivered via", cert.via],
    ["Type", cert.type],
    ["Issued", formatDate(cert.date)],
    ...(cert.courses ? [["Courses", `${pad(cert.courses.length)} completed`]] : []),
    ["Credential ID", cert.credentialId || "Shown on certificate"],
    ["Status", cert.verifyUrl ? "Verifiable online" : "Certificate on file"]
  ];

  return (
    <>
      <section className="gutter pb-16 pt-28 md:pt-36">
        <div className="md:w-[58%]">
          <Link to="/certifications" className="group mb-12 inline-flex font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60 hover:text-accent">
            <span className="mr-2 inline-block transition-transform duration-500 ease-expo group-hover:-translate-x-1">←</span> Credentials
          </Link>
          <p className="label mb-5">
            Cred.{pad(index + 1)} / {pad(certifications.length)} — {cert.type}
          </p>
          <h1 className="display text-[length:var(--fs-m)] md:text-[length:var(--fs-d)]" style={fitTitle(cert.title, { desktop: 50 })}>
            <Decode text={cert.title} trigger="mount" delay={0.4} duration={1100} />
          </h1>
          {cert.fullTitle && <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">{cert.fullTitle}</p>}
          <motion.p
            className="mt-8 max-w-xl text-lg leading-relaxed text-ink/75 md:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.9 }}
          >
            {cert.summary}
          </motion.p>

          <motion.dl
            className="mt-12 border-t border-ink/20 font-mono text-[11px] uppercase tracking-[0.14em]"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 1 } } }}
          >
            {record.map(([k, v]) => (
              <motion.div
                key={k}
                className="grid grid-cols-12 gap-3 border-b border-ink/15 py-3"
                variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: ease.out } } }}
              >
                <dt className="col-span-5 text-ink/50 sm:col-span-4">{k}</dt>
                <dd className={`col-span-7 break-words sm:col-span-8 ${k === "Status" && cert.verifyUrl ? "text-accent" : ""}`}>{v}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </section>

      <section className="gutter py-16" aria-label="Certificate">
        <div className="md:w-[58%]">
          <p className="label mb-6 flex justify-between">
            <span>// Proof of completion</span>
            <span className="text-accent">{cert.verifyUrl ? "Verified record" : "Original certificate"}</span>
          </p>
          <Reveal>
            <a
              href={cert.image}
              target="_blank"
              rel="noreferrer"
              data-cursor-label="Full size"
              className="brackets group block p-3 md:p-4"
              style={{ "--s": "16px" }}
            >
              <img
                src={cert.image}
                alt={`Certificate: ${cert.fullTitle || cert.title}, issued to Tharindu Abeysinghe by ${cert.issuer}`}
                loading="lazy"
                decoding="async"
                className="block w-full border border-ink/15 transition-[filter,transform] duration-700 ease-expo group-hover:scale-[1.01]"
              />
            </a>
          </Reveal>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/50">Select the certificate to open it at full size.</p>

          {cert.badge && (
            <Reveal className="mt-10 flex items-center gap-6 border-t border-ink/15 pt-8">
              <img src={cert.badge} alt={`${cert.issuer} digital badge for ${cert.title}`} loading="lazy" className="h-24 w-auto md:h-28" />
              <p className="max-w-xs text-sm leading-relaxed text-ink/65">Digital badge issued with the certification.</p>
            </Reveal>
          )}
        </div>
      </section>

      <section className="gutter py-20">
        <div className="md:w-[58%]">
          <p className="label mb-8">// Overview</p>
          <div className="space-y-6">
            {cert.description.map((para, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p className="font-display text-[clamp(1.15rem,1.9vw,1.75rem)] font-semibold leading-[1.3] tracking-[-0.015em]">{para}</p>
              </Reveal>
            ))}
          </div>

          <p className="label mb-6 mt-20">// Learning outcomes</p>
          <ul className="border-b border-ink/15">
            {cert.outcomes.map((o, i) => (
              <Reveal as="li" key={o} delay={i * 0.05} className="flex items-baseline gap-5 border-t border-ink/15 py-5">
                <span className="font-mono text-[11px] text-accent">[{pad(i + 1)}]</span>
                <span className="text-lg md:text-xl">{o}</span>
              </Reveal>
            ))}
          </ul>

          {cert.courses && (
            <>
              <p className="label mb-6 mt-20 flex justify-between">
                <span>// Courses in this programme</span>
                <span className="text-accent">{pad(cert.courses.length)}</span>
              </p>
              <ol className="grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2">
                {cert.courses.map((course, i) => (
                  <Reveal as="li" key={course} delay={(i % 6) * 0.04} className="group flex gap-4 bg-paper p-5">
                    <span className="font-mono text-[11px] text-ink/45 transition-colors group-hover:text-accent">C.{pad(i + 1)}</span>
                    <span className="text-sm leading-snug">{course}</span>
                  </Reveal>
                ))}
              </ol>
            </>
          )}

          <p className="label mb-6 mt-20">// Skills</p>
          <ul className="flex flex-wrap gap-1 font-mono text-[11px] uppercase tracking-[0.14em]">
            {cert.skills.map((s) => (
              <li key={s} className="border border-ink/20 px-3 py-2">
                {s}
              </li>
            ))}
          </ul>

          <p className="label mb-6 mt-20">// Verification</p>
          <p className="max-w-xl text-sm leading-relaxed text-ink/65">
            {cert.verifyUrl
              ? `This credential can be confirmed on the issuer's site${cert.credentialId ? ` using ID ${cert.credentialId}` : ""}.`
              : cert.verifyNote}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {cert.verifyUrl && <ActionLink href={cert.verifyUrl} cursor="Verify" text="[ Verify credential ↗ ]" />}
            <ActionLink href={cert.image} cursor="Certificate" text="[ View certificate ↗ ]" />
          </div>
        </div>
      </section>

      <section className="gutter py-20">
        <Link
          to={`/certifications/${next.slug}`}
          {...hoverShape(next.art, "right", next.accent)}
          data-cursor-label="Next record"
          className="jitter group block border-t border-ink/20 pt-8 md:w-[70%]"
        >
          <p className="label mb-5">Next record →</p>
          <h2
            className="display jitter-target text-[length:var(--fs-m)] transition-colors duration-500 group-hover:text-accent md:text-[length:var(--fs-d)]"
            style={fitTitle(next.title, { desktop: 64 })}
          >
            {next.title}
          </h2>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/55">
            {next.issuer} · {next.type}
          </p>
        </Link>
      </section>
      <Footer />
    </>
  );
}
