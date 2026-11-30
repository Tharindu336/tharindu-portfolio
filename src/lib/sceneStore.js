import { useSyncExternalStore } from "react";

/**
 * Tiny global store that tells the particle field what to become.
 * Priority: manual (terminal) > hover > section (scroll zone) > page.
 * Each target is { shape, align, tint? } where align is "center" | "right" | "left"
 * and tint is an optional hex colour the field glows in.
 */
const state = {
  page: { shape: "core", align: "center" },
  section: null,
  hover: null,
  manual: null,
  theme: "dark"
};

const listeners = new Set();
const fxListeners = new Set();

export const sceneStore = {
  get: () => state,
  set(patch) {
    Object.assign(state, patch);
    listeners.forEach((fn) => fn(state));
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  /** One-off effects for the field, e.g. emit("shock", { x: 0, y: 0, strength: 1 }) with x/y in screen NDC. */
  emit(kind, detail = {}) {
    fxListeners.forEach((fn) => fn(kind, detail));
  },
  onFx(fn) {
    fxListeners.add(fn);
    return () => fxListeners.delete(fn);
  }
};

export const activeTarget = (s) => s.manual || s.hover || s.section || s.page;

export function useActiveShape() {
  return useSyncExternalStore(sceneStore.subscribe, () => activeTarget(state).shape);
}

let hoverTimer = 0;
/** Mouse handlers that morph the field into `shape` while hovered. */
export function hoverShape(shape, align = "right", tint = null) {
  return {
    onMouseEnter: () => {
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => sceneStore.set({ hover: { shape, align, tint } }), 60);
    },
    onMouseLeave: () => {
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => sceneStore.set({ hover: null }), 140);
    }
  };
}

export const SHAPE_LABELS = {
  core: "Singularity",
  text: "Identity",
  cloud: "Entropy",
  sphere: "Globe",
  helix: "Helix",
  torus: "Portal",
  surface: "Terrain",
  phone: "Device",
  pulse: "Cardio",
  curve: "Sigmoid",
  blocks: "Lattice",
  slots: "Reels",
  gallery: "Tiles",
  graph: "Network",
  mines: "Grid",
  layers: "Stack"
};
