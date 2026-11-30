import * as THREE from "three";

/*
 * Cinematic post-processing for the field.
 *
 * The particles and stars are drawn additively into a float "light" buffer as a
 * signed difference from the background colour (positive in the dark theme,
 * negative ink in the light theme). From there:
 *
 *   light ──► trails (feedback, abs-max) ──► bloom (dual-filter mip chain)
 *                                   └──────────────┴─► composite → screen
 *
 * The composite paints the nebula background, bends the image around
 * shockwaves, splits colour channels (chromatic aberration), zoom-blurs during
 * a warp, and soft-clips the light onto the background so dense areas glow
 * instead of clipping.
 */

const quadVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const trailFragment = /* glsl */ `
uniform sampler2D tNew;
uniform sampler2D tOld;
uniform float uDecay;
varying vec2 vUv;
void main() {
  vec3 n = texture2D(tNew, vUv).rgb;
  vec3 o = texture2D(tOld, vUv).rgb * uDecay;
  // Keep whichever is stronger per channel, so moving light leaves a fading streak.
  gl_FragColor = vec4(mix(o, n, step(abs(o), abs(n))), 1.0);
}
`;

const downFragment = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 h = uTexel * 0.5;
  vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
  s += texture2D(tSrc, vUv - h).rgb;
  s += texture2D(tSrc, vUv + h).rgb;
  s += texture2D(tSrc, vUv + vec2(h.x, -h.y)).rgb;
  s += texture2D(tSrc, vUv - vec2(h.x, -h.y)).rgb;
  gl_FragColor = vec4(s / 8.0, 1.0);
}
`;

const upFragment = /* glsl */ `
uniform sampler2D tSrc;
uniform sampler2D tAdd;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 h = uTexel * 0.5;
  vec3 s = texture2D(tSrc, vUv + vec2(-h.x * 2.0, 0.0)).rgb;
  s += texture2D(tSrc, vUv + vec2(-h.x, h.y)).rgb * 2.0;
  s += texture2D(tSrc, vUv + vec2(0.0, h.y * 2.0)).rgb;
  s += texture2D(tSrc, vUv + vec2(h.x, h.y)).rgb * 2.0;
  s += texture2D(tSrc, vUv + vec2(h.x * 2.0, 0.0)).rgb;
  s += texture2D(tSrc, vUv + vec2(h.x, -h.y)).rgb * 2.0;
  s += texture2D(tSrc, vUv + vec2(0.0, -h.y * 2.0)).rgb;
  s += texture2D(tSrc, vUv + vec2(-h.x, -h.y)).rgb * 2.0;
  gl_FragColor = vec4(s / 12.0 + texture2D(tAdd, vUv).rgb, 1.0);
}
`;

const compositeFragment = /* glsl */ `
uniform sampler2D tTrail;
uniform sampler2D tBloom;
uniform vec3 uBg;
uniform vec3 uNebulaA;
uniform vec3 uNebulaB;
uniform vec2 uMouse;
uniform vec2 uShockUv;
uniform float uShockAge;
uniform float uShockStrength;
uniform float uAspect;
uniform float uTime;
uniform float uBloom;
uniform float uAberration;
uniform float uWarp;
uniform float uFlash;
uniform float uNebula;
uniform float uLevels;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 light(vec2 p) {
  return texture2D(tTrail, p).rgb + texture2D(tBloom, p).rgb * (uBloom / uLevels);
}

// Soft-clip signed light onto the background: slope 1 near zero, never past 0 or 1.
vec3 settle(vec3 bg, vec3 g) {
  vec3 up = bg + (1.0 - bg) * (1.0 - exp(-max(g, 0.0) / max(1.0 - bg, 1e-3)));
  vec3 down = bg - bg * (1.0 - exp(min(g, 0.0) / max(bg, 1e-3)));
  return mix(down, up, step(0.0, g));
}

void main() {
  vec2 uv = vUv;
  vec2 c = (uv - 0.5) * vec2(uAspect, 1.0);

  // Shockwave lensing: a refracting ring that races out from the impact point.
  float ring = 0.0;
  vec2 sd = (uv - uShockUv) * vec2(uAspect, 1.0);
  float sl = length(sd) + 1e-5;
  if (uShockAge > 0.0 && uShockAge < 1.8) {
    float radius = uShockAge * 1.05;
    ring = exp(-pow((sl - radius) * 11.0, 2.0)) * (1.0 - uShockAge / 1.8) * uShockStrength;
    uv -= (sd / sl) / vec2(uAspect, 1.0) * ring * 0.03;
  }

  vec2 rad = uv - 0.5;
  float ab = uAberration + ring * 0.01;
  vec3 g;
  if (uWarp > 0.01) {
    // Hyperspace: radial zoom blur with chromatic split.
    g = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      vec2 o = rad * t * uWarp * 0.32;
      g.r += light(uv - o * 1.12 + rad * ab).r;
      g.g += light(uv - o).g;
      g.b += light(uv - o * 0.88 - rad * ab).b;
    }
    g /= 12.0;
    g *= 1.0 + uWarp * 0.15;
  } else {
    g = vec3(light(uv + rad * ab).r, light(uv).g, light(uv - rad * ab).b);
  }

  // Background: base colour plus slow-moving nebula and a faint lamp under the cursor.
  float vig = smoothstep(1.35, 0.15, length(c));
  vec2 q = c * 1.4 + vec2(uTime * 0.012, -uTime * 0.008);
  float n1 = fbm(q + fbm(q * 1.7 + uTime * 0.02));
  float n2 = fbm(c * 2.6 - vec2(uTime * 0.018, uTime * 0.006) + n1 * 1.5);
  vec3 bg = uBg;
  bg += uNebulaA * smoothstep(0.42, 0.95, n1) * vig * uNebula;
  bg += uNebulaB * smoothstep(0.48, 0.98, n2) * vig * uNebula;
  vec2 mc = (uv - uMouse) * vec2(uAspect, 1.0);
  bg += uNebulaA * exp(-dot(mc, mc) * 5.0) * 0.6 * uNebula;
  bg += uNebulaA * ring * 0.35;
  bg = clamp(bg, 0.0, 1.0);

  vec3 col = settle(bg, g * mix(0.75, 1.0, vig));
  col = mix(col, vec3(1.0, 0.96, 0.9), clamp(uFlash, 0.0, 1.0));
  col += (hash(gl_FragCoord.xy + fract(uTime * 7.0)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

const makeQuadMaterial = (fragmentShader, uniforms) =>
  new THREE.ShaderMaterial({ vertexShader: quadVertex, fragmentShader, uniforms, depthTest: false, depthWrite: false });

export function createPost(renderer, { mobile }) {
  const options = {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false
  };
  const rt = () => new THREE.WebGLRenderTarget(1, 1, options);
  const lightRT = rt();
  let trailRead = rt();
  let trailWrite = rt();
  const LEVELS = mobile ? 5 : 6;
  const down = Array.from({ length: LEVELS }, rt);
  const up = Array.from({ length: LEVELS }, rt);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);

  const trailMat = makeQuadMaterial(trailFragment, { tNew: { value: null }, tOld: { value: null }, uDecay: { value: 0.7 } });
  const downMat = makeQuadMaterial(downFragment, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const upMat = makeQuadMaterial(upFragment, { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const composite = makeQuadMaterial(compositeFragment, {
    tTrail: { value: null },
    tBloom: { value: null },
    uBg: { value: new THREE.Vector3() },
    uNebulaA: { value: new THREE.Vector3() },
    uNebulaB: { value: new THREE.Vector3() },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uShockUv: { value: new THREE.Vector2(0.5, 0.5) },
    uShockAge: { value: -1 },
    uShockStrength: { value: 0 },
    uAspect: { value: 1 },
    uTime: { value: 0 },
    uBloom: { value: 1 },
    uAberration: { value: 0.002 },
    uWarp: { value: 0 },
    uFlash: { value: 0 },
    uNebula: { value: 1 },
    uLevels: { value: LEVELS }
  });

  function pass(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  }

  function setSize(width, height) {
    // width/height are drawing-buffer pixels.
    lightRT.setSize(width, height);
    trailRead.setSize(width, height);
    trailWrite.setSize(width, height);
    let w = width;
    let h = height;
    for (let i = 0; i < LEVELS; i += 1) {
      w = Math.max(1, Math.round(w / 2));
      h = Math.max(1, Math.round(h / 2));
      down[i].setSize(w, h);
      up[i].setSize(w, h);
    }
    composite.uniforms.uAspect.value = width / height;
    // Fresh buffers start empty.
    [trailRead, trailWrite].forEach((t) => {
      renderer.setRenderTarget(t);
      renderer.clear();
    });
    renderer.setRenderTarget(null);
  }

  /** Renders `drawLight()` (which draws into the bound target) through the whole chain to the screen. */
  function render(drawLight, decay) {
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    const prevClear = renderer.getClearColor(new THREE.Color());
    const prevAlpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);

    renderer.setRenderTarget(lightRT);
    renderer.clear();
    drawLight();

    trailMat.uniforms.tNew.value = lightRT.texture;
    trailMat.uniforms.tOld.value = trailRead.texture;
    trailMat.uniforms.uDecay.value = decay;
    pass(trailMat, trailWrite);
    [trailRead, trailWrite] = [trailWrite, trailRead];

    let src = trailRead;
    for (let i = 0; i < LEVELS; i += 1) {
      downMat.uniforms.tSrc.value = src.texture;
      downMat.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
      pass(downMat, down[i]);
      src = down[i];
    }
    let upSrc = down[LEVELS - 1];
    for (let i = LEVELS - 2; i >= 0; i -= 1) {
      upMat.uniforms.tSrc.value = upSrc.texture;
      upMat.uniforms.tAdd.value = down[i].texture;
      upMat.uniforms.uTexel.value.set(1 / upSrc.width, 1 / upSrc.height);
      pass(upMat, up[i]);
      upSrc = up[i];
    }

    composite.uniforms.tTrail.value = trailRead.texture;
    composite.uniforms.tBloom.value = upSrc.texture;
    pass(composite, null);

    renderer.setClearColor(prevClear, prevAlpha);
    renderer.autoClear = prevAutoClear;
  }

  function dispose() {
    [lightRT, trailRead, trailWrite, ...down, ...up].forEach((t) => t.dispose());
    [trailMat, downMat, upMat, composite].forEach((m) => m.dispose());
    quad.geometry.dispose();
  }

  return { setSize, render, dispose, uniforms: composite.uniforms };
}
