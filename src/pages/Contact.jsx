import { motion } from "framer-motion";
import { profile } from "../data/content.js";
import { ease, pad, useLocalTime } from "../lib/hooks.js";
import Decode from "../components/Decode.jsx";
import Footer from "../components/Footer.jsx";

export default function Contact() {
  const time = useLocalTime(profile.timezone);
  const channels = [
    ...(profile.email ? [{ label: "Email", handle: profile.email, href: `mailto:${profile.email}` }] : []),
    ...profile.socials
  ];

  return (
    <>
      <section className="gutter flex min-h-[100svh] flex-col items-center justify-center pb-24 pt-32 text-center">
        <p className="label mb-6">Channel // Open</p>
        <h1 className="display text-[clamp(3.2rem,13vw,13rem)]">
          <Decode text="Let's" trigger="mount" delay={0.4} />
          <br />
          <Decode text="talk" trigger="mount" delay={0.6} className="text-accent" scrambleClass="text-ink" />
        </h1>
        <motion.div
          className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.1 }}
        >
          <span className="flex items-center gap-2">
            <span className="blink h-2 w-2 bg-accent" /> Open to opportunities in data, analytics & QA
          </span>
          <span>{profile.location}</span>
          <span>{time} LKT · UTC+05:30</span>
        </motion.div>
      </section>

      <section className="gutter pb-24" aria-label="Channels">
        <ul className="border-b border-ink/15">
          {channels.map((c, i) => (
            <motion.li
              key={c.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: ease.out, delay: i * 0.08 }}
            >
              <a
                href={c.href}
                target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                data-cursor-label="Connect"
                className="jitter group relative grid grid-cols-12 items-center gap-3 border-t border-ink/15 py-8 md:py-12"
              >
                <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-700 ease-expo group-hover:scale-x-100" />
                <span className="relative col-span-2 font-mono text-[11px] text-ink/50 group-hover:text-paper md:col-span-1">[{pad(i + 1)}]</span>
                <span className="jitter-target relative col-span-10 font-display text-[clamp(2.2rem,7vw,7rem)] font-black uppercase leading-none tracking-[-0.04em] transition-[color,transform] duration-500 ease-expo group-hover:translate-x-3 group-hover:text-paper md:col-span-7">
                  {c.label}
                </span>
                <span className="relative col-span-10 col-start-3 break-all font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60 group-hover:text-paper md:col-span-3 md:col-start-auto">
                  {c.handle}
                </span>
                <span className="relative col-span-12 text-right font-display text-3xl group-hover:text-paper md:col-span-1">↗</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>
      <Footer cta={false} />
    </>
  );
}
