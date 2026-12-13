/**
 * Deterministic anatomical procedural 3D human head & bust point-cloud generator.
 * Pure TypeScript math (zero DOM/WebGL imports) for instant node:test verification.
 */

export interface ParticleCloudData {
  positions: Float32Array;
  normals: Float32Array;
  brightness: Float32Array;
  sizes: Float32Array;
  randoms: Float32Array;
  regions: Float32Array; // 0 = face/head core, 1 = halo/dissolve, 2 = neck/shoulder
  count: number;
}

export interface AmbientStreamData {
  positions: Float32Array;
  sizes: Float32Array;
  randoms: Float32Array;
  brightness: Float32Array;
  count: number;
}

/** Deterministic PRNG (Mulberry32) */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian2D(
  x: number,
  y: number,
  cx: number,
  cy: number,
  sx: number,
  sy: number,
): number {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-0.5 * (dx * dx + dy * dy));
}

function gaussian1D(x: number, c: number, s: number): number {
  const d = (x - c) / s;
  return Math.exp(-0.5 * d * d);
}

/**
 * Computes radial surface position of an anatomically proportioned classical human head
 * parameterized by azimuth theta (-PI..PI, 0 = front face +Z) and elevation phi (-PI/2..PI/2).
 */
export function evaluateHeadSurface(
  theta: number,
  phi: number,
): { x: number; y: number; z: number; featureWeight: number } {
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const sinTheta = Math.sin(theta);
  const cosTheta = Math.cos(theta);

  // Base cranial ovoid proportions (height > depth > width)
  let rx = 0.86;
  let ry = 1.24;
  let rz = 1.02;

  // Slightly fuller upper cranium / parietal dome, narrower lower jaw
  const upperFactor = smoothstep(-0.1, 0.72, sinPhi);
  const lowerFactor = smoothstep(0.15, -0.78, sinPhi);
  rx *= 1.0 + 0.1 * upperFactor - 0.34 * lowerFactor;
  rz *= 1.0 + 0.08 * upperFactor - 0.18 * lowerFactor;

  // Elongate back of cranium (occipital lobe) slightly
  const backMask = smoothstep(0.1, -0.8, cosTheta);
  rz += 0.14 * backMask * gaussian1D(sinPhi, 0.25, 0.48);
  // Subtle occipital tuck under skull base
  rz -= 0.18 * backMask * smoothstep(-0.12, -0.68, sinPhi);

  // Subtle temple flattening on sides above cheekbones
  const sideMask = Math.pow(Math.abs(sinTheta), 2.2);
  rx -= 0.065 * sideMask * gaussian1D(sinPhi, 0.22, 0.22);

  // Slight front facial plane flattening so sculpted features read crisply
  const frontMask = smoothstep(0.15, 0.82, cosTheta);
  const absTheta = Math.abs(theta);

  let dispZ = 0;
  let dispX = 0;
  let dispY = 0;
  let featureWeight = 0;

  if (frontMask > 0.001) {
    // Flatten face slightly
    dispZ -= 0.065 * frontMask * gaussian1D(sinPhi, -0.1, 0.42);

    // Forehead fullness & gentle slope
    const forehead = gaussian2D(theta, sinPhi, 0, 0.42, 0.62, 0.26);
    dispZ += 0.065 * forehead;

    // Supraorbital brow ridge (distinct classical horizontal arch)
    const browArchY = 0.155 + 0.025 * Math.cos(clamp(absTheta / 0.55, 0, 1) * Math.PI);
    const brow =
      gaussian1D(sinPhi, browArchY, 0.055) * smoothstep(0.75, 0.08, absTheta);
    dispZ += 0.095 * brow;
    featureWeight += 0.35 * brow;

    // Glabella (center between brows)
    const glabella = gaussian2D(theta, sinPhi, 0, 0.14, 0.1, 0.055);
    dispZ += 0.03 * glabella;

    // Deep recessed eye sockets (left & right symmetrical)
    const eyeSocket = gaussian2D(absTheta, sinPhi, 0.295, 0.04, 0.155, 0.078);
    dispZ -= 0.145 * eyeSocket;
    featureWeight -= 0.45 * eyeSocket;

    // Subtle eyeball mound & eyelids inside socket
    const eyeball = gaussian2D(absTheta, sinPhi, 0.29, 0.032, 0.085, 0.042);
    dispZ += 0.058 * eyeball;
    const upperLid = gaussian2D(absTheta, sinPhi, 0.29, 0.056, 0.095, 0.018);
    dispZ += 0.026 * upperLid;
    featureWeight += 0.22 * upperLid;

    // Classical straight nose bridge (projecting cleanly on midline)
    const noseLength =
      smoothstep(0.16, 0.06, sinPhi) * smoothstep(-0.27, -0.17, sinPhi);
    const noseT = clamp((0.12 - sinPhi) / 0.33, 0, 1);
    const noseWidth = 0.055 + 0.032 * noseT;
    const noseProfile = gaussian1D(theta, 0, noseWidth);
    const noseProj = (0.11 + 0.235 * Math.pow(noseT, 0.85)) * noseLength * noseProfile;
    dispZ += noseProj;
    featureWeight += 0.85 * clamp(noseProj * 3.0, 0, 1);

    // Rounded nasal tip
    const noseTip = gaussian2D(theta, sinPhi, 0, -0.185, 0.072, 0.045);
    dispZ += 0.11 * noseTip;
    dispY -= 0.02 * noseTip;
    featureWeight += 0.6 * noseTip;

    // Nasal wings / nostrils (alae)
    const nostrilWing = gaussian2D(absTheta, sinPhi, 0.105, -0.205, 0.05, 0.032);
    dispZ += 0.062 * nostrilWing;
    const underNose = gaussian2D(theta, sinPhi, 0, -0.245, 0.11, 0.026);
    dispZ -= 0.065 * underNose;
    featureWeight -= 0.3 * underNose;

    // Sculpted cheekbones (zygomatic arches)
    const cheek = gaussian2D(absTheta, sinPhi, 0.48, -0.09, 0.22, 0.115);
    dispZ += 0.09 * cheek;
    dispX += Math.sign(theta) * 0.065 * cheek;
    featureWeight += 0.45 * cheek;

    // Subtle hollow below cheekbones
    const cheekHollow = gaussian2D(absTheta, sinPhi, 0.56, -0.32, 0.19, 0.14);
    dispZ -= 0.045 * cheekHollow;
    dispX -= Math.sign(theta) * 0.038 * cheekHollow;

    // Philtrum & muzzle curve (maxilla / mouth barrel)
    const mouthBarrel = gaussian2D(theta, sinPhi, 0, -0.39, 0.3, 0.14);
    dispZ += 0.078 * mouthBarrel;
    const philtrum = gaussian2D(theta, sinPhi, 0, -0.295, 0.032, 0.04);
    dispZ -= 0.018 * philtrum;

    // Upper lip (cupid's bow)
    const lipWidth = 0.21;
    const bowY = -0.352 + 0.012 * Math.cos(clamp(absTheta / 0.08, 0, 1) * Math.PI);
    const upperLip =
      gaussian1D(sinPhi, bowY, 0.022) *
      smoothstep(lipWidth + 0.04, 0.03, absTheta);
    dispZ += 0.068 * upperLip;
    featureWeight += 0.42 * upperLip;

    // Lip parting line (recessed shadow)
    const lipPart =
      gaussian1D(sinPhi, -0.385, 0.012) *
      smoothstep(lipWidth + 0.02, 0.02, absTheta);
    dispZ -= 0.042 * lipPart;
    featureWeight -= 0.35 * lipPart;

    // Lower lip (fuller center)
    const lowerLip =
      gaussian1D(sinPhi, -0.42, 0.026) *
      smoothstep(lipWidth * 0.88 + 0.03, 0.02, absTheta);
    dispZ += 0.066 * lowerLip;
    featureWeight += 0.4 * lowerLip;

    // Labiomental sulcus (dip between lower lip and chin)
    const chinDip = gaussian2D(theta, sinPhi, 0, -0.485, 0.17, 0.038);
    dispZ -= 0.052 * chinDip;
    featureWeight -= 0.25 * chinDip;

    // Strong sculpted chin
    const chin = gaussian2D(theta, sinPhi, 0, -0.59, 0.22, 0.095);
    dispZ += 0.115 * chin;
    dispY -= 0.065 * chin;
    featureWeight += 0.55 * chin;

    // Jawline ridge sweeping back from chin to gonial angle
    const jawY = -0.58 + 0.16 * smoothstep(0.15, 0.95, absTheta);
    const jawMask =
      gaussian1D(sinPhi, jawY, 0.075) *
      smoothstep(0.12, 0.45, absTheta) *
      smoothstep(1.25, 0.85, absTheta);
    dispX += Math.sign(theta) * 0.055 * jawMask;
    dispZ += 0.035 * jawMask;
    featureWeight += 0.22 * jawMask;
  }

  // Subtle sculpted ears on lateral midline
  const ear = gaussian2D(absTheta, sinPhi, 1.56, -0.05, 0.14, 0.165);
  dispX += Math.sign(theta || 1) * 0.085 * ear;
  dispZ -= 0.025 * ear;

  const x = rx * cosPhi * sinTheta + dispX;
  const y = ry * sinPhi + dispY + 0.32;
  const z = rz * cosPhi * cosTheta + dispZ;

  return { x, y, z, featureWeight };
}

/**
 * Generates the complete 3D point cloud for Noema's sculpted particle head & bust.
 */
export function generateHeadPointCloud(
  coreCount = 21000,
  haloCount = 4200,
  neckCount = 5200,
  seed = 1337,
): ParticleCloudData {
  const rand = createSeededRandom(seed);
  const count = coreCount + haloCount + neckCount;

  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const brightness = new Float32Array(count);
  const sizes = new Float32Array(count);
  const randoms = new Float32Array(count * 3);
  const regions = new Float32Array(count);

  // Key light from upper-front-left (matching Video 1/2/3 where forehead, bridge, crown & cheek gleam)
  const lx = -0.45;
  const ly = 0.62;
  const lz = 0.64;
  // Secondary rim light from upper-right crown
  const rxL = 0.68;
  const ryL = 0.66;
  const rzL = 0.31;

  const eps = 0.02;
  let idx = 0;

  // 1. Core sculpted head surface (slightly biased toward the front face for crisp features)
  for (let i = 0; i < coreCount; i++) {
    // Reject bottom hole where neck attaches smoothly
    let theta = 0;
    let phi = 0;
    const biasFront = rand() < 0.62;
    if (biasFront) {
      // Concentrated around front hemisphere for razor-sharp eyes, nose, lips
      theta = (rand() - 0.5) * Math.PI * 1.15;
    } else {
      theta = (rand() - 0.5) * Math.PI * 2.0;
    }

    // Cosine-weighted elevation with cutoff at neck base
    const u = rand() * 1.72 - 0.72; // sinPhi in [-0.72, 1.0]
    phi = Math.asin(clamp(u, -0.999, 0.999));

    const p = evaluateHeadSurface(theta, phi);

    // Taper/open skull underside under chin & back of neck
    const underChinFade = smoothstep(-0.74, -0.52, Math.sin(phi));
    const jitterScale =
      0.014 +
      0.036 * smoothstep(0.35, -0.85, Math.cos(theta)) + // back of head dissolves softly into mist
      0.02 * (1 - underChinFade);

    const jx = (rand() - 0.5) * 2 * jitterScale;
    const jy = (rand() - 0.5) * 2 * jitterScale;
    const jz = (rand() - 0.5) * 2 * jitterScale;

    // Finite-difference surface normal for directional shading
    const pt = evaluateHeadSurface(theta + eps, phi);
    const pp = evaluateHeadSurface(theta, Math.min(phi + eps, Math.PI * 0.495));
    const tx = pt.x - p.x;
    const ty = pt.y - p.y;
    const tz = pt.z - p.z;
    const bx = pp.x - p.x;
    const by = pp.y - p.y;
    const bz = pp.z - p.z;

    // Cross product (tangent x bitangent) pointing outward
    let nx = ty * bz - tz * by;
    let ny = tz * bx - tx * bz;
    let nz = tx * by - ty * bx;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    // Ensure outward orientation
    if (nx * p.x + ny * (p.y - 0.32) + nz * p.z < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const keyDot = Math.max(0, nx * lx + ny * ly + nz * lz);
    const rimDot = Math.max(0, nx * rxL + ny * ryL + nz * rzL);
    const crownBoost = smoothstep(0.95, 1.52, p.y) * 0.22;
    const backFade = smoothstep(-0.85, 0.25, Math.cos(theta));

    // Carve deep dark recesses in eye sockets, under-nose & lip parting for sculptural chiaroscuro
    const recessMask = clamp(1.0 + Math.min(0, p.featureWeight) * 1.85, 0.08, 1.0);
    const highlightBoost = Math.max(0, p.featureWeight) * 0.58;

    // Fine granular sparkle matching sandy luminous dust in Noema video
    const sparkle = Math.pow(rand(), 3.2) * 0.65;
    const rawLum =
      (0.05 +
        Math.pow(keyDot, 1.45) * 0.88 +
        Math.pow(rimDot, 2.8) * 0.45 +
        highlightBoost +
        crownBoost +
        sparkle) *
      recessMask;

    const lum = clamp(rawLum, 0.02, 1.45) * (0.28 + 0.72 * backFade);

    positions[idx * 3] = p.x + jx;
    positions[idx * 3 + 1] = p.y + jy;
    positions[idx * 3 + 2] = p.z + jz;

    normals[idx * 3] = nx;
    normals[idx * 3 + 1] = ny;
    normals[idx * 3 + 2] = nz;

    brightness[idx] = lum;
    sizes[idx] = 0.55 + Math.pow(rand(), 1.6) * 1.15 + (lum > 0.85 ? 0.35 : 0);
    randoms[idx * 3] = rand();
    randoms[idx * 3 + 1] = rand();
    randoms[idx * 3 + 2] = rand();
    regions[idx] = 0;
    idx++;
  }

  // 2. Soft outer halo / volumetric mist dissolving off crown, temples & rear cranium
  for (let i = 0; i < haloCount; i++) {
    const theta = (rand() - 0.5) * Math.PI * 2.0;
    const u = rand() * 1.65 - 0.65;
    const phi = Math.asin(clamp(u, -0.999, 0.999));
    const p = evaluateHeadSurface(theta, phi);

    const len = Math.hypot(p.x, p.y - 0.32, p.z) || 1;
    const nx = p.x / len;
    const ny = (p.y - 0.32) / len;
    const nz = p.z / len;

    // Greater dispersion on back & crown like the airy particle bloom in the videos
    const backDisp = smoothstep(0.45, -0.8, Math.cos(theta));
    const offset = Math.pow(rand(), 1.65) * (0.14 + 0.34 * backDisp);

    positions[idx * 3] = p.x + nx * offset + (rand() - 0.5) * 0.08;
    positions[idx * 3 + 1] = p.y + ny * offset + (rand() - 0.5) * 0.09;
    positions[idx * 3 + 2] = p.z + nz * offset + (rand() - 0.5) * 0.08;

    normals[idx * 3] = nx;
    normals[idx * 3 + 1] = ny;
    normals[idx * 3 + 2] = nz;

    const fade = 1 - clamp(offset / 0.46, 0, 1);
    brightness[idx] = (0.12 + 0.42 * fade) * (0.5 + 0.5 * rand());
    sizes[idx] = 0.55 + rand() * 1.7;
    randoms[idx * 3] = rand();
    randoms[idx * 3 + 1] = rand();
    randoms[idx * 3 + 2] = rand();
    regions[idx] = 1;
    idx++;
  }

  // 3. Sculpted neck, sternocleidomastoid ridges & fading upper shoulder silhouette
  for (let i = 0; i < neckCount; i++) {
    const t = rand(); // 0 = under jaw, 1 = fading lower bust/shoulder
    const theta = (rand() - 0.5) * Math.PI * 2.0;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    // Graceful neck flare into collarbone & trapezius
    const shoulderFlare = Math.pow(smoothstep(0.45, 1.0, t), 1.6);
    let rx = 0.41 + 0.05 * t + shoulderFlare * 0.92;
    let rz = 0.42 + 0.04 * t + shoulderFlare * 0.34;

    // Sternocleidomastoid tendons running from behind ear to sternum
    const scmAngle = 1.05 * (1 - t) + 0.16 * t;
    const scm = gaussian1D(Math.abs(theta), scmAngle, 0.22) * (1 - shoulderFlare * 0.7);
    rx += 0.032 * scm;
    rz += 0.028 * scm;

    // Gentle forward slant of cervical spine + backward offset behind chin
    const y = -0.32 - t * 1.52;
    const zOffset = -0.18 - t * 0.22;

    const scatter = 0.025 + Math.pow(t, 1.45) * 0.16;
    const x = rx * sinT + (rand() - 0.5) * scatter;
    const z = rz * cosT + zOffset + (rand() - 0.5) * scatter;

    const nLen = Math.hypot(sinT, 0.15 * shoulderFlare, cosT) || 1;
    const nx = sinT / nLen;
    const ny = (0.15 * shoulderFlare) / nLen;
    const nz = cosT / nLen;

    const keyDot = Math.max(0, nx * lx + ny * ly + nz * lz);
    const rimDot = Math.max(0, nx * rxL + ny * ryL + nz * rzL);
    const bottomFade = smoothstep(1.0, 0.28, t);
    const rightCollarRim = smoothstep(-0.2, 0.85, sinT) * (0.35 + 0.65 * (1 - t));

    positions[idx * 3] = x;
    positions[idx * 3 + 1] = y + (rand() - 0.5) * scatter * 0.7;
    positions[idx * 3 + 2] = z;

    normals[idx * 3] = nx;
    normals[idx * 3 + 1] = ny;
    normals[idx * 3 + 2] = nz;

    brightness[idx] =
      clamp(
        0.12 + keyDot * 0.55 + Math.pow(rimDot, 1.8) * 0.55 + rightCollarRim * 0.28 + scm * 0.22,
        0.05,
        1.15,
      ) * bottomFade;
    sizes[idx] = (0.55 + rand() * 1.35) * (0.45 + 0.55 * bottomFade);
    randoms[idx * 3] = rand();
    randoms[idx * 3 + 1] = rand();
    randoms[idx * 3 + 2] = rand();
    regions[idx] = 2;
    idx++;
  }

  return { positions, normals, brightness, sizes, randoms, regions, count };
}

/**
 * Generates drifting cosmic dust & diagonal volumetric stream particles seen in Video 1-3.
 */
export function generateAmbientStreams(count = 2400, seed = 4242): AmbientStreamData {
  const rand = createSeededRandom(seed);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const randoms = new Float32Array(count * 3);
  const brightness = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const isRibbon = rand() < 0.58;
    let x = 0;
    let y = 0;
    let z = 0;

    if (isRibbon) {
      // Flowing diagonal atmospheric bands running top-left to bottom-right
      const band = Math.floor(rand() * 3) - 1;
      const along = (rand() - 0.5) * 14.0;
      const across = (rand() - 0.5) * 2.2;
      const angle = -0.58; // diagonal slope matching Video 2/3 light beams
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const bx = along;
      const by = band * 1.85 + across + Math.sin(along * 0.55 + band) * 0.45;
      x = bx * cosA - by * sinA;
      y = bx * sinA + by * cosA;
      z = -1.2 - rand() * 5.2;
      brightness[i] = 0.14 + Math.pow(rand(), 1.8) * 0.48;
      sizes[i] = 0.7 + rand() * 2.1;
    } else {
      // Sparse wide stardust across entire viewport
      x = (rand() - 0.5) * 15.0;
      y = (rand() - 0.5) * 9.5;
      z = (rand() - 0.5) * 7.0 - 1.0;
      brightness[i] = 0.18 + Math.pow(rand(), 2.5) * 0.75;
      sizes[i] = 0.5 + rand() * 1.8;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    randoms[i * 3] = rand();
    randoms[i * 3 + 1] = rand();
    randoms[i * 3 + 2] = rand();
  }

  return { positions, sizes, randoms, brightness, count };
}
