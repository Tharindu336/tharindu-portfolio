import { useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { projects } from "./data/content.js";
import { certifications } from "./data/certifications.js";
import { ReadyContext, ease } from "./lib/hooks.js";
import { sceneStore } from "./lib/sceneStore.js";
import { SmoothScroll, scrollToTop, useLenis } from "./lib/smooth.jsx";
import ParticleField from "./scene/ParticleField.jsx";
import Boot from "./components/Boot.jsx";
import Cursor from "./components/Cursor.jsx";
import Decode from "./components/Decode.jsx";
import Hud from "./components/Hud.jsx";
import Page from "./components/Page.jsx";
import Terminal from "./components/Terminal.jsx";
import { sound } from "./lib/sound.js";
import Home from "./pages/Home.jsx";
import Work from "./pages/Work.jsx";
import ProjectPage from "./pages/Project.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Certifications from "./pages/Certifications.jsx";
import CertificationPage from "./pages/Certification.jsx";
import NotFound from "./pages/NotFound.jsx";

/**
 * What the particle field becomes for each route. The whole site runs in the
 * dark, cinematic theme (light is still available from the terminal).
 */
function sceneFor(rawPath) {
  const path = rawPath.replace(/\/+$/, "") || "/";
  const theme = "dark";
  if (path === "/") return { page: { shape: "text", align: "center" }, theme };
  if (path === "/work") return { page: { shape: "sphere", align: "right" }, theme };
  if (path === "/about") return { page: { shape: "helix", align: "right", tint: "#8b7bff" }, theme };
  if (path === "/contact") return { page: { shape: "torus", align: "center" }, theme };
  if (path === "/certifications") return { page: { shape: "layers", align: "right", tint: "#c8ff5e" }, theme };
  const cred = path.match(/^\/certifications\/([^/]+)$/);
  const cert = cred && certifications.find((c) => c.slug === cred[1]);
  if (cert) return { page: { shape: cert.art, align: "right", tint: cert.accent }, theme };
  const match = path.match(/^\/work\/([^/]+)$/);
  const project = match && projects.find((p) => p.slug === match[1]);
  if (project) return { page: { shape: project.art, align: "right", tint: project.accent }, theme };
  return { page: { shape: "cloud", align: "center" }, theme };
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <Shell />
      </SmoothScroll>
    </MotionConfig>
  );
}

function Shell() {
  const location = useLocation();
  const lenis = useLenis();
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [flash, setFlash] = useState(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const firstPath = useRef(location.pathname);

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  // Terminal shortcuts: ` or Ctrl/Cmd+K anywhere, "/" when not typing.
  useEffect(() => {
    const onKey = (event) => {
      const typing = event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]");
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setTerminalOpen((v) => !v);
      } else if (event.key === "`" || (event.key === "/" && !typing)) {
        event.preventDefault();
        setTerminalOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Interface sounds (only audible once sound is switched on).
  useEffect(() => {
    let wantsSound = false;
    try {
      wantsSound = window.localStorage.getItem("taos-sound") === "1";
    } catch {
      /* storage unavailable */
    }
    // Browsers need a user gesture before audio can start, so restore on first interaction.
    const restore = () => {
      if (wantsSound && !sound.isOn()) sound.set(true);
      window.removeEventListener("pointerdown", restore);
      window.removeEventListener("keydown", restore);
    };
    window.addEventListener("pointerdown", restore);
    window.addEventListener("keydown", restore);
    const onOver = (event) => {
      if (event.target instanceof Element && event.target.closest("a, button")) sound.tick();
    };
    const onClick = (event) => {
      if (event.target instanceof Element && event.target.closest("a, button")) sound.click();
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", restore);
      window.removeEventListener("keydown", restore);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // Drive the particle field + theme from the route (after boot).
  const booted = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const { page, theme } = sceneFor(location.pathname);
    sceneStore.set({ page, theme, section: null, hover: null, manual: null });
    document.documentElement.dataset.theme = theme;
    setMenuOpen(false);
    if (!booted.current) {
      // The singularity from the boot screen detonates into the first page.
      booted.current = true;
      sceneStore.emit("bang");
    } else if (location.pathname !== firstPath.current) {
      // Every route change is a hyperspace jump.
      sceneStore.emit("warp", { power: 1 });
    }
    if (location.pathname !== firstPath.current) {
      firstPath.current = location.pathname;
      setFlash({ key: location.key, label: location.pathname === "/" ? "/index" : location.pathname });
    }
  }, [location.pathname, location.key, ready]);

  // Content leans with scroll velocity, then springs back.
  useEffect(() => {
    if (!lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let target = 0;
    let current = 0;
    let raf = 0;
    const onScroll = ({ velocity }) => {
      target = Math.max(-1.2, Math.min(1.2, (velocity || 0) * 0.05));
    };
    const loop = () => {
      target *= 0.9;
      current += (target - current) * 0.12;
      document.documentElement.style.setProperty("--skew", current.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    lenis.on("scroll", onScroll);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.off("scroll", onScroll);
      document.documentElement.style.removeProperty("--skew");
    };
  }, [lenis]);

  useEffect(() => {
    if (!lenis) return;
    if (!ready || menuOpen) lenis.stop();
    else lenis.start();
  }, [lenis, ready, menuOpen]);

  return (
    <ReadyContext.Provider value={ready}>
      <a href="#main" className="skip-link fixed left-4 top-4 z-[100] bg-ink px-4 py-2 text-paper">
        Skip to content
      </a>
      <ParticleField />
      <div className="guides hidden md:block" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Hud menuOpen={menuOpen} setMenuOpen={setMenuOpen} openTerminal={() => setTerminalOpen(true)} />
      <Terminal open={terminalOpen} setOpen={setTerminalOpen} />
      {flash && <RouteFlash key={flash.key} label={flash.label} />}

      <AnimatePresence>{!ready && <Boot key="boot" onDone={() => setReady(true)} />}</AnimatePresence>

      <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(lenis)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/work" element={<Page title="Work"><Work /></Page>} />
          <Route path="/work/:slug" element={<ProjectPage />} />
          <Route path="/certifications" element={<Page title="Certifications"><Certifications /></Page>} />
          <Route path="/certifications/:slug" element={<CertificationPage />} />
          <Route path="/about" element={<Page title="About"><About /></Page>} />
          <Route path="/contact" element={<Page title="Contact"><Contact /></Page>} />
          <Route path="*" element={<Page title="Signal lost"><NotFound /></Page>} />
        </Routes>
      </AnimatePresence>
    </ReadyContext.Provider>
  );
}

/** Scan line + decoding route code that sweeps the screen on navigation. */
function RouteFlash({ label }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
      <motion.div
        className="absolute inset-x-0 top-0 bg-ink/[0.06]"
        initial={{ height: "0%", opacity: 1 }}
        animate={{ height: "100%", opacity: [1, 1, 0] }}
        transition={{ duration: 1.1, ease: ease.inOut, times: [0, 0.75, 1] }}
      />
      <motion.div
        className="absolute inset-x-0 h-[2px] bg-accent shadow-[0_0_24px_rgb(var(--accent))]"
        initial={{ top: "0%", opacity: 1 }}
        animate={{ top: "100%", opacity: [1, 1, 0] }}
        transition={{ duration: 1.1, ease: ease.inOut, times: [0, 0.85, 1] }}
      />
      <motion.div
        className="absolute inset-0 grid place-items-center"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.35, delay: 0.75 }}
      >
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink/70">
          <span className="text-accent">→ </span>
          <Decode text={label} trigger="mount" duration={450} />
        </span>
      </motion.div>
    </div>
  );
}
