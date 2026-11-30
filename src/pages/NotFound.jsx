import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Decode from "../components/Decode.jsx";

export default function NotFound({ message = "The page you requested is not on this frequency." }) {
  const { pathname } = useLocation();
  return (
    <section className="gutter flex min-h-[100svh] flex-col items-center justify-center py-32 text-center">
      <p className="label mb-6">Error 404 // Entropy detected</p>
      <h1 className="display text-[clamp(3rem,12vw,12rem)]">
        <Decode text="Signal" trigger="mount" delay={0.4} />
        <br />
        <Decode text="lost" trigger="mount" delay={0.6} className="text-accent" scrambleClass="text-ink" />
      </h1>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}>
        <p className="mt-8 text-lg text-ink/75">{message}</p>
        <p className="mt-3 break-all font-mono text-[11px] uppercase tracking-[0.16em] text-ink/50">Requested: {pathname}</p>
        <Link to="/" data-cursor-label="Re-sync" className="group mt-12 inline-flex font-mono text-xs uppercase tracking-[0.2em]">
          <span className="brackets relative overflow-hidden px-8 py-4">
            <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-expo group-hover:scale-x-100" />
            <span className="relative transition-colors group-hover:text-paper">[ Re-sync to index ]</span>
          </span>
        </Link>
      </motion.div>
    </section>
  );
}
