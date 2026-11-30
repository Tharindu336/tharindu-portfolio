// Point-cloud generators. Every generator returns exactly N xyz points
// (Float32Array of length N*3) roughly inside a radius of ~3 units.

// The physics runs on SIM_SIZE x SIM_SIZE float textures — one texel per particle.
export const SIM_SIZE = typeof window !== "undefined" && window.innerWidth < 768 ? 128 : 208;
export const PARTICLE_COUNT = SIM_SIZE * SIM_SIZE;

const TAU = Math.PI * 2;
const rnd = (a = -1, b = 1) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function build(N, fn) {
  const out = new Float32Array(N * 3);
  const p = [0, 0, 0];
  for (let i = 0; i < N; i += 1) {
    fn(p, i);
    out[i * 3] = p[0];
    out[i * 3 + 1] = p[1];
    out[i * 3 + 2] = p[2];
  }
  return out;
}

function rotate(arr, rx = 0, ry = 0, rz = 0) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  for (let i = 0; i < arr.length; i += 3) {
    let x = arr[i];
    let y = arr[i + 1];
    let z = arr[i + 2];
    let t = y * cx - z * sx;
    z = y * sx + z * cx;
    y = t;
    t = x * cy + z * sy;
    z = -x * sy + z * cy;
    x = t;
    t = x * cz - y * sz;
    y = x * sz + y * cz;
    x = t;
    arr[i] = x;
    arr[i + 1] = y;
    arr[i + 2] = z;
  }
  return arr;
}

function onSphere(p, radius) {
  const u = Math.random() * 2 - 1;
  const th = Math.random() * TAU;
  const s = Math.sqrt(1 - u * u);
  p[0] = radius * s * Math.cos(th);
  p[1] = radius * u;
  p[2] = radius * s * Math.sin(th);
}

function rectPerimeter(p, w, h) {
  const t = Math.random() * 2 * (w + h);
  if (t < w) [p[0], p[1]] = [t - w / 2, h / 2];
  else if (t < w + h) [p[0], p[1]] = [w / 2, h / 2 - (t - w)];
  else if (t < 2 * w + h) [p[0], p[1]] = [w / 2 - (t - w - h), -h / 2];
  else [p[0], p[1]] = [-w / 2, -h / 2 + (t - 2 * w - h)];
}

const generators = {
  cloud: (N) =>
    build(N, (p) => {
      onSphere(p, Math.cbrt(Math.random()));
      p[0] *= 7.5;
      p[1] *= 4.4;
      p[2] = p[2] * 4 - 1;
    }),

  // Singularity shown while the system boots: a dense core, a tilted accretion disk and polar jets.
  core: (N) =>
    rotate(
      build(N, (p) => {
        const k = Math.random();
        if (k < 0.3) {
          onSphere(p, 0.18 + Math.pow(Math.random(), 3) * 0.32);
        } else if (k < 0.9) {
          const r = 0.75 + Math.pow(Math.random(), 1.8) * 2.3;
          const th = Math.random() * TAU;
          const arm = Math.sin(th * 2 - r * 2.4) * 0.5 + 0.5;
          const h = gauss() * 0.045 * (1 + r * 0.4) * (0.4 + arm);
          [p[0], p[1], p[2]] = [Math.cos(th) * r, h, Math.sin(th) * r];
        } else {
          const t = Math.pow(Math.random(), 1.6);
          const side = Math.random() < 0.5 ? -1 : 1;
          const spread = 0.04 + t * 0.22;
          [p[0], p[1], p[2]] = [gauss() * spread, side * (0.35 + t * 3.2), gauss() * spread];
        }
      }),
      0.42,
      0,
      0.18
    ),

  sphere: (N) =>
    build(N, (p) => {
      const k = Math.random();
      const R = 2.3;
      if (k < 0.52) {
        const lat = -Math.PI / 2 + ((Math.floor(Math.random() * 15) + 0.5) / 15) * Math.PI;
        const th = Math.random() * TAU;
        [p[0], p[1], p[2]] = [R * Math.cos(lat) * Math.cos(th), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(th)];
      } else if (k < 0.82) {
        const th = (Math.floor(Math.random() * 12) / 12) * TAU;
        const lat = rnd(-Math.PI / 2, Math.PI / 2);
        [p[0], p[1], p[2]] = [R * Math.cos(lat) * Math.cos(th), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(th)];
      } else if (k < 0.93) {
        const th = Math.random() * TAU;
        const r = 3.3 + gauss() * 0.04;
        [p[0], p[1], p[2]] = [Math.cos(th) * r, Math.sin(th) * r * 0.22, Math.sin(th) * r];
      } else {
        onSphere(p, rnd(0.2, 1.3));
      }
    }),

  helix: (N) =>
    rotate(
      build(N, (p) => {
        const H = 6.4;
        const turns = 2.2;
        const R = 1.15;
        if (Math.random() < 0.76) {
          const t = Math.random();
          const a = t * TAU * turns + (Math.random() < 0.5 ? 0 : Math.PI);
          [p[0], p[1], p[2]] = [Math.cos(a) * R + gauss() * 0.06, (t - 0.5) * H + gauss() * 0.05, Math.sin(a) * R + gauss() * 0.06];
        } else {
          const t = (Math.floor(Math.random() * 28) + 0.5) / 28;
          const a = t * TAU * turns;
          const s = rnd(-1, 1);
          [p[0], p[1], p[2]] = [Math.cos(a) * R * s, (t - 0.5) * H, Math.sin(a) * R * s];
        }
      }),
      0,
      0,
      0.35
    ),

  torus: (N) =>
    rotate(
      build(N, (p) => {
        const R = 2.15;
        const u = Math.random() * TAU;
        if (Math.random() < 0.78) {
          const v = Math.random() * TAU;
          const r = 0.5 + gauss() * 0.03;
          [p[0], p[1], p[2]] = [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)];
        } else {
          const t = Math.random();
          const rad = R * (1 - t * 0.92);
          const a = u + t * 7;
          [p[0], p[1], p[2]] = [Math.cos(a) * rad, Math.sin(a) * rad, -t * 3.2];
        }
      }),
      0.3,
      -0.25,
      0
    ),

  surface: (N) =>
    rotate(
      build(N, (p) => {
        const lines = 34;
        let x;
        let z;
        if (Math.random() < 0.5) {
          x = rnd(-3.2, 3.2);
          z = -2 + (Math.floor(Math.random() * lines) / (lines - 1)) * 4;
        } else {
          z = rnd(-2, 2);
          x = -3.2 + (Math.floor(Math.random() * lines) / (lines - 1)) * 6.4;
        }
        const y = Math.sin(x * 1.1) * 0.45 + Math.cos(z * 1.6 + x * 0.5) * 0.35 + Math.sin(Math.hypot(x, z) * 1.8) * 0.2;
        [p[0], p[1], p[2]] = [x, y, z];
      }),
      0.55,
      0.35,
      0
    ),

  phone: (N) => {
    const W = 1.55;
    const H = 3.15;
    const blocks = [
      [-0.55, 1.22, 1.1, 0.08],
      [-0.55, 0.35, 1.1, 0.6],
      [-0.55, -0.05, 1.1, 0.22],
      [-0.55, -0.4, 1.1, 0.22],
      [-0.55, -0.75, 1.1, 0.22],
      [-0.55, -1.3, 1.1, 0.2]
    ];
    return rotate(
      build(N, (p) => {
        const k = Math.random();
        if (k < 0.45) {
          const t = Math.random() * TAU;
          const n = 8;
          const c = Math.cos(t);
          const s = Math.sin(t);
          p[0] = (W / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
          p[1] = (H / 2) * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
          p[2] = Math.random() < 0.5 ? 0.12 : -0.12;
        } else if (k < 0.88) {
          const [x, y, w, h] = pick(blocks);
          [p[0], p[1], p[2]] = [x + Math.random() * w, y + Math.random() * h, 0.14];
        } else {
          [p[0], p[1], p[2]] = [rnd(-W / 2, W / 2), rnd(-H / 2, H / 2), 0.12];
        }
      }),
      0.08,
      -0.5,
      0.12
    );
  },

  pulse: (N) => {
    const ecg = (x) => {
      const ph = (((x + 3.6) % 1.8) + 1.8) % 1.8 / 1.8;
      if (ph > 0.42 && ph < 0.46) return ((ph - 0.42) / 0.04) * 1.3;
      if (ph >= 0.46 && ph < 0.5) return 1.3 - ((ph - 0.46) / 0.04) * 2.1;
      if (ph >= 0.5 && ph < 0.54) return -0.8 + ((ph - 0.5) / 0.04) * 0.8;
      return 0;
    };
    return build(N, (p) => {
      const t = Math.random() * TAU;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.13;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.13 + 0.3;
      const k = Math.random();
      if (k < 0.4) {
        [p[0], p[1], p[2]] = [hx, hy, gauss() * 0.12];
      } else if (k < 0.84) {
        const s = Math.sqrt(Math.random());
        const depth = Math.sqrt(Math.max(0, 1 - s * s)) * 0.9;
        [p[0], p[1], p[2]] = [hx * s, hy * s + (1 - s) * 0.4, (Math.random() < 0.5 ? -1 : 1) * depth * Math.random()];
      } else {
        const x = rnd(-3.6, 3.6);
        [p[0], p[1], p[2]] = [x, ecg(x) - 0.1, 1.1];
      }
    });
  },

  curve: (N) =>
    rotate(
      build(N, (p) => {
        const sig = (x) => 2.6 / (1 + Math.exp(-2.2 * x)) - 1.3;
        if (Math.random() < 0.6) {
          const x = rnd(-3, 3);
          [p[0], p[1], p[2]] = [x, sig(x), -1.4 + (Math.floor(Math.random() * 14) / 13) * 2.8];
        } else {
          const x = (Math.random() < 0.5 ? 1.6 : -1.6) + gauss() * 0.9;
          [p[0], p[1], p[2]] = [x, sig(x) + gauss() * 0.7, gauss() * 1.4];
        }
      }),
      0.3,
      -0.45,
      0
    ),

  blocks: (N) =>
    rotate(
      build(N, (p) => {
        const n = 4;
        const s = 0.38;
        const gap = 0.95;
        const c = [0, 1, 2].map(() => (Math.floor(Math.random() * n) - (n - 1) / 2) * gap);
        const axis = Math.floor(Math.random() * 3);
        for (let a = 0; a < 3; a += 1) {
          p[a] = c[a] + (a === axis ? rnd(-s, s) : Math.random() < 0.5 ? -s : s);
        }
      }),
      0.6,
      0.7,
      0
    ),

  slots: (N) =>
    rotate(
      build(N, (p) => {
        const reel = Math.floor(Math.random() * 3);
        const cx = (reel - 1) * 1.45;
        const R = 1.15;
        const k = Math.random();
        if (k < 0.45) {
          const th = Math.random() * TAU;
          [p[0], p[1], p[2]] = [cx + (Math.random() < 0.5 ? -0.6 : 0.6), Math.cos(th) * R, Math.sin(th) * R];
        } else if (k < 0.85) {
          const a = (Math.floor(Math.random() * 8) / 8) * TAU + reel * 0.4;
          [p[0], p[1], p[2]] = [cx + rnd(-0.6, 0.6), Math.cos(a) * R, Math.sin(a) * R];
        } else {
          rectPerimeter(p, 4.8, 2.9);
          p[2] = 1.25;
        }
      }),
      0.25,
      -0.35,
      0
    ),

  gallery: (N) => {
    const R = seeded(19);
    const tiles = [];
    for (let c = 0; c < 4; c += 1) {
      let y = 1.9;
      for (let r = 0; r < 3; r += 1) {
        const h = 0.7 + R() * 0.7;
        tiles.push({ x: (c - 1.5) * 1.3, y: y - h / 2, w: 1.1, h, z: (R() - 0.5) * 1.6 });
        y -= h + 0.2;
      }
    }
    return rotate(
      build(N, (p) => {
        const t = pick(tiles);
        if (Math.random() < 0.55) rectPerimeter(p, t.w, t.h);
        else [p[0], p[1]] = [rnd(-t.w / 2, t.w / 2), rnd(-t.h / 2, t.h / 2)];
        p[0] += t.x;
        p[1] += t.y;
        p[2] = t.z;
      }),
      0.1,
      -0.45,
      0
    );
  },

  graph: (N) => {
    const R = seeded(11);
    const nodes = Array.from({ length: 22 }, () => {
      const u = R() * 2 - 1;
      const th = R() * TAU;
      const rad = 1.2 + R() * 1.6;
      const s = Math.sqrt(1 - u * u);
      return [rad * s * Math.cos(th), rad * u * 0.8, rad * s * Math.sin(th)];
    });
    const edges = [];
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
        .filter((e) => e.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach((e) => edges.push([a, nodes[e.j]]));
    });
    return build(N, (p) => {
      if (Math.random() < 0.42) {
        const n = pick(nodes);
        [p[0], p[1], p[2]] = [n[0] + gauss() * 0.13, n[1] + gauss() * 0.13, n[2] + gauss() * 0.13];
      } else {
        const [a, b] = pick(edges);
        const t = Math.random();
        [p[0], p[1], p[2]] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      }
    });
  },

  mines: (N) => {
    const g = 8;
    const cell = 0.62;
    const R = seeded(5);
    const raised = Array.from({ length: g * g }, () => R() < 0.35);
    const mine = Array.from({ length: g * g }, () => R() < 0.12);
    return rotate(
      build(N, (p) => {
        const ci = Math.floor(Math.random() * g * g);
        const cx = ((ci % g) - (g - 1) / 2) * cell;
        const cz = (Math.floor(ci / g) - (g - 1) / 2) * cell;
        const h = raised[ci] ? 0.25 : 0;
        if (mine[ci] && Math.random() < 0.5) {
          onSphere(p, 0.16);
          [p[0], p[1], p[2]] = [p[0] + cx, p[1] + h + 0.25, p[2] + cz];
        } else {
          rectPerimeter(p, cell * 0.84, cell * 0.84);
          [p[0], p[1], p[2]] = [cx + p[0], h, cz + p[1]];
        }
      }),
      0.75,
      0.6,
      0
    );
  },

  layers: (N) =>
    rotate(
      build(N, (p) => {
        const L = Math.floor(Math.random() * 4);
        const s = 2.1;
        if (Math.random() < 0.4) {
          rectPerimeter(p, s, s);
        } else {
          const line = -s / 2 + (Math.floor(Math.random() * 8) / 7) * s;
          const along = rnd(-s / 2, s / 2);
          [p[0], p[1]] = Math.random() < 0.5 ? [line, along] : [along, line];
        }
        [p[0], p[1], p[2]] = [p[0], (L - 1.5) * 0.95, p[1]];
      }),
      0.5,
      0.75,
      0
    )
};

export const SPINS = new Set(["core", "sphere", "helix", "torus", "surface", "phone", "pulse", "curve", "blocks", "slots", "gallery", "graph", "mines", "layers"]);

const cache = new Map();

export function generateShape(name, N) {
  const key = `${name}|${N}`;
  if (!cache.has(key)) cache.set(key, (generators[name] || generators.cloud)(N));
  return cache.get(key);
}

/** Samples the rendered name from a 2D canvas into `N` points, `width` world units wide. */
export async function textShape(N, width, lines = ["THARINDU", "ABEYSINGHE"]) {
  const key = `text|${N}|${width.toFixed(2)}`;
  if (cache.has(key)) return cache.get(key);

  const font = (size) => `900 ${size}px Unbounded, "Arial Black", sans-serif`;
  try {
    await document.fonts.load(font(200));
  } catch {
    /* fall back to whatever font is available */
  }

  const size = 200;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.font = font(size);
  const widths = lines.map((l) => ctx.measureText(l).width);
  const maxW = Math.max(...widths);
  const lineH = size * 1.02;
  canvas.width = Math.ceil(maxW + 20);
  canvas.height = Math.ceil(lineH * lines.length + 20);
  ctx.font = font(size);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, (canvas.width - widths[i]) / 2, 10 + i * lineH));

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const candidates = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) candidates.push(x, y);
    }
  }

  const scale = width / canvas.width;
  const out = build(N, (p) => {
    if (candidates.length === 0 || Math.random() < 0.06) {
      [p[0], p[1], p[2]] = [rnd(-width * 0.55, width * 0.55), rnd(-2, 2), rnd(-1.5, 1)];
      return;
    }
    const c = Math.floor(Math.random() * (candidates.length / 2)) * 2;
    p[0] = (candidates[c] - canvas.width / 2 + rnd(-1, 1)) * scale;
    p[1] = -(candidates[c + 1] - canvas.height / 2 + rnd(-1, 1)) * scale;
    p[2] = rnd(-0.12, 0.12);
  });
  cache.set(key, out);
  return out;
}
