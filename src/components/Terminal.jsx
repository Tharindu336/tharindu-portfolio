import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { disciplines, profile, projects } from "../data/content.js";
import { ease, pad } from "../lib/hooks.js";
import { SHAPE_LABELS, sceneStore } from "../lib/sceneStore.js";
import { sound } from "../lib/sound.js";

const PAGES = { index: "/", home: "/", work: "/work", certifications: "/certifications", certs: "/certifications", about: "/about", contact: "/contact" };
const SHAPES = Object.keys(SHAPE_LABELS);

const COMMANDS = {
  help: "List commands",
  ls: "List all systems (projects)",
  open: "open <slug|number> — open a system",
  cd: "cd <index|work|certs|about|contact> — go to a page",
  whoami: "Who is this?",
  skills: "Capabilities and modes",
  contact: "Ways to reach me",
  shape: `shape <name|reset> — reshape the field (${SHAPES.length} forms)`,
  shock: "Fire a shockwave through the field",
  warp: "Jump to hyperspace",
  bang: "Detonate the field",
  theme: "theme <light|dark> — switch the interface",
  sound: "sound <on|off> — synthesized UI audio",
  github: "Open GitHub",
  linkedin: "Open LinkedIn",
  date: "Local time in Sri Lanka",
  clear: "Clear the screen",
  exit: "Close the terminal"
};

const findProject = (arg) => {
  if (!arg) return null;
  const n = Number(arg);
  if (Number.isInteger(n) && n >= 1 && n <= projects.length) return projects[n - 1];
  const q = arg.toLowerCase();
  return projects.find((p) => p.slug === q) || projects.find((p) => p.slug.startsWith(q) || p.title.toLowerCase().startsWith(q));
};

function complete(input) {
  const parts = input.split(" ");
  if (parts.length === 1) return Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0]));
  const [cmd, arg = ""] = parts;
  const pool = {
    open: projects.map((p) => p.slug),
    cd: Object.keys(PAGES),
    shape: [...SHAPES, "reset"],
    theme: ["light", "dark"],
    sound: ["on", "off"]
  }[cmd];
  return (pool || []).filter((o) => o.startsWith(arg)).map((o) => `${cmd} ${o}`);
}

export default function Terminal({ open, setOpen }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const [lines, setLines] = useState([
    { kind: "sys", text: "TA/OS terminal v3.0 — type `help` to list commands. Tab completes, ↑/↓ for history." }
  ]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const print = (...out) => setLines((prev) => [...prev, ...out.map((o) => (typeof o === "string" ? { kind: "out", text: o } : o))]);

  function run(raw) {
    const input = raw.trim();
    print({ kind: "cmd", text: input });
    if (!input) return;
    setHistory((h) => [input, ...h.filter((x) => x !== input)].slice(0, 40));
    const [cmd, ...rest] = input.split(/\s+/);
    const arg = rest.join(" ").toLowerCase();

    switch (cmd.toLowerCase()) {
      case "help":
        print(...Object.entries(COMMANDS).map(([k, v]) => `  ${k.padEnd(9)} ${v}`));
        break;
      case "ls":
        print(...projects.map((p, i) => `  ${pad(i + 1)}  ${p.slug.padEnd(28)} ${p.category}`), "  → open <slug|number>");
        break;
      case "open": {
        const p = findProject(arg);
        if (!p) print({ kind: "err", text: `open: no system matches "${arg}". Try \`ls\`.` });
        else {
          print(`Opening ${p.title}…`);
          navigate(`/work/${p.slug}`);
          setOpen(false);
        }
        break;
      }
      case "cd": {
        const to = PAGES[arg || "index"];
        if (!to) print({ kind: "err", text: `cd: ${arg}: no such page (index, work, certs, about, contact)` });
        else {
          navigate(to);
          setOpen(false);
        }
        break;
      }
      case "whoami":
        print(
          `${profile.first} ${profile.last}`,
          `${profile.degree} — ${profile.school}`,
          `Modes: ${profile.roles.join(" / ")}`,
          `Location: ${profile.location} (${profile.coordinates})`
        );
        break;
      case "skills":
        print(...disciplines.map((d, i) => `  M.${pad(i + 1)} ${d.title.padEnd(18)} ${d.tags.join(", ")}`));
        break;
      case "contact":
        print(...(profile.email ? [`  email     ${profile.email}`] : []), ...profile.socials.map((s) => `  ${s.label.toLowerCase().padEnd(9)} ${s.href}`));
        break;
      case "shape":
        if (arg === "reset" || !arg) {
          sceneStore.set({ manual: null });
          print("Field returned to page control.");
        } else if (!SHAPES.includes(arg)) {
          print({ kind: "err", text: `shape: unknown form "${arg}". Available: ${SHAPES.join(", ")}` });
        } else {
          sceneStore.set({ manual: { shape: arg, align: "center" } });
          print(`Field → ${SHAPE_LABELS[arg]}. (\`shape reset\` to release)`);
        }
        break;
      case "shock":
        sceneStore.emit("shock", { x: 0, y: 0.1, strength: 1.8 });
        print("Shockwave fired.");
        break;
      case "warp":
        sceneStore.emit("warp", { power: 1.2 });
        print("Engaging hyperdrive.");
        break;
      case "bang":
        sceneStore.emit("bang");
        print("Boom.");
        break;
      case "theme":
        if (arg !== "light" && arg !== "dark") print({ kind: "err", text: "theme: use `theme light` or `theme dark`" });
        else {
          sceneStore.set({ theme: arg });
          document.documentElement.dataset.theme = arg;
          print(`Theme → ${arg} (resets on navigation).`);
        }
        break;
      case "sound":
        if (arg !== "on" && arg !== "off") print({ kind: "err", text: "sound: use `sound on` or `sound off`" });
        else {
          sound.set(arg === "on");
          print(`Sound ${arg}.`);
        }
        break;
      case "github":
      case "linkedin": {
        const s = profile.socials.find((x) => x.label.toLowerCase() === cmd.toLowerCase());
        if (s) window.open(s.href, "_blank", "noopener");
        print(`Opening ${s?.label}…`);
        break;
      }
      case "date":
        print(new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: profile.timezone }).format(new Date()) + " (LKT)");
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
        setOpen(false);
        break;
      case "sudo":
        print({ kind: "err", text: "Permission denied. Nice try." });
        break;
      default:
        print({ kind: "err", text: `${cmd}: command not found. Type \`help\`.` });
    }
  }

  function onKeyDown(event) {
    sound.key();
    if (event.key === "Enter") {
      run(value);
      setValue("");
      setCursor(-1);
    } else if (event.key === "Tab") {
      event.preventDefault();
      const options = complete(value);
      if (options.length === 1) setValue(`${options[0]} `);
      else if (options.length > 1) print({ kind: "cmd", text: value }, options.join("   "));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(history.length - 1, cursor + 1);
      if (history[next]) {
        setCursor(next);
        setValue(history[next]);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = cursor - 1;
      setCursor(Math.max(-1, next));
      setValue(next >= 0 ? history[next] : "");
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-x-3 top-3 z-[75] md:inset-x-auto md:right-6 md:top-20 md:w-[min(640px,calc(100vw-3rem))]"
          initial={{ opacity: 0, y: -16, clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ opacity: 0, y: -16, clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.45, ease: ease.inOut }}
          role="dialog"
          aria-label="TA/OS terminal"
          data-no-field
          data-lenis-prevent
        >
          <div className="border border-ink/25 bg-paper/90 font-mono text-[12px] shadow-[0_30px_80px_rgb(0_0_0/0.18)] backdrop-blur-md" onClick={() => inputRef.current?.focus()}>
            <div className="flex items-center justify-between border-b border-ink/15 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-ink/60">
              <span>
                <span className="text-accent">■</span> guest@ta-os — terminal
              </span>
              <button type="button" onClick={() => setOpen(false)} className="hover:text-accent">
                [ esc ]
              </button>
            </div>
            <div ref={scrollRef} className="max-h-[46vh] min-h-[180px] overflow-y-auto px-4 py-3 leading-relaxed">
              {lines.map((l, i) => (
                <pre
                  key={i}
                  className={`whitespace-pre-wrap break-words font-mono ${
                    l.kind === "cmd" ? "text-ink" : l.kind === "err" ? "text-accent" : l.kind === "sys" ? "text-ink/50" : "text-ink/75"
                  }`}
                >
                  {l.kind === "cmd" ? `› ${l.text}` : l.text}
                </pre>
              ))}
              <label className="mt-1 flex items-center gap-2">
                <span className="text-accent">›</span>
                <input
                  ref={inputRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  aria-label="Terminal command"
                  className="flex-1 bg-transparent text-ink caret-accent outline-none"
                />
              </label>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
