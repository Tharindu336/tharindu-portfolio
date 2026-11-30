import { createContext, useContext, useEffect, useState } from "react";

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.76, 0, 0.24, 1]
};

export const ReadyContext = createContext(false);
export const useReady = () => useContext(ReadyContext);

export function useMediaQuery(query) {
  const get = () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

export function useLocalTime(timeZone) {
  const format = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

/**
 * Font-size CSS variables that keep the longest word of `text` on one line.
 * `mobile` / `desktop` = share of the viewport width the heading may use.
 */
export function fitTitle(text, { mobile = 86, desktop = 56, max = 7.4 } = {}) {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length), 4);
  const per = 0.95; // approx. Unbounded Black glyph width in em
  return {
    "--fs-m": `min(13vw, ${(mobile / (longest * per)).toFixed(2)}vw)`,
    "--fs-d": `min(${max}vw, ${(desktop / (longest * per)).toFixed(2)}vw)`
  };
}

export function pad(n) {
  return String(n).padStart(2, "0");
}
