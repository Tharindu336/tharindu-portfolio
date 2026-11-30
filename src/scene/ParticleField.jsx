import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GPUComputationRenderer } from "three/addons/misc/GPUComputationRenderer.js";
import { activeTarget, sceneStore } from "../lib/sceneStore.js";
import { sound } from "../lib/sound.js";
import { PARTICLE_COUNT, SIM_SIZE, SPINS, generateShape, textShape } from "./shapes.js";
import { createPost } from "./post.js";
import { ADDITIVE, createStars } from "./stars.js";

/* ------------------------------------------------------------------ */
/* Simulation shaders (run on SIM_SIZE x SIM_SIZE float textures)      */
/* ------------------------------------------------------------------ */

const velocityShader = /* glsl */ `
uniform float uTime;
uniform float uDelta;
uniform float uMix;
uniform float uFlow;
uniform float uRadius;
uniform float uRepel;
uniform float uHold;
uniform float uShockT;
uniform float uShockStrength;
uniform float uWarp;
uniform float uScatter;
uniform vec3 uMouse;
uniform vec3 uMouseVel;
uniform vec3 uShockOrigin;
uniform vec3 uCamDir;
uniform sampler2D tTargetA;
uniform sampler2D tTargetB;
uniform sampler2D tRand;

// Curl-ish flow: cheap, divergence-light swirl.
vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.3 + t * 0.7) + sin(p.z * 1.9 - t * 0.5),
    sin(p.z * 1.5 + t * 0.6) + sin(p.x * 1.7 + t * 0.4),
    sin(p.x * 1.4 - t * 0.8) + sin(p.y * 1.1 + t * 0.3)
  ) * 0.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 pos = texture2D(tPosition, uv).xyz;
  vec3 vel = texture2D(tVelocity, uv).xyz;
  vec4 rnd = texture2D(tRand, uv);

  // Staggered target switch: each particle departs when uMix passes its delay.
  vec3 target = mix(texture2D(tTargetA, uv).xyz, texture2D(tTargetB, uv).xyz, step(rnd.x * 0.6, uMix));

  // Scroll-scrubbed disintegration: the shape comes apart toward the viewer.
  float sc = uScatter * uScatter;
  target += vec3((rnd.z - 0.5) * 8.0, (rnd.w - 0.5) * 5.0, rnd.x * 7.5) * sc * (0.35 + rnd.y);

  // Spring toward target (per-particle stiffness gives an organic, layered arrival).
  vec3 acc = (target - pos) * (4.0 + rnd.y * 6.0) * (1.0 - uWarp * 0.85);

  // Ambient flow field.
  acc += flow(pos * 0.9 + rnd.z, uTime) * uFlow;

  // Cursor: repel + drag (fast cursor movement flings particles).
  vec3 d = pos - uMouse;
  d.z *= 0.35;
  float len = length(d) + 1e-5;
  vec3 n = d / len;
  float fall = 1.0 - smoothstep(0.0, uRadius, len);
  acc += n * fall * fall * uRepel;
  acc += uMouseVel * fall * 7.0;

  // Hold: gravity well + vortex.
  if (uHold > 0.001) {
    float hf = 1.0 - smoothstep(0.0, uRadius * 3.2, len);
    acc += (-n * 16.0 + cross(n, vec3(0.0, 0.0, 1.0)) * 26.0) * hf * uHold;
  }

  // Shockwave: an expanding ring that kicks particles outward.
  float age = uTime - uShockT;
  if (age > 0.0 && age < 1.8) {
    vec3 sd = pos - uShockOrigin;
    float sl = length(sd) + 1e-5;
    float band = exp(-pow(sl - age * 5.5, 2.0) * 5.0);
    acc += (sd / sl) * band * uShockStrength * 60.0 * (1.0 - age / 1.8);
  }

  // Warp: the whole field rushes past the camera and fans outward.
  if (uWarp > 0.001) {
    vec3 radial = pos - uCamDir * dot(pos, uCamDir) + (rnd.xyz - 0.5) * 0.4;
    acc += (normalize(radial + 1e-4) * (3.0 + rnd.w * 9.0) + uCamDir * (10.0 + rnd.x * 26.0)) * uWarp;
  }

  vel += acc * uDelta;
  vel *= exp(-3.1 * uDelta);
  gl_FragColor = vec4(vel, 1.0);
}
`;

const positionShader = /* glsl */ `
uniform float uDelta;
void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec3 pos = texture2D(tPosition, uv).xyz;
  vec3 vel = texture2D(tVelocity, uv).xyz;
  gl_FragColor = vec4(pos + vel * uDelta, 1.0);
}
`;

/* ------------------------------------------------------------------ */
/* Render shaders — write signed light (colour minus background)       */
/* ------------------------------------------------------------------ */

const renderVertex = /* glsl */ `
attribute vec2 aRef;
uniform sampler2D tPosition;
uniform sampler2D tVelocity;
uniform sampler2D tRand;
uniform float uSize;
uniform float uPixelRatio;
uniform float uTime;
uniform float uFocus;
uniform float uAperture;
uniform float uOpacity;
uniform float uIntensity;
uniform float uTintAmt;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uHot;
uniform vec3 uCool;
uniform vec3 uTint;
uniform vec3 uBg;
varying vec3 vLight;
varying float vSoft;

void main() {
  vec3 pos = texture2D(tPosition, aRef).xyz;
  vec3 vel = texture2D(tVelocity, aRef).xyz;
  vec4 rnd = texture2D(tRand, aRef);
  float speed = length(vel);
  float heat = smoothstep(0.9, 4.5, speed);
  float white = smoothstep(5.5, 12.0, speed);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;

  // Depth of field: out-of-focus particles swell into soft bokeh discs.
  float coc = clamp(abs(depth - uFocus) * uAperture, 0.0, 7.0);
  float base = uSize * (0.55 + rnd.y * 0.9) * (1.0 + heat * 1.1) * uPixelRatio * (10.0 / max(depth, 0.2));
  float size = min(base + coc * coc * uPixelRatio * 2.2, 80.0 * uPixelRatio);
  gl_PointSize = max(size, 1.0);
  float energy = clamp((base * base) / (size * size), 0.06, 1.0);
  vSoft = clamp(coc / 2.5, 0.0, 1.0);

  // Colour: base ink, a tinted strand, far-depth cool, accent sparks, blackbody heat.
  vec3 col = uColor;
  float strand = smoothstep(0.25, 0.85, sin(pos.y * 0.9 + pos.x * 0.6 + uTime * 0.6 + rnd.z * 2.0) * 0.5 + 0.5);
  col = mix(col, uTint, uTintAmt * mix(0.35, 0.95, strand) * step(0.3, rnd.z));
  col = mix(col, uCool, smoothstep(11.0, 14.0, depth) * 0.55);
  float spark = step(0.975, rnd.w);
  float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + rnd.z * 4.0) + rnd.w * 60.0);
  col = mix(col, uAccent, max(spark * twinkle, heat));
  col = mix(col, uHot, white);

  float alpha = (0.45 + 0.55 * rnd.y) * uOpacity * uIntensity * mix(1.0, energy * 1.6, vSoft);
  alpha *= 1.0 + heat * 0.8 + spark * 0.8;
  alpha *= smoothstep(0.4, 1.6, depth);
  vLight = (col - uBg) * alpha;
}
`;

const renderFragment = /* glsl */ `
varying vec3 vLight;
varying float vSoft;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float sharp = smoothstep(0.5, 0.26, d);
  float bokeh = smoothstep(0.5, 0.4, d) * (0.45 + 0.55 * smoothstep(0.15, 0.46, d));
  gl_FragColor = vec4(vLight * mix(sharp, bokeh, vSoft), 1.0);
}
`;

/* ------------------------------------------------------------------ */
/* Palettes (display-space RGB, matched to the CSS theme tokens)       */
/* ------------------------------------------------------------------ */

const hex = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const PALETTES = {
  dark: {
    bg: hex("#0b0b0c"),
    ink: hex("#efe9e0"),
    accent: hex("#ff5c1a"),
    hot: hex("#ffe2b8"),
    cool: hex("#7f9cff"),
    nebulaA: new THREE.Vector3(0.12, 0.035, 0.01),
    nebulaB: new THREE.Vector3(0.015, 0.03, 0.075),
    intensity: 0.62,
    stars: 0.9,
    bloom: 1.35,
    trail: 0.62
  },
  light: {
    bg: hex("#e8e6e1"),
    ink: hex("#141414"),
    accent: hex("#ff4d00"),
    hot: hex("#ff2a00"),
    cool: hex("#56607a"),
    nebulaA: new THREE.Vector3(-0.035, -0.04, -0.045),
    nebulaB: new THREE.Vector3(-0.03, -0.02, 0.0),
    intensity: 1,
    stars: 0.55,
    bloom: 0.4,
    trail: 0.45
  }
};

const TAU = Math.PI * 2;
const hexCache = new Map();
const hexCached = (h) => {
  if (!hexCache.has(h)) hexCache.set(h, hex(h));
  return hexCache.get(h);
};
const ease = (k, dt) => 1 - Math.exp(-k * dt);

function dataTexture(data) {
  const tex = new THREE.DataTexture(data, SIM_SIZE, SIM_SIZE, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  return tex;
}

/** Attack-then-decay envelope for one-off effects (t in seconds since trigger). */
function envelope(t, attack, decay) {
  if (t < 0) return 0;
  if (t < attack) return t / attack;
  return Math.exp(-(t - attack) * decay);
}

export default function ParticleField() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return undefined; // No WebGL: the site still works without the field.
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobileDevice = window.innerWidth < 768;
    let pixelRatio = Math.min(window.devicePixelRatio, mobileDevice ? 1.5 : 1.75);
    renderer.setPixelRatio(pixelRatio);
    mount.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%" });

    const N = PARTICLE_COUNT;

    // ---- GPU simulation --------------------------------------------------
    const gpu = new GPUComputationRenderer(SIM_SIZE, SIM_SIZE, renderer);
    if (!renderer.extensions.has("EXT_color_buffer_float")) gpu.setDataType(THREE.HalfFloatType);

    const pos0 = gpu.createTexture();
    const vel0 = gpu.createTexture();
    const start = generateShape("cloud", N);
    for (let i = 0; i < N; i += 1) {
      pos0.image.data[i * 4] = start[i * 3] * 1.6;
      pos0.image.data[i * 4 + 1] = start[i * 3 + 1] * 1.6;
      pos0.image.data[i * 4 + 2] = start[i * 3 + 2] * 1.6;
      pos0.image.data[i * 4 + 3] = 1;
    }

    const rand = new Float32Array(N * 4);
    for (let i = 0; i < rand.length; i += 1) rand[i] = Math.random();
    const targetA = new Float32Array(N * 4);
    const targetB = new Float32Array(N * 4);
    targetA.set(pos0.image.data);
    targetB.set(pos0.image.data);
    const texRand = dataTexture(rand);
    const texA = dataTexture(targetA);
    const texB = dataTexture(targetB);

    const velVar = gpu.addVariable("tVelocity", velocityShader, vel0);
    const posVar = gpu.addVariable("tPosition", positionShader, pos0);
    gpu.setVariableDependencies(velVar, [posVar, velVar]);
    gpu.setVariableDependencies(posVar, [posVar, velVar]);

    const vu = velVar.material.uniforms;
    Object.assign(vu, {
      uTime: { value: 0 },
      uDelta: { value: 0.016 },
      uMix: { value: 1 },
      uFlow: { value: 0.2 },
      uRadius: { value: 1 },
      uRepel: { value: 0 },
      uHold: { value: 0 },
      uShockT: { value: -10 },
      uShockStrength: { value: 0 },
      uWarp: { value: 0 },
      uScatter: { value: 0 },
      uMouse: { value: new THREE.Vector3(999, 999, 0) },
      uMouseVel: { value: new THREE.Vector3() },
      uShockOrigin: { value: new THREE.Vector3() },
      uCamDir: { value: new THREE.Vector3(0, 0, 1) },
      tTargetA: { value: texA },
      tTargetB: { value: texB },
      tRand: { value: texRand }
    });
    posVar.material.uniforms.uDelta = { value: 0.016 };

    const initError = gpu.init();
    if (initError) {
      // Float render targets unsupported: leave the page without the field.
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      return undefined;
    }

    // ---- Post-processing -------------------------------------------------
    const post = createPost(renderer, { mobile: mobileDevice });
    const pu = post.uniforms;

    // ---- Render points ---------------------------------------------------
    const startTheme = sceneStore.get().theme === "light" ? "light" : "dark";
    const pal = PALETTES[startTheme];
    const shared = {
      uPixelRatio: { value: pixelRatio },
      uTime: { value: 0 },
      uColor: { value: pal.ink.clone() },
      uAccent: { value: pal.accent.clone() },
      uBg: pu.uBg
    };
    pu.uBg.value.copy(pal.bg);
    pu.uNebulaA.value.copy(pal.nebulaA);
    pu.uNebulaB.value.copy(pal.nebulaB);

    const refs = new Float32Array(N * 2);
    for (let i = 0; i < N; i += 1) {
      refs[i * 2] = ((i % SIM_SIZE) + 0.5) / SIM_SIZE;
      refs[i * 2 + 1] = (Math.floor(i / SIM_SIZE) + 0.5) / SIM_SIZE;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    geometry.setAttribute("aRef", new THREE.BufferAttribute(refs, 2));

    const ru = {
      ...shared,
      tPosition: { value: null },
      tVelocity: { value: null },
      tRand: { value: texRand },
      uSize: { value: mobileDevice ? 2.3 : 2.1 },
      uFocus: { value: 10 },
      uAperture: { value: 0.32 },
      uOpacity: { value: 1 },
      uIntensity: { value: pal.intensity },
      uTintAmt: { value: 0 },
      uTint: { value: pal.accent.clone() },
      uHot: { value: pal.hot.clone() },
      uCool: { value: pal.cool.clone() }
    };
    const material = new THREE.ShaderMaterial({ vertexShader: renderVertex, fragmentShader: renderFragment, uniforms: ru, ...ADDITIVE });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;

    const stars = createStars(mobileDevice ? 1100 : 2600, shared);
    stars.uniforms.uIntensity.value = pal.stars;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);
    const spin = new THREE.Group();
    spin.add(points);
    const rig = new THREE.Group();
    rig.add(spin);
    scene.add(stars.group, rig);

    // ---- Shape targets -----------------------------------------------------
    let mix = 1;
    let flowBoost = 0;
    let currentKey = "";
    let currentShape = "cloud";
    let request = 0;
    let lastMorphSound = 0;
    const view = { halfW: 1, halfH: 1, mobile: false, scale: 1 };
    const textWidth = () => (view.halfW * 2 * (view.mobile ? 0.9 : 0.8)) / view.scale;

    function setTarget(xyz) {
      // Bake what each particle is currently heading to, then point it at the new shape.
      for (let i = 0; i < N; i += 1) {
        const switched = mix >= rand[i * 4] * 0.6;
        const src = switched ? targetB : targetA;
        targetA[i * 4] = src[i * 4];
        targetA[i * 4 + 1] = src[i * 4 + 1];
        targetA[i * 4 + 2] = src[i * 4 + 2];
      }
      for (let i = 0; i < N; i += 1) {
        targetB[i * 4] = xyz[i * 3];
        targetB[i * 4 + 1] = xyz[i * 3 + 1];
        targetB[i * 4 + 2] = xyz[i * 3 + 2];
      }
      texA.needsUpdate = true;
      texB.needsUpdate = true;
      mix = 0;
      flowBoost = reduce ? 0 : 1.6;
      const now = performance.now();
      if (now - lastMorphSound > 350) {
        lastMorphSound = now;
        sound.morph();
      }
    }

    async function applyTarget(force = false) {
      const target = activeTarget(sceneStore.get());
      const key = target.shape === "text" ? `text|${textWidth().toFixed(2)}` : target.shape;
      if (!force && key === currentKey) return;
      currentKey = key;
      const id = ++request;
      const data = target.shape === "text" ? await textShape(N, textWidth()) : generateShape(target.shape, N);
      if (id !== request) return;
      currentShape = target.shape;
      setTarget(data);
    }

    // ---- Layout ------------------------------------------------------------
    let resizeTimer = 0;
    const bufferSize = new THREE.Vector2();
    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(w, h, false);
      renderer.getDrawingBufferSize(bufferSize);
      post.setSize(bufferSize.x, bufferSize.y);
      shared.uPixelRatio.value = pixelRatio;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      view.halfH = Math.tan(THREE.MathUtils.degToRad(17.5)) * 10;
      view.halfW = view.halfH * camera.aspect;
      view.mobile = w < 768;
      view.scale = Math.min(1, view.halfW / 3.4);
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => applyTarget(), 250);
    }
    resize();
    window.addEventListener("resize", resize);

    // ---- Input -------------------------------------------------------------
    const ndc = new THREE.Vector2();
    const ndcSmooth = new THREE.Vector2();
    let pointerActive = false;
    let holding = false;
    let holdStart = 0;
    let hold = 0;
    const toLocal = (x, y) => spin.worldToLocal(new THREE.Vector3(x * view.halfW, y * view.halfH, 0));

    function setNdc(event) {
      ndc.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
    }
    function shock(x, y, strength) {
      scene.updateMatrixWorld();
      vu.uShockOrigin.value.copy(toLocal(x, y));
      vu.uShockT.value = vu.uTime.value;
      vu.uShockStrength.value = strength;
      pu.uShockUv.value.set((x + 1) / 2, (y + 1) / 2);
      sound.shock(strength);
    }
    const ignore = (event) => event.target instanceof Element && event.target.closest("input, textarea, [data-no-field]");

    function onMove(event) {
      setNdc(event);
      pointerActive = true;
    }
    function onDown(event) {
      if (event.button !== 0 || ignore(event)) return;
      setNdc(event);
      pointerActive = true;
      holding = true;
      holdStart = performance.now();
    }
    function onUp(event) {
      if (!holding) return;
      holding = false;
      setNdc(event);
      const held = (performance.now() - holdStart) / 1000;
      if (!reduce) shock(ndc.x, ndc.y, 0.55 + Math.min(held, 2) * 0.9);
    }
    function onCancel() {
      holding = false;
    }
    function onLeave() {
      pointerActive = false;
      holding = false;
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    // ---- One-off effects -----------------------------------------------------
    const clock = new THREE.Clock();
    let warpAt = -10;
    let warpPower = 0;
    let flashAt = -10;
    function warp(power = 1) {
      if (reduce) return;
      warpAt = clock.elapsedTime;
      warpPower = power;
      sound.warp?.(power);
    }
    function bang() {
      if (reduce) return;
      flashAt = clock.elapsedTime;
      shock(0, 0, 2.8);
      warp(0.75);
    }

    const unsubscribe = sceneStore.subscribe(() => applyTarget());
    const unsubscribeFx = sceneStore.onFx((kind, detail) => {
      if (kind === "shock") shock(detail.x ?? 0, detail.y ?? 0, detail.strength ?? 1.4);
      if (kind === "warp") warp(detail.power ?? 1);
      if (kind === "bang") bang();
    });
    applyTarget(true);

    // ---- Loop --------------------------------------------------------------
    const mouseLocal = new THREE.Vector3(999, 999, 0);
    const prevLocal = new THREE.Vector3(999, 999, 0);
    const mouseVel = new THREE.Vector3();
    const far = new THREE.Vector3(999, 999, 0);
    const zero2 = new THREE.Vector2();
    const camLocal = new THREE.Vector3();
    const originLocal = new THREE.Vector3();
    const tintTarget = new THREE.Vector3();
    const nebulaTarget = new THREE.Vector3();
    let lastScroll = window.scrollY;
    let turb = 0;
    let scatter = 0;
    let travel = 0;
    let raf = 0;
    let warm = false;
    let slowFrames = 0;
    let running = true;
    const drawLight = () => renderer.render(scene, camera);

    function frame() {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 1 / 30);
      const time = clock.elapsedTime;
      const s = sceneStore.get();
      const target = activeTarget(s);
      const isText = currentShape === "text";
      const pal = PALETTES[s.theme === "light" ? "light" : "dark"];

      // Adaptive quality: drop resolution once if the GPU can't keep up.
      if (rawDt > 1 / 38 && rawDt < 0.5) slowFrames += 1;
      else slowFrames = Math.max(0, slowFrames - 0.5);
      if (slowFrames > 90 && pixelRatio > 1) {
        pixelRatio = 1;
        slowFrames = 0;
        resize();
      }

      // Effect envelopes
      const warpEnv = envelope(time - warpAt, 0.22, 2.6) * warpPower;
      const flash = Math.max(0, 1 - (time - flashAt) * 2.2) ** 2;

      // Layout rig
      const alignX = view.mobile ? 0 : target.align === "right" ? view.halfW * 0.42 : target.align === "left" ? -view.halfW * 0.42 : 0;
      const alignY = target.shape === "text" ? (view.mobile ? 0.5 : 0.25) : 0;
      const k = Math.min(1, dt * 2.4);
      rig.position.x += (alignX - rig.position.x) * k;
      rig.position.y += (alignY - rig.position.y) * k;
      const scale = view.scale * (target.align !== "center" && !view.mobile ? 0.85 : 1);
      rig.scale.setScalar(rig.scale.x + (scale - rig.scale.x) * k);
      ndcSmooth.lerp(pointerActive ? ndc : zero2, ease(pointerActive ? 3 : 0.6, dt));
      const tilt = isText ? 0.06 : 0.2;
      rig.rotation.x += (-ndc.y * tilt - rig.rotation.x) * 0.04;
      rig.rotation.y += (ndc.x * tilt * 1.5 - rig.rotation.y) * 0.04;
      const spinSpeed = currentShape === "core" ? 0.55 : 0.14;
      if (SPINS.has(currentShape)) spin.rotation.y += dt * (reduce ? 0.03 : spinSpeed);
      else spin.rotation.y += (Math.round(spin.rotation.y / TAU) * TAU - spin.rotation.y) * Math.min(1, dt * 2.5);
      stars.group.position.set(-ndcSmooth.x * 0.9, -ndcSmooth.y * 0.6, 0);
      stars.group.rotation.z += dt * 0.004;
      scene.updateMatrixWorld();

      // Pointer in simulation space
      if (pointerActive) {
        mouseLocal.copy(toLocal(ndc.x, ndc.y));
        if (warm) {
          mouseVel.subVectors(mouseLocal, prevLocal).divideScalar(Math.max(dt, 0.001)).clampLength(0, 18);
        }
        prevLocal.copy(mouseLocal);
        warm = true;
      } else {
        mouseVel.multiplyScalar(0.8);
        warm = false;
      }
      vu.uMouse.value.copy(pointerActive ? mouseLocal : far);
      vu.uMouseVel.value.lerp(mouseVel, 0.35);
      vu.uRadius.value = 1.05 / rig.scale.x;
      vu.uRepel.value += ((pointerActive && !reduce ? 34 : 0) - vu.uRepel.value) * 0.1;
      const holdTarget = holding && !reduce && performance.now() - holdStart > 140 ? 1 : 0;
      hold += (holdTarget - hold) * Math.min(1, dt * 4);
      vu.uHold.value = hold;

      // Camera direction in the field's local space (for the warp).
      camLocal.copy(camera.position);
      spin.worldToLocal(camLocal);
      originLocal.set(0, 0, 0);
      spin.worldToLocal(originLocal);
      vu.uCamDir.value.subVectors(camLocal, originLocal).normalize();
      vu.uWarp.value = reduce ? 0 : warpEnv;

      // Morph + flow + scroll
      if (mix < 1) mix = Math.min(1, mix + dt / 1.15);
      flowBoost *= Math.pow(0.08, dt);
      const sy = window.scrollY;
      const velocity = Math.abs(sy - lastScroll) / Math.max(dt, 0.001);
      lastScroll = sy;
      turb += (Math.min(velocity * 0.0009, 2.2) - turb) * 0.08;
      const scatterTarget = isText && target.shape === "text" && !reduce ? Math.min(1, sy / (window.innerHeight * 0.85)) : 0;
      scatter += (scatterTarget - scatter) * ease(5, dt);
      vu.uScatter.value = scatter;
      vu.uMix.value = mix;
      vu.uFlow.value = reduce ? 0 : 0.08 + flowBoost + turb;
      vu.uTime.value = time;
      vu.uDelta.value = dt;
      posVar.material.uniforms.uDelta.value = dt;

      gpu.compute();
      ru.tPosition.value = gpu.getCurrentRenderTarget(posVar).texture;
      ru.tVelocity.value = gpu.getCurrentRenderTarget(velVar).texture;

      // Theme + tint
      const tk = Math.min(1, dt * 3);
      shared.uColor.value.lerp(pal.ink, tk);
      shared.uAccent.value.lerp(pal.accent, tk);
      shared.uTime.value = time;
      pu.uBg.value.lerp(pal.bg, tk);
      ru.uHot.value.lerp(pal.hot, tk);
      ru.uCool.value.lerp(pal.cool, tk);
      ru.uIntensity.value += (pal.intensity * (1 - warpEnv * 0.45) - ru.uIntensity.value) * Math.min(1, dt * 8);
      stars.uniforms.uIntensity.value += (pal.stars - stars.uniforms.uIntensity.value) * tk;
      const tint = target.tint || null;
      if (tint) tintTarget.copy(hexCached(tint));
      ru.uTint.value.lerp(tint ? tintTarget : pal.accent, tk);
      ru.uTintAmt.value += ((tint ? 1 : 0) - ru.uTintAmt.value) * tk;
      nebulaTarget.copy(pal.nebulaA);
      if (tint && s.theme !== "light") nebulaTarget.copy(tintTarget).multiplyScalar(0.11);
      pu.uNebulaA.value.lerp(nebulaTarget, Math.min(1, dt * 1.5));
      pu.uNebulaB.value.lerp(pal.nebulaB, tk);

      // Visibility + depth of field
      // Keep content readable: dim on phones, and fade the name as it scatters past the hero.
      const opacity = (view.mobile && target.shape !== "text" ? 0.3 : 1) * (1 - scatter * (view.mobile ? 0.75 : 0.5));
      ru.uOpacity.value += (opacity - ru.uOpacity.value) * k;
      ru.uFocus.value = camera.position.z - rig.position.z;
      ru.uAperture.value = 0.28 + scatter * 0.35 + warpEnv * 0.5;

      // Stars: drift, and streak into hyperspace with scroll speed or a warp.
      const starSpeed = reduce ? 0.15 : 0.5 + turb * 7 + warpEnv * 70 + hold * 3;
      travel += dt * starSpeed;
      stars.uniforms.uTravel.value = travel;
      stars.uniforms.uStreak.value = Math.min(starSpeed * 0.06, 9);

      // Post
      pu.uTime.value = time;
      pu.uShockAge.value = vu.uTime.value - vu.uShockT.value;
      pu.uShockStrength.value = Math.min(vu.uShockStrength.value, 2) * (reduce ? 0 : 1);
      pu.uMouse.value.set((ndcSmooth.x + 1) / 2, (ndcSmooth.y + 1) / 2);
      pu.uBloom.value += (pal.bloom * (1 + warpEnv * 0.35 + flash * 2) - pu.uBloom.value) * Math.min(1, dt * 6);
      pu.uAberration.value = reduce ? 0 : 0.0012 + Math.min(turb, 2) * 0.0035 + hold * 0.006 + warpEnv * 0.01;
      pu.uWarp.value = reduce ? 0 : warpEnv;
      pu.uFlash.value = flash * 0.85;
      const decay = Math.min(0.95, pal.trail + warpEnv * 0.35 + hold * 0.2 + Math.min(turb, 1) * 0.12);
      post.render(drawLight, reduce ? 0 : Math.pow(decay, dt * 60));
    }

    const onVisibility = () => {
      running = !document.hidden;
      if (running) clock.getDelta();
    };
    document.addEventListener("visibilitychange", onVisibility);
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      unsubscribe();
      unsubscribeFx();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      gpu.dispose();
      post.dispose();
      stars.dispose();
      [texA, texB, texRand].forEach((t) => t.dispose());
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}
