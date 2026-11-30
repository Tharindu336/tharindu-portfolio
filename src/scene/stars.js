import * as THREE from "three";

/*
 * Deep-space dust that drifts toward the camera. At rest it's a slow parallax
 * starfield; when the site scrolls fast, or warps between routes, every star
 * grows a light streak behind it (hyperspace).
 */

const DEPTH = 40; // stars live between z = -32 and z = +8 (camera at z = 10)

const common = /* glsl */ `
attribute vec4 aStar; // xy position, z offset, brightness seed
uniform float uTravel;
uniform float uStreak;
uniform float uPixelRatio;
varying float vFade;
varying float vSeed;

vec3 starPos(float back) {
  float z = mod(aStar.z + uTravel, ${DEPTH.toFixed(1)}) - 32.0 - back;
  return vec3(aStar.xy, z);
}
float starFade(float z) {
  // Fade in from the far distance and out just before the camera.
  return smoothstep(-32.0, -20.0, z) * (1.0 - smoothstep(4.0, 8.5, z));
}
`;

const pointVertex = /* glsl */ `
${common}
uniform float uSize;
void main() {
  vec3 p = starPos(0.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(uSize * (0.4 + aStar.w * 1.4) * uPixelRatio * (12.0 / max(-mv.z, 0.5)), 28.0 * uPixelRatio);
  vFade = starFade(p.z);
  vSeed = aStar.w;
}
`;

const lineVertex = /* glsl */ `
${common}
attribute float aTail;
void main() {
  vec3 p = starPos(aTail * uStreak * (0.6 + aStar.w));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vFade = starFade(p.z) * (1.0 - aTail * 0.92) * smoothstep(0.15, 1.6, uStreak);
  vSeed = aStar.w;
}
`;

const fragment = (point) => /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uBg;
uniform float uIntensity;
uniform float uTime;
varying float vFade;
varying float vSeed;
void main() {
  float m = 1.0;
  ${point ? "float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; m = exp(-d * d * 18.0);" : ""}
  float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + vSeed * 3.0) + vSeed * 91.0);
  vec3 col = mix(uColor, uAccent, step(0.93, vSeed) * 0.85);
  gl_FragColor = vec4((col - uBg) * m * vFade * twinkle * uIntensity * (0.25 + vSeed * 0.75), 1.0);
}
`;

const additive = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor
};

export function createStars(count, uniformsShared) {
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    // Keep a hole down the middle so nothing flies straight through the camera.
    let x;
    let y;
    do {
      x = (Math.random() * 2 - 1) * 22;
      y = (Math.random() * 2 - 1) * 13;
    } while (Math.hypot(x, y * 1.4) < 1.6);
    data[i * 4] = x;
    data[i * 4 + 1] = y;
    data[i * 4 + 2] = Math.random() * DEPTH;
    data[i * 4 + 3] = Math.pow(Math.random(), 2.2);
  }

  const uniforms = {
    uTravel: { value: 0 },
    uStreak: { value: 0 },
    uSize: { value: 1.6 },
    uIntensity: { value: 1 },
    ...uniformsShared
  };

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  pointGeo.setAttribute("aStar", new THREE.BufferAttribute(data, 4));
  const points = new THREE.Points(
    pointGeo,
    new THREE.ShaderMaterial({ vertexShader: pointVertex, fragmentShader: fragment(true), uniforms, ...additive })
  );

  const lineData = new Float32Array(count * 8);
  const tails = new Float32Array(count * 2);
  for (let i = 0; i < count; i += 1) {
    for (let k = 0; k < 2; k += 1) {
      lineData.set(data.subarray(i * 4, i * 4 + 4), (i * 2 + k) * 4);
      tails[i * 2 + k] = k;
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
  lineGeo.setAttribute("aStar", new THREE.BufferAttribute(lineData, 4));
  lineGeo.setAttribute("aTail", new THREE.BufferAttribute(tails, 1));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.ShaderMaterial({ vertexShader: lineVertex, fragmentShader: fragment(false), uniforms, ...additive })
  );

  points.frustumCulled = false;
  lines.frustumCulled = false;
  const group = new THREE.Group();
  group.add(lines, points);

  return {
    group,
    uniforms,
    dispose() {
      pointGeo.dispose();
      lineGeo.dispose();
      points.material.dispose();
      lines.material.dispose();
    }
  };
}

export const ADDITIVE = additive;
