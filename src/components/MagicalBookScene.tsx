import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { DREAM_ASSETS } from '../data/dreamDiaryData';
import {
  CinematicColorGradeShader,
  createBookCoverPBRSet,
  createBookPagePBRSet,
  createBookTitlePlaquePBRSet,
  createContactShadowTexture,
  createEndpaperTexture,
  createGlowSpriteTexture,
  createPageEdgePBRSet,
  disposeCanvasTexture,
  getAdaptiveQualityTier,
  isSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterDraw,
  type BookPagePBRSet,
} from '../utils/webglHelpers';
import {
  buildRealisticButterfly,
  createButterflySharedAssets,
  updateButterflyFlap,
  updateButterflyProximityLight,
  type ButterflyVariant,
  type RealisticButterflyInstance,
} from '../utils/butterfly3d';

export type BookInteractionState =
  | 'closed'
  | 'opening'
  | 'open'
  | 'turning'
  | 'closing';

export interface MagicalBookHandle {
  openBook: () => void;
  closeBook: () => void;
  turnPage: () => void;
}

interface MagicalBookSceneProps {
  className?: string;
  onBookStateChange?: (state: BookInteractionState, chapter: number) => void;
  onBookOpenStart?: () => void;
  onOpenComplete?: () => void;
  onPageTurn?: () => void;
}

interface TurningPageSlot {
  mesh: THREE.Mesh;
  geo: THREE.PlaneGeometry;
  baseU: Float32Array;
  baseV: Float32Array;
  active: boolean;
  progress: number;
  duration: number;
  swapMidpoint: boolean;
  didSwap: boolean;
  direction: 1 | -1; // 1 = right-to-left (forward), -1 = left-to-right (reverse on close)
}

interface OrbitButterfly {
  bf: RealisticButterflyInstance;
  layer: 'far' | 'mid' | 'near';
  rx: number;
  rz: number;
  baseY: number;
  yAmp: number;
  speed: number;
  phase: number;
  fig8: number;
  tiltBias: number;
  parallaxScale: number;
}

// Match 512:680 cover texture aspect ratio exactly (2.87 / 2.16 = 1.3287) for zero distortion
const BOOK_W = 2.16;
const BOOK_D = 2.87;
const COVER_H = 0.098;
const PAGE_W = 2.02;
const PAGE_D = 2.68;
const CLOSED_STACK_H = 0.4;
const OPEN_STACK_H = 0.21;
const CHAPTER_COUNT = 3;

const OPEN_COVER_ANGLE = Math.PI - 0.08;
const BACK_OPEN_TILT = -0.075;

function easeInOutCubic(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuart(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutBackSoft(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  const c1 = 0.55;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Natural parabolic-sigmoid arch profile for an open leather-bound book page.
 * Strictly clamps u to [0, 1] so fractional Math.pow NEVER yields NaN.
 */
function pageArchY(uRaw: number, stackHeight: number, archAmt: number): number {
  const u = THREE.MathUtils.clamp(uRaw, 0, 1);
  const rise = Math.pow(u, 0.58) * (1 - u * 0.62) * 0.285 * archAmt;
  const edgeDip = Math.pow(u, 3.0) * 0.068 * archAmt;
  return stackHeight + rise - edgeDip;
}

/**
 * Builds a subdivided page stack block whose top surface can smoothly morph
 * between flat (when closed) and gracefully arched (when open).
 */
function createMorphablePageBlockGeometry(side: 'left' | 'right') {
  const segX = 24;
  const segY = 5;
  const segZ = 14;
  const geo = new THREE.BoxGeometry(PAGE_W, 1, PAGE_D, segX, segY, segZ);
  geo.translate(side === 'right' ? PAGE_W * 0.5 : -PAGE_W * 0.5, 0.5, 0);

  const pos = geo.attributes.position;
  const count = pos.count;
  const uArr = new Float32Array(count);
  const yFracArr = new Float32Array(count);
  const zArr = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    uArr[i] = THREE.MathUtils.clamp(Math.abs(x) / PAGE_W, 0, 1);
    yFracArr[i] = THREE.MathUtils.clamp(y, 0, 1);
    zArr[i] = z;
  }

  return { geo, uArr, yFracArr, zArr };
}

function updateMorphablePageBlock(
  geo: THREE.BoxGeometry,
  uArr: Float32Array,
  yFracArr: Float32Array,
  zArr: Float32Array,
  stackHeight: number,
  archAmt: number,
) {
  const pos = geo.attributes.position;
  const safeH = Math.max(0.008, stackHeight);
  for (let i = 0; i < pos.count; i++) {
    const u = uArr[i];
    const yf = yFracArr[i];
    const z = zArr[i];
    const topY = pageArchY(u, safeH, archAmt);
    const cornerWave =
      Math.sin((z / (PAGE_D * 0.5)) * Math.PI * 0.5) *
      0.009 *
      Math.pow(u, 1.8) *
      archAmt;
    const baseY = yf * safeH * 0.04;
    const y = THREE.MathUtils.lerp(baseY, topY + cornerWave, yf);
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Builds an articulated thin turning page plane pivoted at the book spine (x = 0).
 */
function createTurningPagePlane(segX = 28, segZ = 16) {
  const geo = new THREE.PlaneGeometry(PAGE_W * 0.992, PAGE_D * 0.99, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(PAGE_W * 0.496, 0, 0);

  const pos = geo.attributes.position;
  const baseU = new Float32Array(pos.count);
  const baseV = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    baseU[i] = THREE.MathUtils.clamp(pos.getX(i) / (PAGE_W * 0.992), 0, 1);
    baseV[i] = THREE.MathUtils.clamp(
      (pos.getZ(i) + PAGE_D * 0.495) / (PAGE_D * 0.99),
      0,
      1,
    );
  }
  return { geo, baseU, baseV };
}

/**
 * Deforms a single flexible turning sheet with realistic weightless paper curl,
 * radial flex delay, upper-corner lift lag, and soft aerodynamic air billow.
 * Strictly clamps every fractional exponent input to avoid NaN vertex coordinates.
 */
function deformTurningPage(
  geo: THREE.PlaneGeometry,
  baseU: Float32Array,
  baseV: Float32Array,
  progressRaw: number,
  stackH: number,
  liftOffset = 0,
) {
  const pos = geo.attributes.position;
  const p = THREE.MathUtils.clamp(progressRaw, 0, 1);
  // Smooth S-curve quintic timing so sheet peels gently, floats aloft, and settles softly
  const ease =
    p < 0.5 ? 16 * p * p * p * p * p : 1 - Math.pow(-2 * p + 2, 5) / 2;
  const midLift = Math.sin(ease * Math.PI);
  const speedEnv = Math.sin(p * Math.PI);

  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp(baseU[i], 0, 1);
    const v = THREE.MathUtils.clamp(baseV[i], 0, 1);
    const r = u * (PAGE_W * 0.992);

    // Outer edge & lower corner peel slightly behind/ahead for organic hand-turned sheet feel
    const radialLag = Math.pow(u, 1.38) * 0.34 * speedEnv;
    const cornerLead = (1 - v) * Math.pow(u, 1.55) * 0.14 * speedEnv;
    const localP = THREE.MathUtils.clamp(ease - radialLag + cornerLead, 0, 1);

    const theta = localP * Math.PI;
    const baseResting = pageArchY(u, stackH, 1.0) + 0.008 + liftOffset;

    // Gentle S-curve air billow perpendicular to the turning sheet
    const billow =
      Math.sin(u * Math.PI) * 0.24 * midLift +
      Math.sin(u * Math.PI * 2) * 0.042 * speedEnv * (p < 0.5 ? -1 : 1);

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const x = cosT * r - sinT * billow * 0.45;
    const archBlend = 1 - midLift * 0.72;
    const y =
      stackH +
      0.012 +
      liftOffset +
      sinT * (r * 0.88 + 0.08) +
      Math.abs(cosT) * (baseResting - stackH) * archBlend +
      Math.sin(u * Math.PI) * 0.11 * midLift;

    const flutterZ =
      Math.sin(u * Math.PI * 1.4) * (v - 0.5) * 0.045 * midLift;
    const z = (v - 0.5) * (PAGE_D * 0.99) + flutterZ;

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Custom GLSL soft sweeping page-shadow overlay cast across the resting open pages
 * by the lifting front cover and turning sheets (stable, zero shadow-map acne/flicker).
 */
function createPageShadowOverlayMaterial(side: 'left' | 'right') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uShadowPos: { value: 0.0 },
      uShadowWidth: { value: 0.36 },
      uShadowStrength: { value: 0.0 },
      uGutterAO: { value: 0.42 },
      uIsLeft: { value: side === 'left' ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uShadowPos;
      uniform float uShadowWidth;
      uniform float uShadowStrength;
      uniform float uGutterAO;
      uniform float uIsLeft;
      varying vec2 vUv;
      void main() {
        // u = 0 at spine gutter, u = 1 at outer fore-edge
        float u = uIsLeft > 0.5 ? (1.0 - vUv.x) : vUv.x;
        // Soft curved gutter contact occlusion
        float gutter = pow(clamp(1.0 - u / 0.24, 0.0, 1.0), 2.1) * uGutterAO;
        // Dynamic sweeping cast shadow from turning sheet or opening front cover
        float diagSkew = (vUv.y - 0.5) * 0.07;
        float dist = u - (uShadowPos + diagSkew);
        float band = exp(-(dist * dist) / max(0.004, uShadowWidth * uShadowWidth));
        float tail = smoothstep(uShadowPos + uShadowWidth * 1.35, uShadowPos - 0.04, u);
        float castShadow = (band * 0.65 + tail * 0.52) * uShadowStrength;
        float alpha = clamp(gutter + castShadow, 0.0, 0.72);
        vec3 shadowCol = vec3(0.015, 0.032, 0.11);
        gl_FragColor = vec4(shadowCol, alpha);
      }
    `,
  });
}

/**
 * Creates a clean beveled L-shaped 24K antique gold corner bracket for hardcover corners.
 */
function createCornerBracketGeometry(armLen = 0.28, armThick = 0.068, height = 0.022) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(armLen, 0);
  shape.lineTo(armLen - 0.032, armThick);
  shape.lineTo(armThick + 0.035, armThick);
  shape.quadraticCurveTo(armThick, armThick, armThick, armThick + 0.035);
  shape.lineTo(armThick, armLen - 0.032);
  shape.lineTo(0, armLen);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Volumetric GLSL aurora light curtain rising softly from the open book gutter.
 */
function createVolumetricRayMaterial(phaseOffset: number, hueTint: THREE.Color) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phaseOffset },
      uOpenFactor: { value: 0 },
      uBurst: { value: 0 },
      uColorA: { value: new THREE.Color(0x3ad8ff) },
      uColorB: { value: hueTint.clone() },
      uColorGold: { value: new THREE.Color(0xffd466) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      uniform float uOpenFactor;
      uniform float uBurst;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorGold;
      varying vec2 vUv;

      void main() {
        float x = vUv.x;
        float y = vUv.y;
        float edgeX = smoothstep(0.0, 0.24, x) * smoothstep(1.0, 0.76, x);
        float fadeY = pow(clamp(1.0 - y, 0.0, 1.0), 1.55) * smoothstep(0.0, 0.14, y);
        float shaft1 = sin(x * 16.0 + uTime * 0.28 + uPhase) * 0.5 + 0.5;
        float shaft2 = sin(x * 29.0 - uTime * 0.21 + uPhase * 1.7) * 0.5 + 0.5;
        float rays = pow(shaft1 * 0.62 + shaft2 * 0.38, 1.9);
        float alpha = edgeX * fadeY * (0.014 + rays * 0.026) * (1.0 + uBurst * 0.24) * uOpenFactor;
        vec3 col = mix(uColorA, uColorB, smoothstep(0.18, 0.85, y));
        float goldCore = exp(-pow((x - 0.5) * 4.4, 2.0)) * (1.0 - y) * 0.42;
        col = mix(col, uColorGold, goldCore);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Subtle closed-state glowing sapphire/gold magic seam tucked inside the gilded fore-edge
 * to visually invite the visitor to open the book without flickering or overexposure.
 */
function createMagicSeamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.2 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float band = exp(-pow((vUv.y - 0.5) * 3.8, 2.0));
        float wave = 0.82 + 0.18 * sin(vUv.x * 10.0 - uTime * 1.35);
        vec3 c1 = vec3(0.28, 0.86, 1.0);
        vec3 c2 = vec3(0.62, 0.44, 1.0);
        vec3 c3 = vec3(1.0, 0.84, 0.42);
        vec3 col = mix(c1, c2, 0.5 + 0.5 * sin(vUv.x * 6.283 + uTime * 0.4));
        col = mix(col, c3, exp(-pow((vUv.x - 0.5) * 3.2, 2.0)) * 0.45);
        gl_FragColor = vec4(col, edge * band * wave * uIntensity);
      }
    `,
  });
}

/**
 * Soft warm-parchment veil sweeping outward from the spine gutter so inner sector
 * emblems and typography emerge gradually as the book opens, then hides completely
 * once fully revealed for unobstructed ink clarity.
 */
function createInkRevealVeilMaterial(side: 'left' | 'right') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uReveal: { value: 0 },
      uIsLeft: { value: side === 'left' ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uReveal;
      uniform float uIsLeft;
      varying vec2 vUv;
      void main() {
        float distFromSpine = mix(vUv.x, 1.0 - vUv.x, uIsLeft);
        float organicWave = sin(vUv.y * 8.5 + uIsLeft * 1.7) * 0.032 + cos(vUv.y * 15.0) * 0.012;
        float front = uReveal * 1.34 - 0.16;
        float veil = smoothstep(front - 0.18, front + 0.09, distFromSpine + organicWave);
        float edgeGlow = exp(-pow((distFromSpine + organicWave - front) * 11.5, 2.0))
                       * smoothstep(0.0, 0.12, uReveal)
                       * smoothstep(1.0, 0.86, uReveal);
        float spineAO = mix(0.76, 1.0, smoothstep(0.0, 0.22, distFromSpine));
        vec3 paperCol = vec3(0.90, 0.85, 0.75) * spineAO;
        vec3 shimmerCol = mix(vec3(0.95, 0.80, 0.44), vec3(0.45, 0.84, 0.98), 0.36);
        vec3 col = mix(paperCol, shimmerCol, clamp(edgeGlow * 0.42, 0.0, 0.42));
        float alpha = clamp(veil * 0.94 + edgeGlow * 0.18, 0.0, 0.96);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export const MagicalBookScene = forwardRef<MagicalBookHandle, MagicalBookSceneProps>(
  function MagicalBookScene(
    {
      className = '',
      onBookStateChange,
      onBookOpenStart,
      onOpenComplete,
      onPageTurn,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [fallback, setFallback] = useState(false);

    const callbacksRef = useRef({
      onBookStateChange,
      onBookOpenStart,
      onOpenComplete,
      onPageTurn,
    });
    callbacksRef.current = {
      onBookStateChange,
      onBookOpenStart,
      onOpenComplete,
      onPageTurn,
    };

    const actionsRef = useRef<MagicalBookHandle>({
      openBook: () => {},
      closeBook: () => {},
      turnPage: () => {},
    });

    useImperativeHandle(ref, () => ({
      openBook: () => actionsRef.current.openBook(),
      closeBook: () => actionsRef.current.closeBook(),
      turnPage: () => actionsRef.current.turnPage(),
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;
      if (!isWebGLAvailable()) {
        setFallback(true);
        return;
      }

      const isSoft = isSoftwareWebGL();
      const tier = getAdaptiveQualityTier();
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const motionScale = reducedMotion ? 0.25 : 1.0;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoft,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        setFallback(true);
        return;
      }

      const maxDpr = isSoft
        ? 1
        : tier === 'ultra'
          ? 2
          : tier === 'high'
            ? 1.75
            : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.98;

      const shadowsEnabled = !isSoft;
      if (shadowsEnabled) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (tier === 'mobile') {
          renderer.shadowMap.autoUpdate = false;
          renderer.shadowMap.needsUpdate = true;
        }
      }

      const initW = Math.max(1, container.clientWidth);
      const initH = Math.max(1, container.clientHeight);
      renderer.setSize(initW, initH);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'pan-y';
      container.appendChild(renderer.domElement);

      const maxAniso = Math.min(
        renderer.capabilities.getMaxAnisotropy(),
        isSoft ? 1 : tier === 'ultra' ? 16 : 8,
      );

      const scene = new THREE.Scene();

      // Subtle PMREM RoomEnvironment for satin leather, antique gold foil & Morpho wing reflections
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new RoomEnvironment();
      const envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.6;
      envScene.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 60);
      const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(34 * 0.5));
      let stageW = initW;
      let stageAspect = initW / Math.max(1, initH);
      let isMobileStage = initW < 640;
      let bfOrbitScaleX = 1;
      let bfSizeScale = 1;
      let lastCamOpen = -1;

      const applyCameraForOpen = (openAmt: number) => {
        if (!isMobileStage && stageAspect >= 1.35) {
          // Preserve desktop/PC framing 100% identical
          camera.position.set(0, 3.55, 6.4);
          camera.lookAt(0, 0.24, 0);
          return;
        }
        if (!isMobileStage) {
          // Tablet: keep original closed framing and ensure wide open spread never clips
          const baseDist = stageAspect < 0.9 ? 9.4 : 7.5;
          const openReqHalfW = 2.68;
          const openSlant = openReqHalfW / Math.max(0.55, stageAspect * TAN_HALF_FOV);
          const openDist = Math.max(baseDist, Math.sqrt(Math.max(1, openSlant * openSlant - 3.31 * 3.31)));
          const dist = THREE.MathUtils.lerp(baseDist, openDist, openAmt);
          camera.position.set(0, 3.55, dist);
          camera.lookAt(0, 0.24, 0);
          return;
        }
        // Dedicated mobile portrait frustum fitting: crisp closed cover + 100% unclipped open spread across 320px–430px
        const reqHalfW = THREE.MathUtils.lerp(1.78, 2.74, openAmt);
        const minSlant = THREE.MathUtils.lerp(6.85, 7.65, openAmt);
        const reqSlant = Math.max(
          minSlant,
          reqHalfW / Math.max(0.45, stageAspect * TAN_HALF_FOV),
        );
        const elev = THREE.MathUtils.lerp(0.47, 0.5, openAmt);
        const camY = 0.22 + reqSlant * Math.sin(elev);
        const camZ = reqSlant * Math.cos(elev);
        camera.position.set(0, camY, camZ);
        camera.lookAt(0, 0.14, 0);
      };

      const fitCamera = (w: number, h: number) => {
        stageW = w;
        stageAspect = w / Math.max(1, h);
        isMobileStage = w < 640;
        bfOrbitScaleX = isMobileStage
          ? THREE.MathUtils.clamp(stageAspect * 0.56, 0.44, 0.72)
          : 1;
        bfSizeScale = isMobileStage
          ? THREE.MathUtils.clamp(stageW / 490, 0.72, 0.88)
          : 1;
        camera.aspect = stageAspect;
        applyCameraForOpen(lastCamOpen >= 0 ? lastCamOpen : 0);
        camera.updateProjectionMatrix();
      };
      fitCamera(initW, initH);

      // Restrained selective bloom + split-tone grading (crisp ink & fine detail, zero white wash)
      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      const useBloom = !isSoft && tier !== 'mobile';
      if (useBloom) {
        try {
          composer = new EffectComposer(renderer);
          const renderPass = new RenderPass(scene, camera);
          renderPass.clearAlpha = 0;
          composer.addPass(renderPass);

          bloomPass = new UnrealBloomPass(
            new THREE.Vector2(initW, initH),
            0.075,
            0.24,
            0.98,
          );
          composer.addPass(bloomPass);

          const gradePass = new ShaderPass(CinematicColorGradeShader);
          gradePass.uniforms.uContrast.value = 1.04;
          gradePass.uniforms.uVibrance.value = 0.14;
          gradePass.uniforms.uVignette.value = 0.0;
          gradePass.uniforms.uPreserveAlpha.value = 1.0;
          composer.addPass(gradePass);

          composer.addPass(new OutputPass());
        } catch {
          composer = null;
          bloomPass = null;
        }
      }

      // -----------------------------------------------------------------------
      // Resource cleanup registries
      // -----------------------------------------------------------------------
      const disposablesGeo: THREE.BufferGeometry[] = [];
      const disposablesMat: THREE.Material[] = [];
      const disposablesTex: THREE.Texture[] = [];
      const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
        disposablesGeo.push(g);
        return g;
      };
      const trackMat = <T extends THREE.Material>(m: T): T => {
        disposablesMat.push(m);
        return m;
      };
      const trackTex = <T extends THREE.Texture>(t: T): T => {
        disposablesTex.push(t);
        return t;
      };

      // -----------------------------------------------------------------------
      // Physically Inspired Cinematic Lighting Rig (rock-steady, zero flicker)
      // -----------------------------------------------------------------------
      const hemiLight = new THREE.HemisphereLight(0xaee6ff, 0x0b1644, 0.78);
      scene.add(hemiLight);

      // Primary warm starlight key casting crisp scalloped butterfly & cover shadows
      const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.82);
      keyLight.position.set(2.8, 7.2, 3.6);
      if (shadowsEnabled) {
        keyLight.castShadow = true;
        const mapSize = tier === 'ultra' ? 2048 : 1024;
        keyLight.shadow.mapSize.set(mapSize, mapSize);
        keyLight.shadow.camera.near = 1.2;
        keyLight.shadow.camera.far = 16;
        keyLight.shadow.camera.left = -3.8;
        keyLight.shadow.camera.right = 3.8;
        keyLight.shadow.camera.top = 3.6;
        keyLight.shadow.camera.bottom = -3.6;
        keyLight.shadow.bias = -0.00045;
        keyLight.shadow.normalBias = 0.026;
        keyLight.shadow.radius = 2.6;
      }
      scene.add(keyLight);

      // Cool electric cyan side fill bringing out leather pebble grain & gold bevels
      const cyanFill = new THREE.DirectionalLight(0x3edaff, 0.62);
      cyanFill.position.set(-4.8, 3.6, 2.6);
      scene.add(cyanFill);

      // Royal violet silhouette rim light
      const violetRim = new THREE.DirectionalLight(0xa474ff, 0.82);
      violetRim.position.set(-2.2, 4.2, -5.2);
      scene.add(violetRim);

      // Subtle rose-lavender back kicker
      const orchidKicker = new THREE.DirectionalLight(0xd99eff, 0.3);
      orchidKicker.position.set(4.1, 2.8, -4.4);
      scene.add(orchidKicker);

      // Dynamic spine-gutter illumination (soft sapphire-gold accent, never overexposed)
      const gutterLight = new THREE.PointLight(0x5ae8ff, 0.16, 6.2, 1.6);
      gutterLight.position.set(0, 0.62, 0);
      scene.add(gutterLight);

      const goldSpineLight = new THREE.PointLight(0xffd778, 0.12, 5.2, 1.8);
      goldSpineLight.position.set(0, 0.45, 0.2);
      scene.add(goldSpineLight);

      // -----------------------------------------------------------------------
      // High-Resolution Procedural PBR Textures
      // -----------------------------------------------------------------------
      let frontCoverPBR = createBookCoverPBRSet(maxAniso, false);
      let titlePlaquePBR = createBookTitlePlaquePBRSet(maxAniso);
      const backCoverPBR = createBookCoverPBRSet(maxAniso, true);
      const endpaperTex = trackTex(createEndpaperTexture(maxAniso));
      const edgePBR = createPageEdgePBRSet(maxAniso);
      edgePBR.map.repeat.set(1, 1.45);
      edgePBR.normalMap.repeat.set(1, 1.45);
      const contactShadowTex = trackTex(createContactShadowTexture());
      const glowSpriteTex = trackTex(createGlowSpriteTexture());

      for (const s of [frontCoverPBR, titlePlaquePBR, backCoverPBR]) {
        trackTex(s.map);
        trackTex(s.normalMap);
        trackTex(s.roughnessMap);
        trackTex(s.metalnessMap);
        trackTex(s.emissiveMap);
      }
      trackTex(edgePBR.map);
      trackTex(edgePBR.normalMap);

      // Build Chapter 0 immediately so the Hero book paints fast at FULL 1024x1360 resolution.
      // Chapters 1 & 2 are pre-rendered in quiet background slices (and on-demand if clicked early).
      const leftChapters: Array<BookPagePBRSet | null> = new Array(CHAPTER_COUNT).fill(null);
      const rightChapters: Array<BookPagePBRSet | null> = new Array(CHAPTER_COUNT).fill(null);
      const ensureLeftChapter = (idx: number): BookPagePBRSet => {
        const c = ((idx % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
        let set = leftChapters[c];
        if (!set) {
          set = createBookPagePBRSet('left', maxAniso, c * 17, c);
          leftChapters[c] = set;
          trackTex(set.map);
          trackTex(set.normalMap);
          trackTex(set.emissiveMap);
        }
        return set;
      };
      const ensureRightChapter = (idx: number): BookPagePBRSet => {
        const c = ((idx % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
        let set = rightChapters[c];
        if (!set) {
          set = createBookPagePBRSet('right', maxAniso, c * 17 + 7, c);
          rightChapters[c] = set;
          trackTex(set.map);
          trackTex(set.normalMap);
          trackTex(set.emissiveMap);
        }
        return set;
      };
      const initialLeft = ensureLeftChapter(0);
      const initialRight = ensureRightChapter(0);

      // -----------------------------------------------------------------------
      // Shared Physically Based Materials
      // -----------------------------------------------------------------------
      const frontCoverMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: frontCoverPBR.map,
          normalMap: frontCoverPBR.normalMap,
          normalScale: new THREE.Vector2(1.12, 1.12),
          roughnessMap: frontCoverPBR.roughnessMap,
          roughness: 0.8,
          metalnessMap: frontCoverPBR.metalnessMap,
          metalness: 0.78,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: frontCoverPBR.emissiveMap,
          emissiveIntensity: 0.18,
          clearcoat: 0.14,
          clearcoatRoughness: 0.5,
          sheen: 0.16,
          sheenColor: new THREE.Color(0x4ac8ff),
        }),
      );

      // Dedicated calibrated material for the flush embossed DREAM DIARY cover nameplate:
      // satin gold roughness + balanced metalness + restrained warm emissive keep lettering
      // razor sharp and luminous across every tilt/opening angle without triggering bloom wash.
      const titlePlaqueMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: titlePlaquePBR.map,
          normalMap: titlePlaquePBR.normalMap,
          normalScale: new THREE.Vector2(0.72, 0.72),
          roughnessMap: titlePlaquePBR.roughnessMap,
          roughness: 0.92,
          metalnessMap: titlePlaquePBR.metalnessMap,
          metalness: 0.56,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: titlePlaquePBR.emissiveMap,
          emissiveIntensity: 0.42,
          clearcoat: 0.1,
          clearcoatRoughness: 0.45,
          side: THREE.FrontSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );

      const backCoverMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: backCoverPBR.map,
          normalMap: backCoverPBR.normalMap,
          normalScale: new THREE.Vector2(1.0, 1.0),
          roughnessMap: backCoverPBR.roughnessMap,
          roughness: 0.82,
          metalnessMap: backCoverPBR.metalnessMap,
          metalness: 0.76,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: backCoverPBR.emissiveMap,
          emissiveIntensity: 0.12,
          clearcoat: 0.12,
          clearcoatRoughness: 0.52,
        }),
      );

      const leatherEdgeMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0x091b4a),
          roughness: 0.7,
          metalness: 0.08,
          clearcoat: 0.14,
          clearcoatRoughness: 0.52,
        }),
      );

      const endpaperMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: endpaperTex,
          roughness: 0.72,
          metalness: 0.14,
          emissive: new THREE.Color(0x081a44),
          emissiveIntensity: 0.08,
        }),
      );

      const goldMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0xe6b850),
          roughness: 0.28,
          metalness: 0.94,
          clearcoat: 0.24,
          clearcoatRoughness: 0.28,
          emissive: new THREE.Color(0x4e3206),
          emissiveIntensity: 0.08,
        }),
      );

      const brassAntiqueMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0xcf9b3e),
          roughness: 0.34,
          metalness: 0.92,
          clearcoat: 0.18,
          clearcoatRoughness: 0.34,
        }),
      );

      const cyanGemMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0x6cf0ff),
          emissive: new THREE.Color(0x28c8ff),
          emissiveIntensity: 0.28,
          roughness: 0.12,
          metalness: 0.12,
          clearcoat: 0.88,
          clearcoatRoughness: 0.09,
          iridescence: 0.72,
        }),
      );

      const violetGemMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0xb886ff),
          emissive: new THREE.Color(0x6f38ff),
          emissiveIntensity: 0.24,
          roughness: 0.14,
          metalness: 0.1,
          clearcoat: 0.85,
          clearcoatRoughness: 0.1,
          iridescence: 0.65,
        }),
      );

      const pageEdgeMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: edgePBR.map,
          normalMap: edgePBR.normalMap,
          normalScale: new THREE.Vector2(1.35, 1.35),
          roughness: 0.66,
          metalness: 0.16,
          emissive: new THREE.Color(0x221a0b),
          emissiveIntensity: 0.05,
        }),
      );

      const rightPageMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: initialRight.map,
          normalMap: initialRight.normalMap,
          normalScale: new THREE.Vector2(0.5, 0.5),
          roughness: 0.89,
          metalness: 0.02,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: initialRight.emissiveMap,
          emissiveIntensity: 0.08,
          sheen: 0.14,
          sheenRoughness: 0.85,
          sheenColor: new THREE.Color(0xfff0d2),
        }),
      );

      const leftPageMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: initialLeft.map,
          normalMap: initialLeft.normalMap,
          normalScale: new THREE.Vector2(0.5, 0.5),
          roughness: 0.89,
          metalness: 0.02,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: initialLeft.emissiveMap,
          emissiveIntensity: 0.08,
          sheen: 0.14,
          sheenRoughness: 0.85,
          sheenColor: new THREE.Color(0xfff0d2),
        }),
      );

      const turningPageMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          map: initialRight.map,
          normalMap: initialRight.normalMap,
          normalScale: new THREE.Vector2(0.45, 0.45),
          roughness: 0.86,
          metalness: 0.02,
          emissive: new THREE.Color(0xfff4de),
          emissiveMap: initialRight.emissiveMap,
          emissiveIntensity: 0.08,
          sheen: 0.18,
          sheenColor: new THREE.Color(0xd2f4ff),
          side: THREE.DoubleSide,
        }),
      );

      // -----------------------------------------------------------------------
      // Ground Soft Shadow & Subtle Aurora Reflection Pool
      // -----------------------------------------------------------------------
      const groundGroup = new THREE.Group();
      groundGroup.position.set(0, -0.78, 0.08);
      scene.add(groundGroup);

      const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(5.6, 4.2));
      const shadowPlaneMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          opacity: 0.84,
          depthWrite: false,
        }),
      );
      const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      groundGroup.add(shadowPlane);

      const causticMat = trackMat(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uOpen: { value: 0 },
          },
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform float uOpen;
            varying vec2 vUv;
            void main() {
              vec2 p = (vUv - 0.5) * 2.0;
              float r = length(p * vec2(0.82, 1.15));
              float env = smoothstep(1.0, 0.08, r);
              float ring = sin(r * 10.0 - uTime * 0.65) * 0.5 + 0.5;
              float alpha = env * env * (0.04 + ring * 0.02) * (0.38 + uOpen * 0.52);
              vec3 cBlue = vec3(0.18, 0.76, 1.0);
              vec3 cViolet = vec3(0.58, 0.38, 1.0);
              vec3 cGold = vec3(1.0, 0.82, 0.42);
              vec3 col = mix(cBlue, cViolet, smoothstep(0.15, 0.88, r));
              col = mix(col, cGold, exp(-r * r * 6.5) * (0.22 + uOpen * 0.34));
              gl_FragColor = vec4(col, alpha);
            }
          `,
        }),
      );
      const causticPlane = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(6.4, 4.4)),
        causticMat,
      );
      causticPlane.rotation.x = -Math.PI / 2;
      causticPlane.position.y = 0.005;
      groundGroup.add(causticPlane);

      // -----------------------------------------------------------------------
      // Composite Photorealistic 3D Magical Book Assembly
      // -----------------------------------------------------------------------
      const bookRoot = new THREE.Group();
      scene.add(bookRoot);

      // Shifts smoothly from x = -BOOK_W/2 (closed, centered) to x = 0 (open, centered)
      const bookPivot = new THREE.Group();
      bookPivot.position.x = -BOOK_W * 0.5;
      bookRoot.add(bookPivot);

      const hitTargets: THREE.Object3D[] = [];
      const hitProxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
      const cornerGeo = trackGeo(createCornerBracketGeometry(0.28, 0.068, 0.022));
      const rivetGeo = trackGeo(new THREE.SphereGeometry(0.015, 10, 8));
      const smallStudGeo = trackGeo(new THREE.SphereGeometry(0.011, 8, 8));

      // --- A. BACK COVER PIVOT (Right board when open, bottom board when closed) ---
      const backCoverPivot = new THREE.Group();
      bookPivot.add(backCoverPivot);

      const boardGeo = trackGeo(new THREE.BoxGeometry(BOOK_W, COVER_H, BOOK_D));
      const backBoardMats = [
        leatherEdgeMat,
        leatherEdgeMat,
        endpaperMat, // +Y inner marbled endpaper (visible around right page overhang)
        backCoverMat, // -Y outer back cover
        leatherEdgeMat,
        leatherEdgeMat,
      ];
      const backCoverMesh = new THREE.Mesh(boardGeo, backBoardMats);
      backCoverMesh.position.set(BOOK_W * 0.5, -COVER_H * 0.5, 0);
      backCoverMesh.receiveShadow = shadowsEnabled;
      backCoverMesh.castShadow = shadowsEnabled;
      backCoverPivot.add(backCoverMesh);
      const rightHitProxy = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(BOOK_W + 0.08, CLOSED_STACK_H + COVER_H * 2, BOOK_D + 0.04)),
        hitProxyMat,
      );
      rightHitProxy.position.set(BOOK_W * 0.5, CLOSED_STACK_H * 0.5, 0);
      backCoverPivot.add(rightHitProxy);
      hitTargets.push(rightHitProxy);

      // Outer right-edge gilded trim strip & 2 outer corner guards on back cover
      const edgeTrimGeo = trackGeo(new THREE.BoxGeometry(0.022, COVER_H + 0.014, BOOK_D * 0.94));
      const backTrim = new THREE.Mesh(edgeTrimGeo, brassAntiqueMat);
      backTrim.position.set(BOOK_W + 0.004, -COVER_H * 0.5, 0);
      backCoverPivot.add(backTrim);

      for (const zSign of [-1, 1] as const) {
        const cg = new THREE.Mesh(cornerGeo, goldMat);
        cg.position.set(BOOK_W + 0.006, 0.008, zSign * (BOOK_D * 0.5 + 0.006));
        cg.rotation.y = zSign === -1 ? Math.PI : Math.PI * 0.5;
        backCoverPivot.add(cg);

        const cap = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.11, COVER_H + 0.02, 0.11)),
          goldMat,
        );
        cap.position.set(
          BOOK_W - 0.042,
          -COVER_H * 0.5,
          zSign * (BOOK_D * 0.5 - 0.042),
        );
        backCoverPivot.add(cap);
      }

      // --- B. DYNAMIC ARTICULATED LEATHER SPINE SHELL & GOLD RIBS ---
      const spineGroup = new THREE.Group();
      bookPivot.add(spineGroup);

      const spineRadius = CLOSED_STACK_H * 0.5 + COVER_H * 0.88;
      const spineGeo = trackGeo(
        new THREE.CylinderGeometry(
          spineRadius,
          spineRadius,
          BOOK_D + 0.02,
          24,
          1,
          false,
          Math.PI * 0.5,
          Math.PI,
        ),
      );
      spineGeo.rotateX(Math.PI / 2);
      spineGeo.rotateZ(Math.PI / 2);
      const spineShell = new THREE.Mesh(spineGeo, leatherEdgeMat);
      spineShell.castShadow = shadowsEnabled;
      spineShell.receiveShadow = shadowsEnabled;
      spineGroup.add(spineShell);

      // 6 sculpted raised antique 24K gold binding ribs wrapping spine exterior
      const ribGeo = trackGeo(
        new THREE.TorusGeometry(spineRadius + 0.008, 0.017, 10, 26, Math.PI),
      );
      ribGeo.rotateZ(Math.PI * 0.5);
      const ribZs = [-1.18, -0.72, -0.24, 0.24, 0.72, 1.18];
      for (const rz of ribZs) {
        const rib = new THREE.Mesh(ribGeo, goldMat);
        rib.position.z = rz;
        spineGroup.add(rib);
      }

      // Delicate antique-gold spine bay medallions centered between binding ribs
      const spineBossGeo = trackGeo(new THREE.OctahedronGeometry(0.028, 0));
      for (const mz of [-0.95, -0.48, 0, 0.48, 0.95]) {
        const boss = new THREE.Mesh(spineBossGeo, mz === 0 ? cyanGemMat : brassAntiqueMat);
        boss.scale.set(0.32, 0.72, 1.15);
        boss.position.set(-spineRadius - 0.004, 0, mz);
        spineGroup.add(boss);
      }

      // Subtle gilded end-cap rims framing top and bottom of leather spine
      const endRimGeo = trackGeo(
        new THREE.TorusGeometry(spineRadius + 0.006, 0.011, 8, 26, Math.PI),
      );
      endRimGeo.rotateZ(Math.PI * 0.5);
      for (const ez of [-BOOK_D * 0.5 - 0.002, BOOK_D * 0.5 + 0.002]) {
        const rim = new THREE.Mesh(endRimGeo, brassAntiqueMat);
        rim.position.z = ez;
        spineGroup.add(rim);
      }

      // Twin decorative woven silk-and-gold endbands (headband & tailband)
      const bandGeo = trackGeo(
        new THREE.TorusGeometry(spineRadius - 0.015, 0.024, 8, 18, Math.PI),
      );
      bandGeo.rotateZ(Math.PI * 0.5);
      const bandMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3ac8ff,
          roughness: 0.55,
          metalness: 0.38,
          emissive: 0x0a3b7a,
          emissiveIntensity: 0.16,
        }),
      );
      for (const bz of [-PAGE_D * 0.5 + 0.01, PAGE_D * 0.5 - 0.01]) {
        const band = new THREE.Mesh(bandGeo, bandMat);
        band.position.z = bz;
        spineGroup.add(band);
      }

      // --- C. TWIN FLOWING SATIN BOOKMARK RIBBONS WITH GOLD CHARMS (GPU Wave) ---
      const ribbonDefs = [
        { x: -0.04, col: 0x26c6ff, em: 0x0c4c88, phase: 0.0, len: 0.88 },
        { x: 0.08, col: 0x9b6bff, em: 0x3b187a, phase: 1.7, len: 0.76 },
      ];
      const ribbons: Array<{
        mesh: THREE.Mesh;
        timeUniform: { value: number };
        charm: THREE.Mesh;
        phase: number;
        len: number;
      }> = [];
      const charmGeo = trackGeo(new THREE.OctahedronGeometry(0.036, 0));
      for (const rd of ribbonDefs) {
        const rGeo = trackGeo(new THREE.PlaneGeometry(0.072, rd.len, 2, 14));
        rGeo.rotateX(-Math.PI / 2);
        rGeo.translate(0, 0, rd.len * 0.5);
        const timeUniform = { value: 0 };
        const rMat = trackMat(
          new THREE.MeshPhysicalMaterial({
            color: rd.col,
            emissive: rd.em,
            emissiveIntensity: 0.36,
            roughness: 0.34,
            metalness: 0.14,
            sheen: 0.8,
            sheenColor: new THREE.Color(0xe6f8ff),
            side: THREE.DoubleSide,
          }),
        );
        const rbPhase = rd.phase;
        const rbLen = rd.len;
        rMat.onBeforeCompile = (shader) => {
          shader.uniforms.uRibbonTime = timeUniform;
          shader.uniforms.uRibbonPhase = { value: rbPhase };
          shader.uniforms.uRibbonLen = { value: rbLen };
          shader.vertexShader =
            `uniform float uRibbonTime;\nuniform float uRibbonPhase;\nuniform float uRibbonLen;\n` +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
              float rT = clamp(transformed.z / uRibbonLen, 0.0, 1.0);
              float swayX = sin(uRibbonTime * 1.35 + uRibbonPhase + rT * 3.1) * 0.08 * rT * rT;
              float droopY = -pow(rT, 1.5) * 0.32 + cos(uRibbonTime * 1.6 + uRibbonPhase + rT * 2.4) * 0.025 * rT;
              transformed.x += swayX;
              transformed.y += droopY;`,
            );
        };
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.position.set(rd.x, 0.02, PAGE_D * 0.5 - 0.08);
        bookPivot.add(rMesh);

        const charm = new THREE.Mesh(charmGeo, goldMat);
        charm.scale.set(0.8, 0.45, 1.35);
        bookPivot.add(charm);
        ribbons.push({ mesh: rMesh, timeUniform, charm, phase: rd.phase, len: rd.len });
      }

      // --- D. MORPHABLE RIGHT & LEFT PAGE STACKS ---
      const rightBlock = createMorphablePageBlockGeometry('right');
      trackGeo(rightBlock.geo);
      updateMorphablePageBlock(
        rightBlock.geo,
        rightBlock.uArr,
        rightBlock.yFracArr,
        rightBlock.zArr,
        CLOSED_STACK_H,
        0,
      );
      const rightBlockMats = [
        pageEdgeMat, // +X fore-edge
        pageEdgeMat, // -X spine
        rightPageMat, // +Y top illuminated parchment page
        pageEdgeMat,
        pageEdgeMat, // +Z bottom edge
        pageEdgeMat, // -Z top edge
      ];
      const rightPageMesh = new THREE.Mesh(rightBlock.geo, rightBlockMats);
      rightPageMesh.receiveShadow = shadowsEnabled;
      rightPageMesh.castShadow = shadowsEnabled;
      backCoverPivot.add(rightPageMesh);

      // Subtle glowing magic fore-edge seam visible when book is closed
      const magicSeamMat = trackMat(createMagicSeamMaterial());
      const seamFrontGeo = trackGeo(new THREE.PlaneGeometry(PAGE_D * 0.92, CLOSED_STACK_H * 0.58));
      const seamFront = new THREE.Mesh(seamFrontGeo, magicSeamMat);
      seamFront.position.set(PAGE_W + 0.008, CLOSED_STACK_H * 0.5, 0);
      seamFront.rotation.y = Math.PI * 0.5;
      backCoverPivot.add(seamFront);

      const seamBottom = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(PAGE_W * 0.88, CLOSED_STACK_H * 0.52)),
        magicSeamMat,
      );
      seamBottom.position.set(PAGE_W * 0.5, CLOSED_STACK_H * 0.5, PAGE_D * 0.5 + 0.008);
      backCoverPivot.add(seamBottom);

      // Left page stack container (emerges & thickens as front cover opens past spine)
      const leftPageGroup = new THREE.Group();
      leftPageGroup.rotation.z = 0.075;
      leftPageGroup.visible = false;
      bookPivot.add(leftPageGroup);

      const leftBlock = createMorphablePageBlockGeometry('left');
      trackGeo(leftBlock.geo);
      const leftBlockMats = [
        pageEdgeMat,
        pageEdgeMat,
        leftPageMat, // +Y top illuminated left parchment page
        pageEdgeMat,
        pageEdgeMat,
        pageEdgeMat,
      ];
      const leftPageMesh = new THREE.Mesh(leftBlock.geo, leftBlockMats);
      leftPageMesh.receiveShadow = shadowsEnabled;
      leftPageMesh.castShadow = shadowsEnabled;
      leftPageGroup.add(leftPageMesh);

      // Dynamic soft cast-shadow GLSL sheets hugging top of right & left page stacks
      const buildShadowOverlayGeo = (side: 'left' | 'right') => {
        const g = trackGeo(new THREE.PlaneGeometry(PAGE_W * 0.996, PAGE_D * 0.994, 24, 8));
        g.rotateX(-Math.PI / 2);
        g.translate(side === 'right' ? PAGE_W * 0.498 : -PAGE_W * 0.498, 0, 0);
        const pos = g.attributes.position;
        const uArr = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) {
          uArr[i] = THREE.MathUtils.clamp(Math.abs(pos.getX(i)) / (PAGE_W * 0.996), 0, 1);
        }
        return { g, uArr };
      };
      const syncOverlayArch = (
        g: THREE.PlaneGeometry,
        uArr: Float32Array,
        stackH: number,
        archAmt: number,
        yOffset = 0.0055,
      ) => {
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          pos.setY(i, pageArchY(uArr[i], stackH, archAmt) + yOffset);
        }
        pos.needsUpdate = true;
      };

      // Gradual spine-to-edge parchment ink reveal veils (hide completely once opened)
      const rightRevealGeoData = buildShadowOverlayGeo('right');
      const rightRevealMat = trackMat(createInkRevealVeilMaterial('right'));
      const rightRevealMesh = new THREE.Mesh(rightRevealGeoData.g, rightRevealMat);
      rightRevealMesh.renderOrder = 1;
      backCoverPivot.add(rightRevealMesh);

      const leftRevealGeoData = buildShadowOverlayGeo('left');
      const leftRevealMat = trackMat(createInkRevealVeilMaterial('left'));
      const leftRevealMesh = new THREE.Mesh(leftRevealGeoData.g, leftRevealMat);
      leftRevealMesh.renderOrder = 1;
      leftPageGroup.add(leftRevealMesh);

      const rightShadowGeoData = buildShadowOverlayGeo('right');
      const rightShadowMat = trackMat(createPageShadowOverlayMaterial('right'));
      const rightShadowMesh = new THREE.Mesh(rightShadowGeoData.g, rightShadowMat);
      rightShadowMesh.renderOrder = 2;
      backCoverPivot.add(rightShadowMesh);

      const leftShadowGeoData = buildShadowOverlayGeo('left');
      const leftShadowMat = trackMat(createPageShadowOverlayMaterial('left'));
      const leftShadowMesh = new THREE.Mesh(leftShadowGeoData.g, leftShadowMat);
      leftShadowMesh.renderOrder = 2;
      leftPageGroup.add(leftShadowMesh);

      // --- E. FRONT COVER PIVOT WITH SCULPTED 3D ORNAMENTS & UNLATCHING CLASPS ---
      const frontCoverPivot = new THREE.Group();
      frontCoverPivot.position.set(0, CLOSED_STACK_H, 0);
      bookPivot.add(frontCoverPivot);

      const frontBoardMats = [
        leatherEdgeMat,
        leatherEdgeMat,
        frontCoverMat, // +Y outer embossed sapphire leather & DREAM DIARY title
        endpaperMat, // -Y inner marbled endpaper (faces UP when open!)
        leatherEdgeMat,
        leatherEdgeMat,
      ];
      const frontCoverMesh = new THREE.Mesh(boardGeo, frontBoardMats);
      frontCoverMesh.position.set(BOOK_W * 0.5, COVER_H * 0.5, 0);
      frontCoverMesh.castShadow = shadowsEnabled;
      frontCoverMesh.receiveShadow = shadowsEnabled;
      frontCoverPivot.add(frontCoverMesh);
      const frontHitProxy = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(BOOK_W + 0.08, COVER_H * 3, BOOK_D + 0.04)),
        hitProxyMat,
      );
      frontHitProxy.position.set(BOOK_W * 0.5, COVER_H * 0.5, 0);
      frontCoverPivot.add(frontHitProxy);
      hitTargets.push(frontHitProxy);

      // Outer fore-edge gold trim bar on front cover
      const frontTrim = new THREE.Mesh(edgeTrimGeo, brassAntiqueMat);
      frontTrim.position.set(BOOK_W + 0.004, COVER_H * 0.5, 0);
      frontCoverPivot.add(frontTrim);

      // 4 sculpted 24K gold beveled corner guards + brass dome rivets on front cover
      const cornerConfigs = [
        { x: -0.006, z: -BOOK_D * 0.5 - 0.006, ry: -Math.PI * 0.5, rx: 0.08, rz: 0.08 },
        { x: BOOK_W + 0.006, z: -BOOK_D * 0.5 - 0.006, ry: Math.PI, rx: -0.08, rz: 0.08 },
        { x: BOOK_W + 0.006, z: BOOK_D * 0.5 + 0.006, ry: Math.PI * 0.5, rx: -0.08, rz: -0.08 },
        { x: -0.006, z: BOOK_D * 0.5 + 0.006, ry: 0, rx: 0.08, rz: -0.08 },
      ];
      for (const cc of cornerConfigs) {
        const bracket = new THREE.Mesh(cornerGeo, goldMat);
        bracket.position.set(cc.x, COVER_H + 0.022, cc.z);
        bracket.rotation.y = cc.ry;
        bracket.castShadow = shadowsEnabled;
        frontCoverPivot.add(bracket);

        const rivet = new THREE.Mesh(rivetGeo, goldMat);
        rivet.position.set(cc.x + cc.rx, COVER_H + 0.028, cc.z + cc.rz);
        frontCoverPivot.add(rivet);
      }

      // Wrap-around antique-gold metal side caps on front outer corners for realistic bound thickness
      const frontCapGeo = trackGeo(new THREE.BoxGeometry(0.11, COVER_H + 0.02, 0.11));
      for (const zSign of [-1, 1] as const) {
        const fCap = new THREE.Mesh(frontCapGeo, goldMat);
        fCap.position.set(
          BOOK_W - 0.042,
          COVER_H * 0.5,
          zSign * (BOOK_D * 0.5 - 0.042),
        );
        frontCoverPivot.add(fCap);
      }

      // Slender raised antique-gold outer molding frame matching the cover border
      const moldH = 0.011;
      const moldT = 0.016;
      const moldMarginX = 0.14;
      const moldMarginZ = 0.14;
      const topRail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(BOOK_W - moldMarginX * 2, moldH, moldT)),
        goldMat,
      );
      topRail.position.set(BOOK_W * 0.5, COVER_H + moldH * 0.45, -BOOK_D * 0.5 + moldMarginZ);
      frontCoverPivot.add(topRail);

      const botRail = topRail.clone();
      botRail.position.z = BOOK_D * 0.5 - moldMarginZ;
      frontCoverPivot.add(botRail);

      const leftRail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(moldT, moldH, BOOK_D - moldMarginZ * 2)),
        goldMat,
      );
      leftRail.position.set(moldMarginX, COVER_H + moldH * 0.45, 0);
      frontCoverPivot.add(leftRail);

      const rightRail = leftRail.clone();
      rightRail.position.x = BOOK_W - moldMarginX;
      frontCoverPivot.add(rightRail);

      // 3D raised celestial astrolabe medallion bezel aligned directly with cover canvas (256, 244, scale 0.78)
      const medScale = 0.78;
      const medCenterX = BOOK_W * 0.5;
      const medCenterZ = (244 / 680 - 0.5) * BOOK_D;
      const medOuterR = ((120 * medScale) / 512) * BOOK_W;
      const medInnerR = ((102 * medScale) / 512) * BOOK_W;

      const outerBezel = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(medOuterR, 0.0135, 12, 64)),
        goldMat,
      );
      outerBezel.rotation.x = Math.PI * 0.5;
      outerBezel.scale.set(1, 1, 0.65);
      outerBezel.position.set(medCenterX, COVER_H + 0.008, medCenterZ);
      outerBezel.castShadow = shadowsEnabled;
      frontCoverPivot.add(outerBezel);

      const innerBezel = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(medInnerR, 0.0075, 10, 56)),
        brassAntiqueMat,
      );
      innerBezel.rotation.x = Math.PI * 0.5;
      innerBezel.scale.set(1, 1, 0.65);
      innerBezel.position.set(medCenterX, COVER_H + 0.006, medCenterZ);
      frontCoverPivot.add(innerBezel);

      // 12 micro golden astrolabe studs orbiting the bezel
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const isCard = i % 3 === 0;
        const r = (medOuterR + medInnerR) * 0.5;
        const stud = new THREE.Mesh(isCard ? rivetGeo : smallStudGeo, isCard ? cyanGemMat : goldMat);
        stud.scale.set(0.86, 0.52, 0.86);
        stud.position.set(
          medCenterX + Math.cos(a) * r,
          COVER_H + (isCard ? 0.013 : 0.009),
          medCenterZ + Math.sin(a) * r,
        );
        frontCoverPivot.add(stud);
      }

      // Luminous faceted 3D cyan star crystal inlaid at exact cover star coordinate
      const starGemX = ((256 + 34 * medScale) / 512) * BOOK_W;
      const starGemZ = ((244 - 8 * medScale) / 680 - 0.5) * BOOK_D;
      const starGemGeo = trackGeo(new THREE.OctahedronGeometry(0.068 * medScale, 0));
      const starGem = new THREE.Mesh(starGemGeo, cyanGemMat);
      starGem.scale.set(1.0, 0.34, 1.0);
      starGem.position.set(starGemX, COVER_H + 0.015, starGemZ);
      frontCoverPivot.add(starGem);

      // 3D crescent collar bezel glowing gently around the cyan crystal moon
      const crescentCurve = new THREE.Shape();
      crescentCurve.absarc(-0.042, 0, 0.228, 0.34, Math.PI * 2 - 0.34, false);
      crescentCurve.absarc(0.065, 0, 0.178, Math.PI * 2 - 0.48, 0.48, true);
      crescentCurve.closePath();
      const crescentGeo = trackGeo(
        new THREE.ExtrudeGeometry(crescentCurve, {
          depth: 0.012,
          bevelEnabled: true,
          bevelThickness: 0.005,
          bevelSize: 0.004,
          bevelSegments: 2,
          curveSegments: 28,
        }),
      );
      crescentGeo.rotateX(Math.PI * 0.5);
      const crescentMesh = new THREE.Mesh(crescentGeo, cyanGemMat);
      crescentMesh.scale.set(medScale, 1, medScale);
      crescentMesh.position.set(medCenterX, COVER_H + 0.016, medCenterZ);
      frontCoverPivot.add(crescentMesh);

      // 4 amethyst-violet cabochon midpoint border gems aligned to exact cover ornament coords
      const cabGeo = trackGeo(new THREE.SphereGeometry(0.036, 14, 10));
      const cabSettingGeo = trackGeo(new THREE.TorusGeometry(0.042, 0.009, 8, 20));
      const midGems = [
        [(256 / 512) * BOOK_W, (36 / 680 - 0.5) * BOOK_D],
        [(256 / 512) * BOOK_W, (644 / 680 - 0.5) * BOOK_D],
        [(36 / 512) * BOOK_W, 0],
        [(476 / 512) * BOOK_W, 0],
      ];
      for (const [gx, gz] of midGems) {
        const setting = new THREE.Mesh(cabSettingGeo, goldMat);
        setting.rotation.x = Math.PI * 0.5;
        setting.position.set(gx, COVER_H + 0.011, gz);
        frontCoverPivot.add(setting);
        const gem = new THREE.Mesh(cabGeo, violetGemMat);
        gem.scale.set(1, 0.48, 1);
        gem.position.set(gx, COVER_H + 0.015, gz);
        frontCoverPivot.add(gem);
      }

      // Dedicated ultra-sharp flush-mounted DREAM DIARY embossed title plaque (x: 78..434, y: 402..574)
      const plaqueW = (356 / 512) * BOOK_W;
      const plaqueD = (172 / 680) * BOOK_D;
      const plaqueCenterZ = (488 / 680 - 0.5) * BOOK_D;
      const titlePlaqueMesh = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(plaqueW, plaqueD)),
        titlePlaqueMat,
      );
      titlePlaqueMesh.rotation.x = -Math.PI * 0.5;
      titlePlaqueMesh.position.set(BOOK_W * 0.5, COVER_H + 0.0045, plaqueCenterZ);
      titlePlaqueMesh.castShadow = false;
      titlePlaqueMesh.receiveShadow = false; // prevents butterfly shadows from obscuring title text
      frontCoverPivot.add(titlePlaqueMesh);

      // Slender raised 3D antique-gold molding frame seamlessly wrapping the nameplate perimeter
      const pFrameW = (364 / 512) * BOOK_W;
      const pFrameD = (180 / 680) * BOOK_D;
      const pBarH = 0.01;
      const pBarT = 0.015;
      const pTopBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(pFrameW + pBarT, pBarH, pBarT)),
        goldMat,
      );
      pTopBar.position.set(BOOK_W * 0.5, COVER_H + pBarH * 0.48, plaqueCenterZ - pFrameD * 0.5);
      frontCoverPivot.add(pTopBar);

      const pBotBar = pTopBar.clone();
      pBotBar.position.z = plaqueCenterZ + pFrameD * 0.5;
      frontCoverPivot.add(pBotBar);

      const pLeftBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(pBarT, pBarH, pFrameD)),
        goldMat,
      );
      pLeftBar.position.set(BOOK_W * 0.5 - pFrameW * 0.5, COVER_H + pBarH * 0.48, plaqueCenterZ);
      frontCoverPivot.add(pLeftBar);

      const pRightBar = pLeftBar.clone();
      pRightBar.position.x = BOOK_W * 0.5 + pFrameW * 0.5;
      frontCoverPivot.add(pRightBar);

      // 4 subtle brass corner dome pins seated strictly on the outer frame corners
      const plaqueCorners = [
        [BOOK_W * 0.5 - pFrameW * 0.5, plaqueCenterZ - pFrameD * 0.5],
        [BOOK_W * 0.5 + pFrameW * 0.5, plaqueCenterZ - pFrameD * 0.5],
        [BOOK_W * 0.5 - pFrameW * 0.5, plaqueCenterZ + pFrameD * 0.5],
        [BOOK_W * 0.5 + pFrameW * 0.5, plaqueCenterZ + pFrameD * 0.5],
      ];
      for (const [px, pz] of plaqueCorners) {
        const pin = new THREE.Mesh(smallStudGeo, goldMat);
        pin.scale.set(1.05, 0.62, 1.05);
        pin.position.set(px, COVER_H + 0.011, pz);
        frontCoverPivot.add(pin);
      }

      // --- F. TWO ARTICULATED BRASS FORE-EDGE CLASPS THAT UNLATCH ON OPEN ---
      const claspPivots: THREE.Group[] = [];
      const claspZs = [-0.74, 0.74];
      const plateGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.022, 0.21));
      const strapGeo = trackGeo(new THREE.BoxGeometry(0.036, CLOSED_STACK_H + COVER_H * 1.15, 0.13));
      const hookGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.036, 0.13));
      const catchGeo = trackGeo(new THREE.BoxGeometry(0.13, 0.028, 0.18));

      for (const cz of claspZs) {
        // Stationary gilded anchor plate on front cover edge
        const anchorPlate = new THREE.Mesh(plateGeo, brassAntiqueMat);
        anchorPlate.position.set(BOOK_W - 0.075, COVER_H + 0.011, cz);
        frontCoverPivot.add(anchorPlate);

        const claspPin = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.19, 10)),
          goldMat,
        );
        claspPin.rotation.x = Math.PI * 0.5;
        claspPin.position.set(BOOK_W + 0.012, COVER_H * 0.75, cz);
        frontCoverPivot.add(claspPin);

        // Hinged strap that unhooks and swings outward when opening begins
        const cPivot = new THREE.Group();
        cPivot.position.set(BOOK_W + 0.016, COVER_H * 0.75, cz);
        const strap = new THREE.Mesh(strapGeo, goldMat);
        strap.position.set(0.016, -(CLOSED_STACK_H + COVER_H * 1.1) * 0.5, 0);
        cPivot.add(strap);

        const hook = new THREE.Mesh(hookGeo, goldMat);
        hook.position.set(-0.018, -(CLOSED_STACK_H + COVER_H * 1.1), 0);
        cPivot.add(hook);

        const claspGem = new THREE.Mesh(rivetGeo, cyanGemMat);
        claspGem.position.set(0.036, -(CLOSED_STACK_H + COVER_H) * 0.45, 0);
        cPivot.add(claspGem);

        frontCoverPivot.add(cPivot);
        claspPivots.push(cPivot);

        // Matching catch buckle on back cover outer bottom edge
        const catchPlate = new THREE.Mesh(catchGeo, brassAntiqueMat);
        catchPlate.position.set(BOOK_W - 0.04, -COVER_H - 0.004, cz);
        backCoverPivot.add(catchPlate);
      }

      // --- G. 3 DYNAMIC PHYSICALLY BENDING TURNING PAGE SLOTS ---
      const turningSlots: TurningPageSlot[] = [];
      for (let i = 0; i < 3; i++) {
        const { geo, baseU, baseV } = createTurningPagePlane(
          isSoft ? 18 : 28,
          isSoft ? 10 : 16,
        );
        trackGeo(geo);
        const mesh = new THREE.Mesh(geo, turningPageMat);
        mesh.visible = false;
        mesh.castShadow = shadowsEnabled;
        mesh.receiveShadow = shadowsEnabled;
        mesh.renderOrder = 3 + i;
        bookPivot.add(mesh);
        turningSlots.push({
          mesh,
          geo,
          baseU,
          baseV,
          active: false,
          progress: 0,
          duration: 1.12,
          swapMidpoint: false,
          didSwap: false,
          direction: 1,
        });
      }

      // Subtle resting loose parchment sheet gently lifting & breathing when open
      const breathPageData = createTurningPagePlane(18, 10);
      trackGeo(breathPageData.geo);
      const breathPageMesh = new THREE.Mesh(breathPageData.geo, turningPageMat);
      breathPageMesh.visible = false;
      breathPageMesh.renderOrder = 2;
      bookPivot.add(breathPageMesh);

      // --- H. LUMINOUS VOLUMETRIC AURORA LIGHT RAYS (reveal as book opens) ---
      const rayGroup = new THREE.Group();
      rayGroup.position.set(0, 0.2, 0);
      bookRoot.add(rayGroup);

      const rayConfigs = [
        { w: 3.1, h: 3.5, ry: 0.0, rx: -0.06, phase: 0.2, tint: 0x8d6bff },
        { w: 2.5, h: 3.8, ry: 0.42, rx: 0.04, phase: 2.1, tint: 0x52dcff },
        { w: 2.7, h: 3.2, ry: -0.45, rx: -0.05, phase: 4.0, tint: 0xc28cff },
      ];
      const rayMats: THREE.ShaderMaterial[] = [];
      for (const rc of rayConfigs) {
        const rMat = trackMat(
          createVolumetricRayMaterial(rc.phase, new THREE.Color(rc.tint)),
        );
        const rGeo = trackGeo(new THREE.PlaneGeometry(rc.w, rc.h, 1, 1));
        rGeo.translate(0, rc.h * 0.5, 0);
        const mesh = new THREE.Mesh(rGeo, rMat);
        mesh.rotation.set(rc.rx, rc.ry, 0);
        mesh.renderOrder = 5;
        rayGroup.add(mesh);
        rayMats.push(rMat);
      }

      // Subtle warm-cyan glow sprite nestled above the open spine gutter
      const coreGlowMat = trackMat(
        new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: 0x74ecff,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const coreGlow = new THREE.Sprite(coreGlowMat);
      coreGlow.position.set(0, 0.46, 0);
      coreGlow.scale.set(1.9, 1.05, 1);
      bookRoot.add(coreGlow);

      // -----------------------------------------------------------------------
      // Rising Magical Stardust & Golden Sparkle Particles (GPU Shader)
      // -----------------------------------------------------------------------
      const pCount = isSoft ? 40 : tier === 'mobile' ? 60 : 108;
      const pSeed = new Float32Array(pCount * 4); // x0, z0, speed, phase
      const pSize = new Float32Array(pCount);
      const pColor = new Float32Array(pCount * 3);
      const pPos = new Float32Array(pCount * 3);

      const sparklePalette = [
        new THREE.Color(0x6cf2ff), // cyan
        new THREE.Color(0x3ba8ff), // electric blue
        new THREE.Color(0xb288ff), // violet
        new THREE.Color(0xd8b8ff), // lavender
        new THREE.Color(0xffe28a), // warm star gold
      ];
      for (let i = 0; i < pCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.pow(Math.random(), 0.72) * 2.55;
        pSeed[i * 4 + 0] = Math.cos(ang) * rad;
        pSeed[i * 4 + 1] = Math.sin(ang) * rad * 0.72;
        pSeed[i * 4 + 2] = 0.24 + Math.random() * 0.48;
        pSeed[i * 4 + 3] = Math.random();
        pSize[i] = 7 + Math.random() * 12;
        const c = sparklePalette[i % sparklePalette.length];
        pColor[i * 3 + 0] = c.r;
        pColor[i * 3 + 1] = c.g;
        pColor[i * 3 + 2] = c.b;
      }

      const ptGeo = trackGeo(new THREE.BufferGeometry());
      ptGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      ptGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 4));
      ptGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
      ptGeo.setAttribute('aColor', new THREE.BufferAttribute(pColor, 3));

      const ptMat = trackMat(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: renderer.getPixelRatio() },
            uOpen: { value: 0 },
            uBurst: { value: 0 },
          },
          vertexShader: /* glsl */ `
            attribute vec4 aSeed;
            attribute float aSize;
            attribute vec3 aColor;
            uniform float uTime;
            uniform float uPixelRatio;
            uniform float uOpen;
            uniform float uBurst;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
              float life = fract(aSeed.w + uTime * aSeed.z * (0.28 + uBurst * 0.16));
              float spread = mix(0.72, 1.24, uOpen);
              float swirl = uTime * 0.42 + aSeed.w * 6.2831;
              vec3 p = vec3(
                aSeed.x * spread + sin(swirl + life * 3.0) * 0.18,
                -0.06 + life * (2.5 + uOpen * 1.05 + uBurst * 0.42),
                aSeed.y * spread + cos(swirl * 0.85 + life * 2.4) * 0.16
              );
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_Position = projectionMatrix * mv;
              float env = smoothstep(0.0, 0.18, life) * smoothstep(1.0, 0.62, life);
              float twinkle = 0.76 + 0.24 * sin(uTime * 2.1 + aSeed.w * 37.0);
              // Keep closed cover DREAM DIARY title zone uncluttered by drifting foreground sparkles
              vec2 plaqueDist = (p.xz - vec2(0.0, 0.62)) / vec2(0.95, 0.62);
              float outPlaque = smoothstep(0.65, 1.35, length(plaqueDist));
              float clearHeight = smoothstep(0.95, 1.85, p.y);
              float titleClear = mix(max(outPlaque, clearHeight), 1.0, smoothstep(0.14, 0.62, uOpen));
              vAlpha = env * twinkle * titleClear * (0.15 + uOpen * 0.24 + uBurst * 0.18);
              vColor = aColor;
              gl_PointSize = aSize * uPixelRatio * (0.7 + 0.48 * env) * (6.0 / max(1.5, -mv.z));
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv);
              if (d > 0.5) discard;
              float core = exp(-d * d * 24.0);
              float star = exp(-abs(uv.x) * 18.0) * exp(-abs(uv.y) * 5.0)
                         + exp(-abs(uv.y) * 18.0) * exp(-abs(uv.x) * 5.0);
              float glow = clamp(core + star * 0.38, 0.0, 1.0);
              gl_FragColor = vec4(vColor * (0.85 + core * 0.55), glow * vAlpha);
            }
          `,
        }),
      );
      const particles = new THREE.Points(ptGeo, ptMat);
      particles.frustumCulled = false;
      particles.renderOrder = 6;
      bookRoot.add(particles);

      // -----------------------------------------------------------------------
      // 9 Ultra-Realistic 3D Butterflies Across 3 Depth Layers
      // (Pure magical blue, cyan, sapphire, violet, purple & aurora palette)
      // Mid-plane butterflies cast real scalloped wing shadows onto the book!
      // -----------------------------------------------------------------------
      const bfShared = createButterflySharedAssets(isSoft, 0.36, maxAniso);
      const orbitSpecs: Array<{
        variant: ButterflyVariant;
        layer: 'far' | 'mid' | 'near';
        rx: number;
        rz: number;
        baseY: number;
        yAmp: number;
        speed: number;
        phase: number;
        scale: number;
        fig8: number;
        flapRate: number;
        castShadow: boolean;
      }> = [
        // Mid-plane heroes orbiting near book & casting true scalloped shadows
        { variant: 'cyan', layer: 'mid', rx: 1.55, rz: 1.18, baseY: 1.18, yAmp: 0.32, speed: 0.44, phase: 0.3, scale: 0.72, fig8: 1.0, flapRate: 8.2, castShadow: true },
        { variant: 'violet', layer: 'mid', rx: 1.88, rz: 1.32, baseY: 1.38, yAmp: 0.36, speed: -0.39, phase: 2.1, scale: 0.68, fig8: 0.5, flapRate: 7.6, castShadow: true },
        { variant: 'electric', layer: 'mid', rx: 1.24, rz: 0.96, baseY: 1.02, yAmp: 0.26, speed: 0.52, phase: 4.1, scale: 0.6, fig8: 1.0, flapRate: 9.0, castShadow: true },
        { variant: 'aurora', layer: 'mid', rx: 2.15, rz: 1.48, baseY: 1.62, yAmp: 0.4, speed: 0.35, phase: 5.2, scale: 0.74, fig8: 0.0, flapRate: 7.4, castShadow: true },
        // Distant atmospheric backdrop arcs for depth layering
        { variant: 'sapphire', layer: 'far', rx: 3.1, rz: 1.5, baseY: 1.85, yAmp: 0.48, speed: 0.24, phase: 1.1, scale: 0.5, fig8: 0.5, flapRate: 6.9, castShadow: false },
        { variant: 'purple', layer: 'far', rx: 3.35, rz: 1.6, baseY: 1.42, yAmp: 0.42, speed: -0.22, phase: 3.4, scale: 0.52, fig8: 1.0, flapRate: 6.5, castShadow: false },
        { variant: 'violet', layer: 'far', rx: 2.8, rz: 1.4, baseY: 2.18, yAmp: 0.35, speed: 0.27, phase: 4.8, scale: 0.46, fig8: 0.0, flapRate: 7.1, castShadow: false },
        // Near-camera parallax sweepers gliding gracefully across lower edges
        { variant: 'cyan', layer: 'near', rx: 2.75, rz: 1.85, baseY: 0.95, yAmp: 0.38, speed: -0.31, phase: 0.9, scale: 0.86, fig8: 0.5, flapRate: 7.2, castShadow: false },
        { variant: 'purple', layer: 'near', rx: 2.95, rz: 1.75, baseY: 1.28, yAmp: 0.42, speed: 0.29, phase: 3.9, scale: 0.8, fig8: 1.0, flapRate: 7.8, castShadow: false },
      ];

      const activeSpecs =
        isSoft ? orbitSpecs.slice(0, 5) : tier === 'mobile' ? orbitSpecs.slice(0, 6) : orbitSpecs;

      const orbitButterflies: OrbitButterfly[] = activeSpecs.map((sp, i) => {
        const bf = buildRealisticButterfly(bfShared, sp.variant, {
          scale: sp.scale,
          flapRate: sp.flapRate,
          flapPhase: i * 1.47,
          castShadow: sp.castShadow && shadowsEnabled,
          uniqueLighting: true,
        });
        scene.add(bf.group);
        return {
          bf,
          layer: sp.layer,
          rx: sp.rx,
          rz: sp.rz,
          baseY: sp.baseY,
          yAmp: sp.yAmp,
          speed: sp.speed,
          phase: sp.phase,
          fig8: sp.fig8,
          tiltBias: (i % 2 === 0 ? 1 : -1) * 0.08,
          parallaxScale: sp.layer === 'near' ? 0.52 : sp.layer === 'mid' ? 0.2 : -0.14,
        };
      });

      // -----------------------------------------------------------------------
      // Book Interaction State Machine (strict click lock during transitions!)
      // -----------------------------------------------------------------------
      let bookState: BookInteractionState = 'closed';
      let currentChapter = 0;
      let animTime = 0;
      let openAmount = 0; // 0 = closed, 1 = fully open
      let claspAmount = 0; // 0 = latched, 1 = swung outward
      let revealProgress = 0; // 0 = veiled parchment, 1 = crisp illuminated sector spread
      let openCascade1Done = false;
      let openCascade2Done = false;
      let burstEnergy = 0; // rises on open / turn and decays smoothly
      let hoverStrength = 0;
      let isHovered = false;

      const OPEN_DURATION = reducedMotion ? 0.85 : 2.25;
      const CLOSE_DURATION = reducedMotion ? 0.65 : 1.55;
      const TURN_DURATION = reducedMotion ? 0.45 : 1.12;

      const applyChapterTextures = (chapterIdx: number) => {
        const idx = ((chapterIdx % CHAPTER_COUNT) + CHAPTER_COUNT) % CHAPTER_COUNT;
        const lSet = ensureLeftChapter(idx);
        const rSet = ensureRightChapter(idx);
        leftPageMat.map = lSet.map;
        leftPageMat.normalMap = lSet.normalMap;
        leftPageMat.emissiveMap = lSet.emissiveMap;
        leftPageMat.needsUpdate = true;

        rightPageMat.map = rSet.map;
        rightPageMat.normalMap = rSet.normalMap;
        rightPageMat.emissiveMap = rSet.emissiveMap;
        rightPageMat.needsUpdate = true;
      };

      const setBookState = (next: BookInteractionState) => {
        bookState = next;
        callbacksRef.current.onBookStateChange?.(next, currentChapter);
      };

      const launchPageSlot = (
        duration: number,
        swapMidpoint: boolean,
        direction: 1 | -1 = 1,
        chapterPreview?: number,
      ) => {
        const slot = turningSlots.find((s) => !s.active) ?? turningSlots[0];
        slot.active = true;
        slot.progress = 0;
        slot.duration = duration;
        slot.swapMidpoint = swapMidpoint;
        slot.didSwap = false;
        slot.direction = direction;
        slot.mesh.visible = true;
        if (chapterPreview !== undefined) {
          const pSet = ensureRightChapter(chapterPreview % CHAPTER_COUNT);
          turningPageMat.map = pSet.map;
          turningPageMat.normalMap = pSet.normalMap;
          turningPageMat.emissiveMap = pSet.emissiveMap;
          turningPageMat.needsUpdate = true;
        }
      };

      const triggerOpenBook = () => {
        // Strict lock: ignore clicks while already opening, turning, closing, or open
        if (bookState !== 'closed') return;
        animTime = 0;
        revealProgress = 0;
        openCascade1Done = false;
        openCascade2Done = false;
        burstEnergy = 0.45;
        applyChapterTextures(currentChapter);
        setBookState('opening');
        callbacksRef.current.onBookOpenStart?.();
      };

      const triggerTurnPage = () => {
        if (bookState !== 'open') return;
        const nextChap = (currentChapter + 1) % CHAPTER_COUNT;
        launchPageSlot(TURN_DURATION, true, 1, currentChapter);
        // Pre-show the upcoming right page right behind the lifting sheet for true realism!
        const nextRight = ensureRightChapter(nextChap);
        rightPageMat.map = nextRight.map;
        rightPageMat.normalMap = nextRight.normalMap;
        rightPageMat.emissiveMap = nextRight.emissiveMap;
        rightPageMat.needsUpdate = true;

        burstEnergy = Math.max(burstEnergy, 0.52);
        setBookState('turning');
        callbacksRef.current.onPageTurn?.();
      };

      const triggerCloseBook = () => {
        if (bookState !== 'open') return;
        animTime = 0;
        launchPageSlot(CLOSE_DURATION * 0.42, false, -1, currentChapter);
        burstEnergy = Math.max(burstEnergy, 0.28);
        setBookState('closing');
      };

      actionsRef.current = {
        openBook: triggerOpenBook,
        closeBook: triggerCloseBook,
        turnPage: triggerTurnPage,
      };

      // -----------------------------------------------------------------------
      // Pointer Hover, Raycast & Drag-Safe Click / Tap Handling
      // -----------------------------------------------------------------------
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const pointerTarget = new THREE.Vector2(0, 0);
      const pointerSmooth = new THREE.Vector2(0, 0);

      let downX = 0;
      let downY = 0;
      let downTime = 0;
      let pointerActive = false;

      const domEl = renderer.domElement;
      let cachedRect: DOMRect | null = null;
      const invalidateRect = () => {
        cachedRect = null;
      };
      const getRect = () => cachedRect ?? (cachedRect = domEl.getBoundingClientRect());

      const updateNdc = (clientX: number, clientY: number) => {
        const rect = getRect();
        ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const rect = getRect();
        pointerTarget.x = THREE.MathUtils.clamp(
          ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2,
          -1,
          1,
        );
        pointerTarget.y = THREE.MathUtils.clamp(
          -((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2,
          -1,
          1,
        );
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        isHovered = hits.length > 0;
        const clickable = bookState === 'closed' || bookState === 'open';
        domEl.style.cursor =
          isHovered && clickable ? 'pointer' : clickable ? 'pointer' : 'default';
      };

      const onPointerLeave = () => {
        isHovered = false;
        pointerTarget.set(0, 0);
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        pointerActive = true;
        downX = e.clientX;
        downY = e.clientY;
        downTime = performance.now();
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!pointerActive) return;
        pointerActive = false;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        const dtMs = performance.now() - downTime;
        // Ignore vertical scroll drags or slow holds on mobile
        if (dx * dx + dy * dy > 144 || dtMs > 650) return;

        // Generous hit area: accept direct book hit OR centered tap inside stage
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        const nearCenter = Math.abs(ndc.x) < 0.65 && Math.abs(ndc.y) < 0.72;
        if (hits.length === 0 && !nearCenter) return;

        if (bookState === 'closed') {
          triggerOpenBook();
        } else if (bookState === 'open') {
          triggerTurnPage();
        }
      };

      let isMobileScrolling = false;
      let mobileScrollIdleTimer = 0;
      const onScrollInvalidate = () => {
        invalidateRect();
        if (tier !== 'mobile') return;
        if (!isMobileScrolling) {
          isMobileScrolling = true;
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
        window.clearTimeout(mobileScrollIdleTimer);
        mobileScrollIdleTimer = window.setTimeout(() => {
          isMobileScrolling = false;
          if (!disposed && !tabHidden && inViewport && !contextLost) {
            lastTs = performance.now();
            scheduleNext();
          }
        }, 125);
      };

      domEl.addEventListener('pointermove', onPointerMove, { passive: true });
      domEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
      domEl.addEventListener('pointerdown', onPointerDown, { passive: true });
      domEl.addEventListener('pointerup', onPointerUp, { passive: true });
      window.addEventListener('scroll', onScrollInvalidate, { passive: true });

      // Resize observer for crisp responsiveness on desktop, tablet & mobile
      const ro = new ResizeObserver(() => {
        invalidateRect();
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        fitCamera(w, h);
        renderer.setSize(w, h);
        if (composer) composer.setSize(w, h);
        if (bloomPass) bloomPass.resolution.set(w, h);
        ptMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      });
      ro.observe(container);

      // Pause rendering when scrolled off-screen or browser tab is hidden
      let inViewport = true;
      const io = new IntersectionObserver(
        (entries) => {
          const vis = entries[0]?.isIntersecting ?? true;
          if (vis && !inViewport) {
            inViewport = true;
            lastTs = performance.now();
            scheduleNext();
          } else {
            inViewport = vis;
          }
        },
        { threshold: 0.01 },
      );
      io.observe(container);

      let contextLost = false;
      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
      };
      const onContextRestored = () => {
        contextLost = false;
        lastTs = performance.now();
        scheduleNext();
      };
      domEl.addEventListener('webglcontextlost', onContextLost);
      domEl.addEventListener('webglcontextrestored', onContextRestored);

      // Reusable scratch vectors (ZERO allocations inside render loop!)
      const _bfPos = new THREE.Vector3();
      const _bfNext = new THREE.Vector3();
      const _bfPrev = new THREE.Vector3();
      const _vel = new THREE.Vector3();
      const _acc = new THREE.Vector3();
      const _tint = new THREE.Color();
      const _spineWorld = new THREE.Vector3(0, 0.55, 0);

      const evalButterflyPos = (
        ob: OrbitButterfly,
        time: number,
        burstLift: number,
        px: number,
        py: number,
        out: THREE.Vector3,
      ) => {
        const a = time * ob.speed + ob.phase;
        const spreadBoost = 1 + openAmount * 0.14 + burstLift * 0.22;
        const zDepthOffset =
          ob.layer === 'far' ? -2.05 : ob.layer === 'near' ? 1.45 : -0.15;
        const x =
          (Math.cos(a) * ob.rx * spreadBoost + Math.sin(a * 0.5) * 0.28) * bfOrbitScaleX +
          px * ob.parallaxScale;
        const y =
          ob.baseY +
          Math.sin(a * (1.2 + ob.fig8 * 0.65)) * ob.yAmp +
          burstLift * (ob.layer === 'mid' ? 0.52 : 0.24) +
          py * ob.parallaxScale * 0.55;
        const z =
          zDepthOffset +
          Math.sin(a * (1.0 - ob.fig8 * 0.2)) * ob.rz * spreadBoost;
        out.set(x, y, z);
      };

      const orbitBaseScales = orbitButterflies.map((ob) => ob.bf.group.scale.x);
      let appliedBfSizeScale = -1;
      const syncButterflyScales = () => {
        if (Math.abs(appliedBfSizeScale - bfSizeScale) < 0.0001) return;
        appliedBfSizeScale = bfSizeScale;
        for (let i = 0; i < orbitButterflies.length; i++) {
          orbitButterflies[i].bf.group.scale.setScalar(orbitBaseScales[i] * bfSizeScale);
        }
      };
      syncButterflyScales();

      // Cache last morphed values to skip redundant CPU vertex writes when idle
      let lastRightH = -1;
      let lastRightArch = -1;
      let lastLeftH = -1;
      let lastLeftArch = -1;

      let disposed = false;
      let frameId = 0;
      let timerId = 0;
      let tabHidden = document.hidden;
      let lastTs = performance.now();
      let elapsed = 0;

      let fontRefreshTimer = 0;
      let chapterWarmTimer = 0;
      let shadowFrameCount = 0;

      // Quietly pre-render remaining chapters 1 & 2 one page at a time after first paint
      const warmQueue: Array<() => void> = [];
      for (let c = 1; c < CHAPTER_COUNT; c++) {
        const chapterIndex = c;
        warmQueue.push(() => ensureLeftChapter(chapterIndex));
        warmQueue.push(() => ensureRightChapter(chapterIndex));
      }
      const scheduleWarmStep = (delayMs: number) => {
        if (disposed || warmQueue.length === 0) return;
        chapterWarmTimer = window.setTimeout(() => {
          if (disposed) return;
          const next = warmQueue.shift();
          next?.();
          scheduleWarmStep(tier === 'mobile' ? 220 : 90);
        }, delayMs);
      };
      scheduleWarmStep(tier === 'mobile' ? 950 : 380);

      // Explicitly load display fonts used only on WebGL canvases (browsers defer unused @font-face rules)
      if (typeof document !== 'undefined' && 'fonts' in document) {
        const refreshFonts = () => {
          if (disposed) return;

          const tasks: Array<() => void> = [
            () => {
              const prevPlaque = titlePlaquePBR;
              const nextPlaque = createBookTitlePlaquePBRSet(maxAniso);
              titlePlaquePBR = nextPlaque;
              titlePlaqueMat.map = nextPlaque.map;
              titlePlaqueMat.normalMap = nextPlaque.normalMap;
              titlePlaqueMat.roughnessMap = nextPlaque.roughnessMap;
              titlePlaqueMat.metalnessMap = nextPlaque.metalnessMap;
              titlePlaqueMat.emissiveMap = nextPlaque.emissiveMap;
              titlePlaqueMat.needsUpdate = true;
              trackTex(nextPlaque.map);
              trackTex(nextPlaque.normalMap);
              trackTex(nextPlaque.roughnessMap);
              trackTex(nextPlaque.metalnessMap);
              trackTex(nextPlaque.emissiveMap);
              disposeCanvasTexture(prevPlaque.map);
              disposeCanvasTexture(prevPlaque.normalMap);
              disposeCanvasTexture(prevPlaque.roughnessMap);
              disposeCanvasTexture(prevPlaque.metalnessMap);
              disposeCanvasTexture(prevPlaque.emissiveMap);
            },
            () => {
              const prevFront = frontCoverPBR;
              const nextFront = createBookCoverPBRSet(maxAniso, false);
              frontCoverPBR = nextFront;
              frontCoverMat.map = nextFront.map;
              frontCoverMat.normalMap = nextFront.normalMap;
              frontCoverMat.roughnessMap = nextFront.roughnessMap;
              frontCoverMat.metalnessMap = nextFront.metalnessMap;
              frontCoverMat.emissiveMap = nextFront.emissiveMap;
              frontCoverMat.needsUpdate = true;
              trackTex(nextFront.map);
              trackTex(nextFront.normalMap);
              trackTex(nextFront.roughnessMap);
              trackTex(nextFront.metalnessMap);
              trackTex(nextFront.emissiveMap);
              disposeCanvasTexture(prevFront.map);
              disposeCanvasTexture(prevFront.normalMap);
              disposeCanvasTexture(prevFront.roughnessMap);
              disposeCanvasTexture(prevFront.metalnessMap);
              disposeCanvasTexture(prevFront.emissiveMap);
            },
          ];

          // Only refresh chapters that have already been generated (unbuilt ones automatically use loaded fonts).
          for (let c = 0; c < CHAPTER_COUNT; c++) {
            const chapterIndex = c;
            if (leftChapters[chapterIndex]) {
              tasks.push(() => {
                const oldL = leftChapters[chapterIndex];
                if (!oldL) return;
                const newL = createBookPagePBRSet('left', maxAniso, chapterIndex * 17, chapterIndex);
                leftChapters[chapterIndex] = newL;
                trackTex(newL.map);
                trackTex(newL.normalMap);
                trackTex(newL.emissiveMap);
                disposeCanvasTexture(oldL.map);
                disposeCanvasTexture(oldL.normalMap);
                disposeCanvasTexture(oldL.emissiveMap);
                if (currentChapter === chapterIndex) applyChapterTextures(currentChapter);
              });
            }
            if (rightChapters[chapterIndex]) {
              tasks.push(() => {
                const oldR = rightChapters[chapterIndex];
                if (!oldR) return;
                const newR = createBookPagePBRSet('right', maxAniso, chapterIndex * 17 + 7, chapterIndex);
                rightChapters[chapterIndex] = newR;
                trackTex(newR.map);
                trackTex(newR.normalMap);
                trackTex(newR.emissiveMap);
                disposeCanvasTexture(oldR.map);
                disposeCanvasTexture(oldR.normalMap);
                disposeCanvasTexture(oldR.emissiveMap);
                if (currentChapter === chapterIndex) {
                  applyChapterTextures(currentChapter);
                  turningPageMat.map = newR.map;
                  turningPageMat.normalMap = newR.normalMap;
                  turningPageMat.emissiveMap = newR.emissiveMap;
                  turningPageMat.needsUpdate = true;
                }
              });
            }
          }

          let step = 0;
          const runNext = () => {
            if (disposed || step >= tasks.length) return;
            tasks[step++]();
            if (step < tasks.length) {
              // Yield gently between heavy 1024x1360 rebuilds so mobile touch-scrolling never stutters.
              fontRefreshTimer = window.setTimeout(runNext, tier === 'mobile' ? 95 : 16);
            }
          };
          runNext();
        };

        const cinzelReady =
          typeof document.fonts.check === 'function' &&
          document.fonts.check('800 64px "Cinzel"');
        if (document.fonts.status !== 'loaded' || !cinzelReady) {
          void Promise.allSettled([
            document.fonts.load('800 148px "Cinzel"', 'DREAM DIARY'),
            document.fonts.load('italic 600 16px "Cormorant Garamond"', 'WHERE EVERY DREAM'),
            document.fonts.ready,
          ]).then(refreshFonts);
        }
      }

      const scheduleNext = () => {
        cancelAnimationFrame(frameId);
        window.clearTimeout(timerId);
        frameId = 0;
        timerId = 0;
        if (disposed || tabHidden || !inViewport || contextLost || isMobileScrolling) return;
        if (isSoft) {
          scheduleAfterDraw(renderer, tick, (id) => {
            timerId = id;
          });
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const tick = () => {
        if (disposed || tabHidden || !inViewport || contextLost || isMobileScrolling) return;

        const now = performance.now();
        const dt = Math.min((now - lastTs) / 1000, 0.055);
        lastTs = now;
        elapsed += dt * motionScale;

        const damp = 1 - Math.exp(-dt * 4.5);
        pointerSmooth.lerp(pointerTarget, damp);
        hoverStrength += ((isHovered ? 1 : 0) - hoverStrength) * (1 - Math.exp(-dt * 6.5));
        burstEnergy *= Math.exp(-dt * 1.45);

        // --- 1. Advance Book State Machine ---
        if (bookState === 'opening') {
          animTime += dt;
          const p = THREE.MathUtils.clamp(animTime / OPEN_DURATION, 0, 1);

          // Stage 1 (0 -> 0.20): Brass fore-edge clasps smoothly unlatch & swing open
          claspAmount = easeOutBackSoft(THREE.MathUtils.clamp(p / 0.2, 0, 1));

          // Stage 2 (0.14 -> 0.88): Front cover rotates physically around spine hinge
          const coverP = THREE.MathUtils.clamp((p - 0.14) / 0.74, 0, 1);
          openAmount = easeInOutQuart(coverP);

          // Stage 3: Two delicate pages cascade right-to-left right behind the lifting cover
          if (!openCascade1Done && p >= 0.44) {
            openCascade1Done = true;
            launchPageSlot(reducedMotion ? 0.32 : 0.78, false, 1, 1);
          }
          if (!openCascade2Done && p >= 0.59) {
            openCascade2Done = true;
            launchPageSlot(reducedMotion ? 0.34 : 0.82, false, 1, 2);
          }

          // Gentle rising glow accent through midpoint of opening (never overexposed)
          burstEnergy = Math.max(burstEnergy, Math.sin(p * Math.PI) * 0.48);

          if (p >= 1) {
            openAmount = 1;
            claspAmount = 1;
            setBookState('open');
            callbacksRef.current.onOpenComplete?.();
          }
        } else if (bookState === 'closing') {
          animTime += dt;
          const p = THREE.MathUtils.clamp(animTime / CLOSE_DURATION, 0, 1);
          const coverClose = THREE.MathUtils.clamp(p / 0.82, 0, 1);
          openAmount = 1 - easeInOutCubic(coverClose);
          const claspRelatch = THREE.MathUtils.clamp((p - 0.78) / 0.22, 0, 1);
          claspAmount = 1 - easeInOutCubic(claspRelatch);

          if (p >= 1) {
            openAmount = 0;
            claspAmount = 0;
            revealProgress = 0;
            for (const s of turningSlots) {
              s.active = false;
              s.mesh.visible = false;
            }
            setBookState('closed');
          }
        } else if (bookState === 'closed') {
          openAmount = 0;
          claspAmount = hoverStrength * 0.12;
          revealProgress = 0;
        } else {
          openAmount = 1;
          claspAmount = 1;
        }

        // Gradual spine-to-edge reveal of inner sector symbols & typography
        if (bookState === 'opening') {
          const targetReveal = THREE.MathUtils.smoothstep(openAmount, 0.4, 1.0) * 0.86;
          revealProgress = Math.max(revealProgress, targetReveal);
        } else if (bookState === 'open') {
          if (revealProgress < 1) {
            revealProgress = Math.min(1, revealProgress + dt * (reducedMotion ? 3.5 : 0.95));
          }
        } else if (bookState === 'turning') {
          revealProgress = 1;
        } else if (bookState === 'closing') {
          revealProgress = THREE.MathUtils.smoothstep(openAmount, 0.45, 0.92);
        }

        // --- 2. Transform Book Root, Centering Pivot, Covers & Dynamic Spine ---
        const floatY = Math.sin(elapsed * 0.82) * 0.042 + hoverStrength * 0.036;
        bookRoot.position.y = floatY - 0.16 + burstEnergy * 0.03;

        // Tilt diary cleanly toward viewer so cover title & open spread labels remain razor sharp
        const targetRotX =
          THREE.MathUtils.lerp(0.51, 0.56, openAmount) -
          pointerSmooth.y * 0.065 -
          hoverStrength * 0.02 * (1 - openAmount);
        const targetRotY =
          THREE.MathUtils.lerp(-0.13, 0.0, openAmount) +
          pointerSmooth.x * 0.11 +
          Math.sin(elapsed * 0.3) * (bookState === 'open' ? 0.016 : 0.026);
        const targetRotZ =
          Math.cos(elapsed * 0.38) * (bookState === 'open' ? 0.006 : 0.01) -
          pointerSmooth.x * 0.018;

        bookRoot.rotation.set(targetRotX, targetRotY, targetRotZ);

        // Keep open spread cleanly inside narrow mobile/tablet frustums as cover opens
        if (Math.abs(openAmount - lastCamOpen) > 0.0008) {
          lastCamOpen = openAmount;
          if (isMobileStage || stageAspect < 1.35) {
            applyCameraForOpen(openAmount);
          }
        }
        syncButterflyScales();

        // Generous balanced scale in both closed and open directory states
        const bookScale = THREE.MathUtils.lerp(1.08, 1.05, openAmount) + hoverStrength * 0.014;
        bookRoot.scale.setScalar(bookScale);

        // Keep book dead-center both closed (x = -BOOK_W/2) and fully spread open (x = 0)
        bookPivot.position.x = THREE.MathUtils.lerp(-BOOK_W * 0.5, 0, openAmount);

        // Back cover gentle V-cradle tilt when open
        backCoverPivot.rotation.z = THREE.MathUtils.lerp(0, BACK_OPEN_TILT, openAmount);

        // Front cover hinge angle + vertical slide down spine as cover clears page block
        const closedBreath =
          bookState === 'closed'
            ? 0.01 + Math.sin(elapsed * 1.4) * 0.008 + hoverStrength * 0.042
            : 0;
        const coverAngle = closedBreath + openAmount * OPEN_COVER_ANGLE;
        frontCoverPivot.rotation.z = coverAngle;
        frontCoverPivot.position.y =
          CLOSED_STACK_H * Math.cos(Math.min(Math.PI * 0.5, coverAngle));

        // Fore-edge brass clasps unhook and swing outward
        for (let i = 0; i < claspPivots.length; i++) {
          const cp = claspPivots[i];
          cp.rotation.z = claspAmount * 1.48;
          cp.visible = openAmount < 0.92;
        }

        // Dynamic curved leather spine: vertical left edge when closed -> cradled beneath gutter when open
        spineGroup.position.set(
          THREE.MathUtils.lerp(-0.012, 0, openAmount),
          THREE.MathUtils.lerp(CLOSED_STACK_H * 0.5, -COVER_H * 0.25, openAmount),
          0,
        );
        spineGroup.rotation.z = THREE.MathUtils.lerp(0, Math.PI * 0.5, openAmount);
        spineGroup.scale.set(
          THREE.MathUtils.lerp(1.0, 0.72, openAmount),
          THREE.MathUtils.lerp(1.0, 0.92, openAmount),
          1,
        );

        // --- 3. Morph Right & Left Page Stacks Smoothly ---
        const rightH = THREE.MathUtils.lerp(CLOSED_STACK_H, OPEN_STACK_H, openAmount);
        const rightArch = THREE.MathUtils.smoothstep(openAmount, 0.22, 0.92);
        if (
          Math.abs(rightH - lastRightH) > 0.0005 ||
          Math.abs(rightArch - lastRightArch) > 0.001
        ) {
          updateMorphablePageBlock(
            rightBlock.geo,
            rightBlock.uArr,
            rightBlock.yFracArr,
            rightBlock.zArr,
            rightH,
            rightArch,
          );
          syncOverlayArch(rightRevealGeoData.g, rightRevealGeoData.uArr, rightH, rightArch, 0.0028);
          syncOverlayArch(rightShadowGeoData.g, rightShadowGeoData.uArr, rightH, rightArch, 0.0055);
          lastRightH = rightH;
          lastRightArch = rightArch;
        }

        const leftVis = openAmount > 0.38;
        leftPageGroup.visible = leftVis;
        if (leftVis) {
          const leftGrow = THREE.MathUtils.smoothstep(openAmount, 0.38, 0.96);
          const leftH = Math.max(0.014, OPEN_STACK_H * leftGrow);
          const leftArch = leftGrow;
          leftPageGroup.rotation.z = THREE.MathUtils.lerp(0.26, -BACK_OPEN_TILT, leftGrow);
          if (
            Math.abs(leftH - lastLeftH) > 0.0005 ||
            Math.abs(leftArch - lastLeftArch) > 0.001
          ) {
            updateMorphablePageBlock(
              leftBlock.geo,
              leftBlock.uArr,
              leftBlock.yFracArr,
              leftBlock.zArr,
              leftH,
              leftArch,
            );
            syncOverlayArch(leftRevealGeoData.g, leftRevealGeoData.uArr, leftH, leftArch, 0.0028);
            syncOverlayArch(leftShadowGeoData.g, leftShadowGeoData.uArr, leftH, leftArch, 0.0055);
            lastLeftH = leftH;
            lastLeftArch = leftArch;
          }
        }

        // Toggle & update gradual ink-reveal veils (completely hidden once 100% revealed)
        const showVeil = revealProgress < 0.999;
        rightRevealMesh.visible = showVeil && openAmount > 0.04;
        leftRevealMesh.visible = showVeil && leftVis;
        if (showVeil) {
          rightRevealMat.uniforms.uReveal.value = revealProgress;
          leftRevealMat.uniforms.uReveal.value = revealProgress;
        }

        // Closed glowing fore-edge magic seam fades out cleanly once cover lifts
        const seamVis = openAmount < 0.36;
        seamFront.visible = seamVis;
        seamBottom.visible = seamVis;
        if (seamVis) {
          magicSeamMat.uniforms.uTime.value = elapsed;
          const seamFade = 1 - THREE.MathUtils.smoothstep(openAmount, 0.05, 0.34);
          magicSeamMat.uniforms.uIntensity.value =
            (0.14 + hoverStrength * 0.22 + Math.sin(elapsed * 1.3) * 0.03) * seamFade;
        }

        // Front-cover crystal gem & embossed title gold subtle shimmer (rock-steady, zero blowout)
        cyanGemMat.emissiveIntensity =
          0.26 + hoverStrength * 0.16 + Math.sin(elapsed * 1.1) * 0.03;
        frontCoverMat.emissiveIntensity =
          0.16 + hoverStrength * 0.1 + Math.sin(elapsed * 0.8) * 0.015;
        titlePlaqueMat.emissiveIntensity =
          0.41 + hoverStrength * 0.14 + Math.sin(elapsed * 0.9) * 0.02;

        // --- 4. Update Dynamic Bending Turning Pages & Sweeping Cast Shadows ---
        let activeTurnShadowP = -1;
        let activeTurnStrength = 0;
        let anyTurnActive = false;

        for (let i = 0; i < turningSlots.length; i++) {
          const slot = turningSlots[i];
          if (!slot.active) continue;
          anyTurnActive = true;
          slot.progress += dt / slot.duration;
          if (slot.progress >= 1) {
            slot.active = false;
            slot.mesh.visible = false;
            if (slot.swapMidpoint && !slot.didSwap) {
              slot.didSwap = true;
              currentChapter = (currentChapter + 1) % CHAPTER_COUNT;
              applyChapterTextures(currentChapter);
            }
            if (bookState === 'turning' && slot.swapMidpoint) {
              setBookState('open');
            }
            continue;
          }

          if (slot.swapMidpoint && !slot.didSwap && slot.progress >= 0.54) {
            slot.didSwap = true;
            currentChapter = (currentChapter + 1) % CHAPTER_COUNT;
            // Update left resting page right as the sheet lands toward the left half
            const nextLeft = ensureLeftChapter(currentChapter);
            leftPageMat.map = nextLeft.map;
            leftPageMat.normalMap = nextLeft.normalMap;
            leftPageMat.emissiveMap = nextLeft.emissiveMap;
            leftPageMat.needsUpdate = true;
          }

          const visualP =
            slot.direction === 1 ? slot.progress : 1 - slot.progress;
          deformTurningPage(
            slot.geo,
            slot.baseU,
            slot.baseV,
            visualP,
            OPEN_STACK_H,
            i * 0.004,
          );

          const str = Math.sin(visualP * Math.PI);
          if (str > activeTurnStrength) {
            activeTurnStrength = str;
            activeTurnShadowP = visualP;
          }
        }

        // Update cast page shadows from BOTH opening cover AND turning pages
        const coverShadowR =
          openAmount < 0.62
            ? (1 - THREE.MathUtils.smoothstep(openAmount, 0.08, 0.58)) * 0.58
            : 0;
        const coverShadowL =
          openAmount > 0.42 && openAmount < 0.96
            ? Math.sin(THREE.MathUtils.clamp((openAmount - 0.42) / 0.54, 0, 1) * Math.PI) *
              0.42
            : 0;

        if (activeTurnShadowP >= 0 && activeTurnShadowP < 0.54) {
          const uPos = Math.cos(activeTurnShadowP * Math.PI);
          rightShadowMat.uniforms.uShadowPos.value = THREE.MathUtils.clamp(uPos * 0.9, 0.02, 0.92);
          rightShadowMat.uniforms.uShadowWidth.value = 0.24 + activeTurnStrength * 0.14;
          rightShadowMat.uniforms.uShadowStrength.value = Math.max(
            coverShadowR,
            activeTurnStrength * 0.52,
          );
        } else {
          rightShadowMat.uniforms.uShadowPos.value = THREE.MathUtils.lerp(0.85, 0.08, openAmount);
          rightShadowMat.uniforms.uShadowWidth.value = 0.42;
          rightShadowMat.uniforms.uShadowStrength.value = coverShadowR;
        }
        rightShadowMat.uniforms.uGutterAO.value = 0.36 * openAmount;

        if (activeTurnShadowP >= 0.46) {
          const uPosL = Math.abs(Math.cos(activeTurnShadowP * Math.PI));
          leftShadowMat.uniforms.uShadowPos.value = THREE.MathUtils.clamp(uPosL * 0.92, 0.02, 0.92);
          leftShadowMat.uniforms.uShadowWidth.value = 0.24 + activeTurnStrength * 0.14;
          leftShadowMat.uniforms.uShadowStrength.value = Math.max(
            coverShadowL,
            activeTurnStrength * 0.48,
          );
        } else {
          leftShadowMat.uniforms.uShadowPos.value = 0.22;
          leftShadowMat.uniforms.uShadowWidth.value = 0.38;
          leftShadowMat.uniforms.uShadowStrength.value = coverShadowL;
        }
        leftShadowMat.uniforms.uGutterAO.value = 0.36 * openAmount;

        // Keep loose breath sheet hidden so resting right-page sector typography stays
        // 100% accurate, crisp, and rock-steady once open (never obscured by turningPageMat)
        void anyTurnActive;
        breathPageMesh.visible = false;

        // --- 5. Update Flowing Satin Bookmark Ribbons (GPU Shader + Charm Sync) ---
        for (const rb of ribbons) {
          rb.timeUniform.value = elapsed;
          const swayX = Math.sin(elapsed * 1.35 + rb.phase + 3.1) * 0.08;
          const droopY = -0.32 + Math.cos(elapsed * 1.6 + rb.phase + 2.4) * 0.025;
          rb.charm.position.set(
            rb.mesh.position.x + swayX,
            rb.mesh.position.y + droopY - 0.01,
            rb.mesh.position.z + rb.len + 0.025,
          );
          rb.charm.rotation.y = Math.sin(elapsed * 1.2 + rb.phase) * 0.4;
        }

        // --- 6. Update Lighting, Volumetric Rays, Ground Caustics & Particles ---
        const openLight = THREE.MathUtils.smoothstep(openAmount, 0.14, 0.92);
        gutterLight.intensity =
          0.14 + openLight * 0.46 + burstEnergy * 0.2 + Math.sin(elapsed * 0.65) * 0.03;
        goldSpineLight.intensity =
          0.1 + openLight * 0.34 + burstEnergy * 0.15 + Math.cos(elapsed * 0.55) * 0.02;

        const pageGlow = 0.06 + openLight * 0.12 + burstEnergy * 0.04;
        rightPageMat.emissiveIntensity = pageGlow;
        leftPageMat.emissiveIntensity = pageGlow;

        for (const rm of rayMats) {
          rm.uniforms.uTime.value = elapsed;
          rm.uniforms.uOpenFactor.value = openLight;
          rm.uniforms.uBurst.value = burstEnergy;
        }
        coreGlowMat.opacity = 0.01 + openLight * 0.065 + burstEnergy * 0.035;
        coreGlow.scale.set(
          1.75 + openLight * 0.55,
          1.0 + openLight * 0.35,
          1,
        );

        causticMat.uniforms.uTime.value = elapsed;
        causticMat.uniforms.uOpen.value = openLight;
        shadowPlane.scale.set(THREE.MathUtils.lerp(0.68, 1.06, openAmount), 1.0, 1);

        ptMat.uniforms.uTime.value = elapsed;
        ptMat.uniforms.uOpen.value = openLight;
        ptMat.uniforms.uBurst.value = burstEnergy;

        // --- 7. Animate 9 Ultra-Realistic 3D Butterflies with Natural Banking Turns ---
        for (const ob of orbitButterflies) {
          evalButterflyPos(ob, elapsed - 0.06, burstEnergy, pointerSmooth.x, pointerSmooth.y, _bfPrev);
          evalButterflyPos(ob, elapsed, burstEnergy, pointerSmooth.x, pointerSmooth.y, _bfPos);
          evalButterflyPos(ob, elapsed + 0.06, burstEnergy, pointerSmooth.x, pointerSmooth.y, _bfNext);

          ob.bf.group.position.copy(_bfPos);
          _vel.subVectors(_bfNext, _bfPrev);
          _acc.subVectors(_bfNext, _bfPos).sub(_bfPos).add(_bfPrev);

          if (_vel.lengthSq() > 0.000001) {
            const yaw = Math.atan2(_vel.x, _vel.z);
            const horiz = Math.hypot(_vel.x, _vel.z);
            ob.bf.group.rotation.y = yaw;
            // Centripetal lateral turn banking aligned to actual curve acceleration
            const lateralAcc = _acc.x * Math.cos(yaw) - _acc.z * Math.sin(yaw);
            const bank = THREE.MathUtils.clamp(-lateralAcc * 42 + ob.tiltBias, -0.4, 0.4);
            ob.bf.group.rotation.z = bank;
            const pitch = THREE.MathUtils.clamp(-Math.atan2(_vel.y, Math.max(horiz, 0.0001)) * 0.68, -0.34, 0.34);
            ob.bf.group.rotation.x = pitch;
          }

          // Slightly brisker wingbeats during magical open burst
          updateButterflyFlap(ob.bf, elapsed, 1.0 + burstEnergy * 0.28);

          // Dynamic wing translucency glow when gliding near the illuminated book gutter
          const distSq = _bfPos.distanceToSquared(_spineWorld);
          const prox = distSq < 11.56 ? 1 - Math.sqrt(distSq) / 3.4 : 0;
          const glowAmt = prox * prox * (0.28 + openLight * 0.72 + burstEnergy * 0.45);
          _tint.setHex(
            ob.bf.variant === 'violet' || ob.bf.variant === 'purple'
              ? 0xd6b4ff
              : 0x7ef6ff,
          );
          updateButterflyProximityLight(ob.bf, glowAmt, _tint, 0.28);
        }

        if (shadowsEnabled && tier === 'mobile') {
          shadowFrameCount++;
          const isAnimatingBook = bookState !== 'closed' && bookState !== 'open';
          if (isAnimatingBook || anyTurnActive || (shadowFrameCount & 1) === 0) {
            renderer.shadowMap.needsUpdate = true;
          }
        }

        if (composer) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }
        scheduleNext();
      };

      const onVisibility = () => {
        tabHidden = document.hidden;
        if (!tabHidden && inViewport) {
          lastTs = performance.now();
          scheduleNext();
        } else {
          cancelAnimationFrame(frameId);
          window.clearTimeout(timerId);
        }
      };
      document.addEventListener('visibilitychange', onVisibility);

      // Start render loop cleanly
      lastTs = performance.now();
      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        window.clearTimeout(fontRefreshTimer);
        window.clearTimeout(chapterWarmTimer);
        window.clearTimeout(mobileScrollIdleTimer);
        window.clearTimeout(timerId);
        window.removeEventListener('scroll', onScrollInvalidate);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        domEl.removeEventListener('pointermove', onPointerMove);
        domEl.removeEventListener('pointerleave', onPointerLeave);
        domEl.removeEventListener('pointerdown', onPointerDown);
        domEl.removeEventListener('pointerup', onPointerUp);
        domEl.removeEventListener('webglcontextlost', onContextLost);
        domEl.removeEventListener('webglcontextrestored', onContextRestored);

        bfShared.dispose();
        for (const g of disposablesGeo) g.dispose();
        for (const m of disposablesMat) m.dispose();
        for (const t of disposablesTex) disposeCanvasTexture(t);
        envRT.dispose();
        if (composer) composer.dispose();
        renderer.dispose();
        if (domEl.parentNode === container) {
          container.removeChild(domEl);
        }
      };
    }, []);

    if (fallback) {
      return (
        <div
          className={`relative w-full h-full flex items-center justify-center ${className}`}
        >
          <img
            src={DREAM_ASSETS.glowingBook}
            alt="Glowing Dream Diary magical book"
            className="max-h-full w-auto object-contain rounded-3xl opacity-90 drop-shadow-[0_0_48px_rgba(72,229,255,0.45)]"
          />
        </div>
      );
    }

    return <div ref={containerRef} className={`w-full h-full ${className}`} />;
  },
);
