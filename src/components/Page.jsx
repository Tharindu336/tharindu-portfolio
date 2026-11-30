import { useEffect } from "react";
import { motion } from "framer-motion";
import { ease } from "../lib/hooks.js";

const SITE = "Tharindu Abeysinghe";

export default function Page({ title, children }) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — TA/OS`;
  }, [title]);

  return (
    <motion.main
      id="main"
      className="relative z-10"
      initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: { duration: 0.9, ease: ease.out, delay: 0.35 },
        transitionEnd: { filter: "none" }
      }}
      exit={{ opacity: 0, y: -20, filter: "blur(10px)", transition: { duration: 0.45, ease: ease.inOut } }}
    >
      <div className="skew-wrap">{children}</div>
    </motion.main>
  );
}
