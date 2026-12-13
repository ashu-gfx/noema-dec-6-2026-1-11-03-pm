import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  generateAmbientStreams,
  generateHeadPointCloud,
} from '../utils/headSculpt';

interface ParticleHeadCanvasProps {
  className?: string;
}

const BG_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

/**
 * Deep midnight-velvet sapphire backdrop with restrained diagonal volumetric cobalt light beams
 * and delicate cosmic mist matching the Noema reference videos.
 */
const BG_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uScroll;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Rich dark midnight obsidian-blue base matching Video 1, 2, 3
    vec3 colVoid = vec3(0.004, 0.008, 0.026);
    vec3 colDeep = vec3(0.015, 0.044, 0.135);
    vec3 colCobalt = vec3(0.075, 0.195, 0.48);
    vec3 colBeam = vec3(0.18, 0.36, 0.72);

    float centerLift = exp(-dot(p - vec2(0.0, 0.08), p - vec2(0.0, 0.08)) * 3.0);
    vec3 col = mix(colVoid, colDeep, smoothstep(0.05, 1.0, uv.y) * 0.52 + centerLift * 0.62);

    // Diagonal volumetric light beams sweeping from upper-left toward lower-right
    float angle = 0.56;
    mat2 diagRot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 dp = diagRot * (p - uMouse * vec2(0.04, 0.03));

    float drift = uTime * 0.055;
    float wispA = fbm(vec2(dp.x * 1.1 - drift, dp.y * 2.5 + drift * 0.3));
    float wispB = fbm(vec2(dp.x * 1.9 + drift * 0.5, dp.y * 1.8 - drift * 0.2));

    float beam1 = exp(-pow((dp.y - 0.32 + (wispA - 0.5) * 0.2) * 3.8, 2.0));
    float beam2 = exp(-pow((dp.y - 0.02 + (wispB - 0.5) * 0.24) * 3.0, 2.0));
    float beam3 = exp(-pow((dp.y + 0.36 + (wispA - 0.5) * 0.22) * 4.2, 2.0));
    float beam4 = exp(-pow((dp.y + 0.66 + (wispB - 0.5) * 0.18) * 4.8, 2.0));

    float topLeftFalloff = smoothstep(1.25, -0.75, p.x * 0.5 - p.y * 0.65);
    float beams = (beam1 * 0.5 + beam2 * 0.72 + beam3 * 0.42 + beam4 * 0.26) * (0.35 + 0.65 * topLeftFalloff);

    col += colCobalt * beams * 0.48;
    col += colBeam * (beam1 * 0.18 + beam2 * 0.26) * wispA * 0.42;

    // Subtle swirling nebula wisps surrounding the head (matches Video 3)
    float neb = fbm(p * 1.85 + vec2(cos(uTime * 0.07) * 0.25, sin(uTime * 0.05) * 0.25) + wispA * 0.75);
    float ringMask = smoothstep(0.18, 0.62, length(p)) * smoothstep(1.35, 0.48, length(p));
    col += colCobalt * pow(neb, 2.4) * ringMask * 0.38;

    // Soft atmospheric rim glow directly behind the upper cranium
    float crownHalo = exp(-dot(p - vec2(-0.02, 0.12), p - vec2(-0.02, 0.12)) * 6.5);
    col += colBeam * crownHalo * 0.22;

    // Strong dark edges/corners so bottom copy, buttons & top nav read with crisp luxury contrast
    float vignette = smoothstep(1.42, 0.22, length(p * vec2(0.86, 1.08)));
    col *= (0.28 + 0.72 * vignette);
    // Extra deep grounding along very bottom edge
    col *= smoothstep(-0.05, 0.38, uv.y) * 0.55 + 0.45;
    col *= smoothstep(1.2, 0.0, uScroll * 0.7);

    // Fine analog grain
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.015;
    col = max(col + grain, vec3(0.003, 0.006, 0.022));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const HEAD_VERTEX_SHADER = /* glsl */ `
  precision highp float;

  attribute float aBrightness;
  attribute float aSize;
  attribute vec3 aRandom;
  attribute float aRegion;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform vec3 uPointer3D;
  uniform float uPointerStrength;
  uniform float uScroll;

  varying float vBrightness;
  varying float vHoverGlow;
  varying float vFacing;
  varying float vRegion;
  varying float vSparkle;

  vec3 curlOffset(vec3 p, float t) {
    float x = sin(p.y * 2.1 + t * 0.75) * cos(p.z * 1.9 - t * 0.55);
    float y = sin(p.z * 2.3 + t * 0.65) * cos(p.x * 2.0 + t * 0.45);
    float z = sin(p.x * 1.8 - t * 0.7) * cos(p.y * 2.2 + t * 0.6);
    return vec3(x, y, z);
  }

  void main() {
    vec3 pos = position;

    // Gentle organic breathing
    pos *= 1.0 + sin(uTime * 0.85) * 0.012;

    // Crisp on face core, airy micro-turbulence on halo & dissolving neck
    float flowAmp = aRegion < 0.5 ? 0.012 : (aRegion < 1.5 ? 0.085 : 0.04);
    vec3 swirl = curlOffset(pos * 1.3 + aRandom * 2.5, uTime + aRandom.x * 4.0);
    pos += swirl * flowAmp;

    if (aRegion > 0.5 && aRegion < 1.5) {
      pos.y += sin(uTime * 0.45 + aRandom.y * 6.2831) * 0.045;
      pos.x += cos(uTime * 0.38 + aRandom.z * 6.2831) * 0.035;
    }

    // Graceful scroll dispersion
    float scrollSpread = uScroll * uScroll * 1.7;
    pos += (normalize(pos + vec3(0.0001)) + (aRandom - 0.5) * 1.8) * scrollSpread;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
    vec3 viewDir = normalize(cameraPosition - worldPos.xyz);

    // Front-vs-back facing factor keeps rear skull particles subtle so facial features read razor-sharp
    float ndv = dot(worldNormal, viewDir);
    float frontFactor = smoothstep(-0.35, 0.55, ndv);
    float silhouetteRim = pow(1.0 - abs(ndv), 2.4) * 0.55;

    // Localized 3D cursor spotlight & swirling turbulence wave (matches Video 2 & Video 3)
    vec3 toPoint = worldPos.xyz - uPointer3D;
    float dist = length(vec3(toPoint.xy, toPoint.z * 0.55));
    float hoverRadius = 0.62;
    float hoverFalloff = exp(-pow(dist / hoverRadius, 2.0) * 2.4) * uPointerStrength;

    vec2 radial = normalize(toPoint.xy + vec2(0.0001));
    vec2 tangent = vec2(-radial.y, radial.x);
    float ripple = sin(dist * 8.5 - uTime * 3.4) * 0.5 + 0.5;
    float scatterAmt = hoverFalloff * (0.09 + 0.13 * aRandom.x);
    worldPos.xy += (radial * 0.5 + tangent * (0.5 + 0.3 * ripple)) * scatterAmt;
    worldPos.z += hoverFalloff * (0.14 + 0.1 * (aRandom.z - 0.5));

    vec4 mvPosition = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPosition;

    float invDist = 1.0 / max(-mvPosition.z, 1.0);
    float sparkle = 0.72 + 0.28 * sin(uTime * (2.0 + aRandom.x * 3.6) + aRandom.y * 42.0);

    // Crisp luminous sand-like dust grains matching Video 1, 2, 3
    float basePt = aSize * uScale * uPixelRatio * invDist * 13.0;
    gl_PointSize = clamp(basePt * (1.0 + hoverFalloff * 0.65), 1.35, 6.2);

    vBrightness = (aBrightness * 1.48 + silhouetteRim * 0.52) * (1.0 - uScroll * 0.65);
    vHoverGlow = hoverFalloff;
    vFacing = mix(0.06, 1.15, frontFactor);
    vRegion = aRegion;
    vSparkle = sparkle;
  }
`;

const HEAD_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying float vBrightness;
  varying float vHoverGlow;
  varying float vFacing;
  varying float vRegion;
  varying float vSparkle;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;

    // Sharp sand-like micro-dot core with tight ethereal halo
    float core = smoothstep(0.5, 0.08, r);
    float alphaCore = pow(core, 1.75);

    // Refined monochrome-sapphire palette: deep midnight blue -> silver-periwinkle -> crisp pure white
    vec3 colDeep = vec3(0.07, 0.19, 0.52);
    vec3 colMid = vec3(0.38, 0.58, 0.88);
    vec3 colSilver = vec3(0.82, 0.90, 0.99);
    vec3 colPure = vec3(1.0, 1.0, 1.0);

    float lum = clamp(vBrightness * vSparkle * vFacing + vHoverGlow * 1.05, 0.0, 1.6);
    vec3 color = mix(colDeep, colMid, smoothstep(0.03, 0.32, lum));
    color = mix(color, colSilver, smoothstep(0.28, 0.64, lum));
    color = mix(color, colPure, smoothstep(0.58, 1.05, lum));

    float regionAlpha = vRegion < 0.5 ? 0.96 : (vRegion < 1.5 ? 0.38 : 0.78);
    float alpha = alphaCore * regionAlpha * clamp(0.08 + lum * 0.88, 0.0, 0.98);

    gl_FragColor = vec4(color, alpha);
  }
`;

const STREAM_VERTEX_SHADER = /* glsl */ `
  precision highp float;
  attribute float aSize;
  attribute vec3 aRandom;
  attribute float aBrightness;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uScroll;

  varying float vAlpha;
  varying float vLum;

  void main() {
    vec3 pos = position;
    float t = uTime * (0.12 + aRandom.x * 0.14);
    pos.x += sin(t + aRandom.y * 6.28) * 0.32 + uMouse.x * -0.22 * (1.0 + pos.z * 0.1);
    pos.y += cos(t * 0.82 + aRandom.z * 6.28) * 0.25 + uMouse.y * -0.15 * (1.0 + pos.z * 0.1);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float invDist = 1.0 / max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * invDist * 8.5, 0.8, 3.8);

    float twinkle = 0.6 + 0.4 * sin(uTime * (1.2 + aRandom.z * 2.5) + aRandom.x * 30.0);
    vAlpha = aBrightness * twinkle * (1.0 - uScroll * 0.55);
    vLum = aBrightness;
  }
`;

const STREAM_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vLum;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = pow(smoothstep(0.5, 0.0, r), 1.9);
    vec3 col = mix(vec3(0.22, 0.46, 0.88), vec3(0.88, 0.94, 1.0), smoothstep(0.32, 0.85, vLum));
    gl_FragColor = vec4(col, soft * vAlpha * 0.58);
  }
`;

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ParticleHeadCanvas({ className = '' }: ParticleHeadCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
      });
    } catch {
      return;
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x01040d, 1);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / Math.max(height, 1), 0.1, 40);

    let baseHeadY = -0.22;
    const updateCameraForViewport = (w: number, h: number) => {
      const isMobile = w < 768;
      camera.aspect = w / Math.max(h, 1);
      // Framed cleanly below top nav on desktop (Video 2) & neatly between ENVISION / MATERIALIZE on mobile (Video 1)
      camera.position.set(0, isMobile ? -0.18 : 0.05, isMobile ? 8.15 : 6.05);
      baseHeadY = isMobile ? -0.05 : -0.18;
      camera.updateProjectionMatrix();
    };
    updateCameraForViewport(width, height);

    // 1. Volumetric midnight-sapphire diagonal beam background shader quad
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(width * pixelRatio, height * pixelRatio) },
      uScroll: { value: 0 },
    };
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERTEX_SHADER,
      fragmentShader: BG_FRAGMENT_SHADER,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.frustumCulled = false;
    bgMesh.renderOrder = -10;
    scene.add(bgMesh);

    // 2. Sculpted anatomical 3D human head & bust point cloud
    const headData = generateHeadPointCloud(24000, 4400, 5600, 1337);
    const headGeo = new THREE.BufferGeometry();
    headGeo.setAttribute('position', new THREE.BufferAttribute(headData.positions, 3));
    headGeo.setAttribute('normal', new THREE.BufferAttribute(headData.normals, 3));
    headGeo.setAttribute('aBrightness', new THREE.BufferAttribute(headData.brightness, 1));
    headGeo.setAttribute('aSize', new THREE.BufferAttribute(headData.sizes, 1));
    headGeo.setAttribute('aRandom', new THREE.BufferAttribute(headData.randoms, 3));
    headGeo.setAttribute('aRegion', new THREE.BufferAttribute(headData.regions, 1));

    const headUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScale: { value: width < 768 ? 1.0 : 1.08 },
      uPointer3D: { value: new THREE.Vector3(0.4, 0.5, 0.8) },
      uPointerStrength: { value: 0.0 },
      uScroll: { value: 0.0 },
    };

    const headMat = new THREE.ShaderMaterial({
      vertexShader: HEAD_VERTEX_SHADER,
      fragmentShader: HEAD_FRAGMENT_SHADER,
      uniforms: headUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });

    const headGroup = new THREE.Group();
    const headPoints = new THREE.Points(headGeo, headMat);
    headPoints.renderOrder = 2;
    headGroup.add(headPoints);

    // Serene 3/4 left-facing angle matching the reference videos
    const baseYaw = -0.46;
    const basePitch = 0.05;
    headGroup.rotation.set(basePitch, baseYaw, -0.025);
    headGroup.position.set(0, baseHeadY, 0);
    scene.add(headGroup);

    // 4. Ambient cosmic dust & diagonal volumetric stream particles
    const streamData = generateAmbientStreams(2200, 4242);
    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.BufferAttribute(streamData.positions, 3));
    streamGeo.setAttribute('aSize', new THREE.BufferAttribute(streamData.sizes, 1));
    streamGeo.setAttribute('aRandom', new THREE.BufferAttribute(streamData.randoms, 3));
    streamGeo.setAttribute('aBrightness', new THREE.BufferAttribute(streamData.brightness, 1));

    const streamUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    };
    const streamMat = new THREE.ShaderMaterial({
      vertexShader: STREAM_VERTEX_SHADER,
      fragmentShader: STREAM_FRAGMENT_SHADER,
      uniforms: streamUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const streamPoints = new THREE.Points(streamGeo, streamMat);
    streamPoints.renderOrder = -2;
    scene.add(streamPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pre-allocated scratch helpers (zero GC inside animation loop)
    const targetMouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);
    const pointerPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.5);
    const raycaster = new THREE.Raycaster();
    const targetPointer3D = new THREE.Vector3(0, 0.25, 0.5);
    const smoothPointer3D = new THREE.Vector3(0, 0.25, 0.5);
    let pointerActive = 0;
    let smoothPointerStrength = 0;
    let targetScroll = 0;
    let smoothScroll = 0;
    let disposed = false;
    let frameId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      targetMouse.set(nx, ny);
      raycaster.setFromCamera(targetMouse, camera);
      raycaster.ray.intersectPlane(pointerPlane, targetPointer3D);
      pointerActive = 1.0;
    };

    const handlePointerLeave = () => {
      pointerActive = 0.0;
      targetMouse.set(0, 0);
    };

    const handleScroll = () => {
      const vh = Math.max(window.innerHeight, 1);
      targetScroll = Math.min(Math.max(window.scrollY / (vh * 1.15), 0), 1);
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      updateCameraForViewport(w, h);
      bgUniforms.uResolution.value.set(w * pixelRatio, h * pixelRatio);
      headUniforms.uScale.value = w < 768 ? 1.0 : 1.08;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      smoothMouse.x = THREE.MathUtils.damp(smoothMouse.x, targetMouse.x, 4.2, dt);
      smoothMouse.y = THREE.MathUtils.damp(smoothMouse.y, targetMouse.y, 4.2, dt);
      smoothPointer3D.x = THREE.MathUtils.damp(smoothPointer3D.x, targetPointer3D.x, 7.0, dt);
      smoothPointer3D.y = THREE.MathUtils.damp(smoothPointer3D.y, targetPointer3D.y, 7.0, dt);
      smoothPointer3D.z = THREE.MathUtils.damp(smoothPointer3D.z, targetPointer3D.z, 7.0, dt);
      smoothPointerStrength = THREE.MathUtils.damp(smoothPointerStrength, pointerActive, 3.5, dt);
      smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScroll, 6.0, dt);

      const idleYaw = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.32) * 0.14;
      const idlePitch = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.26) * 0.04;
      const targetYaw = baseYaw + idleYaw + smoothMouse.x * 0.32;
      const targetPitch = basePitch + idlePitch - smoothMouse.y * 0.18;

      headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, targetYaw, 3.8, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, targetPitch, 3.8, dt);
      headGroup.position.y =
        baseHeadY +
        (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.55) * 0.035) +
        smoothScroll * 0.9;

      bgUniforms.uTime.value = elapsed;
      bgUniforms.uMouse.value.copy(smoothMouse);
      bgUniforms.uScroll.value = smoothScroll;

      headUniforms.uTime.value = elapsed;
      headUniforms.uPointer3D.value.copy(smoothPointer3D);
      headUniforms.uPointerStrength.value = smoothPointerStrength;
      headUniforms.uScroll.value = smoothScroll;

      streamUniforms.uTime.value = elapsed;
      streamUniforms.uMouse.value.copy(smoothMouse);
      streamUniforms.uScroll.value = smoothScroll;

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      bgGeo.dispose();
      bgMat.dispose();
      headGeo.dispose();
      headMat.dispose();
      streamGeo.dispose();
      streamMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="particle-head-canvas"
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
    />
  );
}
