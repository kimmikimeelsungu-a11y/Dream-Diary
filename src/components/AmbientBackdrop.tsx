import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBlossomPetalTexture,
  createGlowSpriteTexture,
  disposeCanvasTexture,
  getAdaptiveQualityTier,
  isSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterDraw,
} from '../utils/webglHelpers';
import {
  buildRealisticButterfly,
  createButterflySharedAssets,
  updateButterflyFlap,
  updateButterflyProximityLight,
  type ButterflyVariant,
  type RealisticButterflyInstance,
} from '../utils/butterfly3d';

interface AmbientBackdropProps {
  paused?: boolean;
}

interface BgButterflyTrack {
  bf: RealisticButterflyInstance;
  side: -1 | 1;
  centerX: number;
  centerY: number;
  centerZ: number;
  rx: number;
  ry: number;
  rz: number;
  speed: number;
  phase: number;
  fig8: number;
  baseScale: number;
}

interface FlybyTrack {
  bf: RealisticButterflyInstance;
  period: number;
  duration: number;
  offset: number;
  side: 1 | -1;
  baseY: number;
  arcH: number;
  nearZ: number;
  baseScale: number;
}

interface ShootingStar {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  active: boolean;
  elapsed: number;
  duration: number;
  cooldown: number;
  startX: number;
  startY: number;
  startZ: number;
  dx: number;
  dy: number;
}

interface FloatingBlossom {
  group: THREE.Group;
  coreSprite: THREE.Sprite;
  side: -1 | 1;
  baseX: number;
  baseY: number;
  baseZ: number;
  driftSpeed: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  phase: number;
  baseScale: number;
}

const _posPrev = new THREE.Vector3();
const _posCurr = new THREE.Vector3();
const _posNext = new THREE.Vector3();
const _vel = new THREE.Vector3();
const _acc = new THREE.Vector3();
const _lightTint = new THREE.Color();

function createCurvedPetalGeo(): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(0.36, 0.56, 6, 8);
  geo.translate(0, 0.28, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp(y / 0.56, 0, 1); // 0 base -> 1 tip
    const u = THREE.MathUtils.clamp(x / 0.18, -1, 1); // -1 .. +1
    // Delicate natural outward cup and graceful recurved tip
    const cup = (1 - u * u) * 0.048 * Math.sin(v * Math.PI);
    const arch = Math.sin(v * Math.PI * 0.85) * 0.075 - Math.pow(v, 2.2) * 0.11;
    pos.setZ(i, cup + arch);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a delicate tilted distant spiral galaxy with logarithmic arms,
 * luminous core, star-forming knots, and soft dust halo (zero textures, pure GLSL).
 */
function createSpiralGalaxyMaterial(
  coreColor: number,
  armColorA: number,
  armColorB: number,
  armCount: number,
  twist: number,
  opacity: number,
  phase: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phase },
      uOpacity: { value: opacity },
      uCoreColor: { value: new THREE.Color(coreColor) },
      uArmA: { value: new THREE.Color(armColorA) },
      uArmB: { value: new THREE.Color(armColorB) },
      uArms: { value: armCount },
      uTwist: { value: twist },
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
      uniform float uOpacity;
      uniform vec3 uCoreColor;
      uniform vec3 uArmA;
      uniform vec3 uArmB;
      uniform float uArms;
      uniform float uTwist;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float angle = atan(p.y, p.x) - uTime * 0.032 - uPhase;
        float logR = log(max(r, 0.045));
        float spiral = cos(angle * uArms - logR * uTwist);
        float armMask = pow(clamp(spiral * 0.5 + 0.5, 0.0, 1.0), 2.35);

        // Secondary delicate wispy sub-arm texture
        float subSpiral = cos(angle * (uArms * 2.0) - logR * (uTwist * 1.18) + 1.4);
        float knots = pow(clamp(subSpiral * 0.5 + 0.5, 0.0, 1.0), 4.0) * smoothstep(0.12, 0.45, r) * smoothstep(0.95, 0.42, r);

        float discFade = exp(-r * r * 3.8) * smoothstep(1.0, 0.62, r);
        float core = exp(-r * r * 26.0);
        float halo = exp(-r * r * 7.2) * 0.34;

        vec3 armCol = mix(uArmA, uArmB, smoothstep(0.16, 0.82, r));
        vec3 col = armCol * (armMask * 0.72 + knots * 0.52) * discFade;
        col += uCoreColor * (core * 1.32 + halo * 0.55);

        float alpha = clamp((core * 0.92 + (armMask * 0.6 + knots * 0.42) * discFade + halo * 0.35) * uOpacity, 0.0, 0.85);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
}

function createStarfieldShaderMaterial(pixelRatio: number, calmCenterStrength: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uCalmCenter: { value: calmCenterStrength },
      uScroll: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aKind; // 0=distant star, 1=bright star, 2=golden 4-pt star, 3=dust, 4=DoF bokeh
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uScroll;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vKind;
      varying float vPhase;
      varying float vScreenX;

      void main() {
        vec3 p = position;
        float t = uTime * aSpeed + aPhase;

        float wrapFade = 1.0;
        if (aKind > 2.5) {
          // Seamless 21-unit buoyant cosmic drift with soft boundary fade (prevents pop-in)
          float rawY = position.y + uTime * (aKind > 3.5 ? 0.08 : 0.14) * aSpeed;
          p.y = mod(rawY + 10.5, 21.0) - 10.5;
          p.x += sin(t * 0.52 + p.y * 0.24) * (aKind > 3.5 ? 0.48 : 0.3);
          p.y += cos(t * 0.38 + p.x * 0.2) * (aKind > 3.5 ? 0.32 : 0.22);
          wrapFade = smoothstep(10.5, 7.4, abs(p.y));
        } else if (aKind > 1.5) {
          // Very slow parallax drift on golden stars
          p.y += sin(t * 0.32) * 0.07;
        }

        // Subtle vertical depth parallax from page scroll
        float depthFactor = clamp((p.z + 28.0) / 34.0, 0.08, 1.0);
        p.y += (uScroll - 0.5) * depthFactor * 2.4;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        float dist = max(1.8, -mvPosition.z);

        // Serene, flicker-free twinkle modulation per species
        float twinkle = 0.8 + 0.2 * sin(t * (aKind < 0.5 ? 0.85 : aKind > 1.5 && aKind < 2.5 ? 1.05 : 0.72));
        if (aKind > 1.5 && aKind < 2.5) {
          twinkle = 0.8 + 0.2 * pow(0.5 + 0.5 * sin(t * 1.05), 1.5);
        }

        float sizePx = aSize * uPixelRatio * (18.0 / dist);
        gl_PointSize = clamp(sizePx, 1.0, aKind > 3.5 ? 44.0 : (aKind > 1.5 && aKind < 2.5 ? 26.0 : 14.0));

        vec4 clipPos = projectionMatrix * mvPosition;
        gl_Position = clipPos;
        vScreenX = clipPos.x / max(0.001, clipPos.w);
        vColor = aColor;
        vKind = aKind;
        vPhase = aPhase;

        float baseAlpha =
          aKind < 0.5 ? 0.72 :
          aKind < 1.5 ? 0.88 :
          aKind < 2.5 ? 0.94 :
          aKind < 3.5 ? 0.48 : 0.2;
        vAlpha = baseAlpha * twinkle * wrapFade * smoothstep(32.0, 4.0, dist);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uCalmCenter;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vKind;
      varying float vPhase;
      varying float vScreenX;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        // Calm reading corridor gently attenuates foreground dust/bokeh behind centered Bengali text
        float edgeMask = mix(1.0 - uCalmCenter, 1.0, smoothstep(0.18, 0.72, abs(vScreenX)));
        float corridorFactor = vKind > 2.5 ? edgeMask : mix(0.68, 1.0, edgeMask);

        float shape = 0.0;
        vec3 col = vColor;

        if (vKind < 0.5) {
          // Crisp pinpoint distant star
          shape = exp(-d * d * 28.0);
        } else if (vKind < 1.5) {
          // Bright star with subtle airy corona
          shape = exp(-d * d * 26.0) + 0.32 * exp(-d * d * 7.5);
          col = mix(vColor, vec3(1.0), exp(-d * d * 42.0) * 0.55);
        } else if (vKind < 2.5) {
          // Sparkling 4-point golden / celestial diffraction star
          float ca = cos(vPhase * 0.4);
          float sa = sin(vPhase * 0.4);
          vec2 ruv = vec2(ca * uv.x - sa * uv.y, sa * uv.x + ca * uv.y);
          float core = exp(-d * d * 42.0);
          float crossH = exp(-abs(ruv.y) * 32.0) * exp(-abs(ruv.x) * 6.2);
          float crossV = exp(-abs(ruv.x) * 32.0) * exp(-abs(ruv.y) * 6.2);
          float diag = (exp(-abs(ruv.x - ruv.y) * 36.0) + exp(-abs(ruv.x + ruv.y) * 36.0)) * exp(-d * 10.5) * 0.35;
          float halo = exp(-d * d * 9.0) * 0.32;
          shape = core + (crossH + crossV) * 0.82 + diag + halo;
          col = mix(vColor, vec3(1.0, 0.99, 0.92), core * 0.72);
        } else if (vKind < 3.5) {
          // Soft luminous cosmic dust
          shape = exp(-d * d * 14.0);
        } else {
          // Shallow depth-of-field bokeh orb with delicate luminous rim
          float disc = smoothstep(0.5, 0.24, d);
          float ring = exp(-pow((d - 0.31) * 11.0, 2.0)) * 0.36;
          shape = (disc * 0.58 + ring) * smoothstep(0.5, 0.4, d);
        }

        float alpha = shape * vAlpha * corridorFactor;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
}

export function AmbientBackdrop({ paused = false }: AmbientBackdropProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const isSoft = isSoftwareWebGL();
    document.documentElement.classList.toggle('software-gl', isSoft);

    if (!isWebGLAvailable()) {
      setFallbackMode(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const tier = getAdaptiveQualityTier();
    const isMobile = tier === 'mobile';
    const isUltra = tier === 'ultra';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motionScale = reducedMotion ? 0.14 : 1;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoft && !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const dpr = isSoft
      ? 1
      : isMobile
        ? Math.min(window.devicePixelRatio || 1, 1.35)
        : Math.min(window.devicePixelRatio || 1, isUltra ? 1.85 : 1.55);

    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x010618, 1);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010618);
    scene.fog = new THREE.FogExp2(0x020922, 0.022);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.52;
    envScene.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      80,
    );
    camera.position.set(0, 0, 10.5);

    // Rich balanced-cosmos lighting rig (blue core, violet/pink accents, warm golden bounce)
    const hemi = new THREE.HemisphereLight(0x6bdcff, 0x120a36, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xb2ecff, 1.55);
    keyLight.position.set(-6, 9, 10);
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight(0x9d6bff, 1.35);
    violetRim.position.set(9, 4, -5);
    scene.add(violetRim);

    const pinkFill = new THREE.DirectionalLight(0xff72c6, 0.55);
    pinkFill.position.set(-10, -3, 4);
    scene.add(pinkFill);

    // Two steady drifting point lights that softly illuminate passing 3D butterflies & flowers
    const leftOrbLight = new THREE.PointLight(0x48e5ff, 4.2, 16, 1.6);
    leftOrbLight.position.set(-6.5, 1.8, 2.2);
    scene.add(leftOrbLight);

    const rightOrbLight = new THREE.PointLight(0xd268ff, 4.0, 16, 1.6);
    rightOrbLight.position.set(6.5, -1.2, 2.0);
    scene.add(rightOrbLight);

    const goldTopLight = new THREE.PointLight(0xffd466, 3.0, 18, 1.7);
    goldTopLight.position.set(0, 5.5, 3.0);
    scene.add(goldTopLight);

    // -------------------------------------------------------------------------
    // 1. VIVID BALANCED-COSMOS GALAXY & NEBULA SKY DOME (calm central corridor)
    // -------------------------------------------------------------------------
    // Pre-generate seamless 256x256 RGBA value-noise texture for fast hardware-bilinear FBM
    const noiseTexSize = 256;
    const noiseTexBytes = new Uint8Array(noiseTexSize * noiseTexSize * 4);
    for (let y = 0; y < noiseTexSize; y++) {
      for (let x = 0; x < noiseTexSize; x++) {
        let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        const idx = (y * noiseTexSize + x) * 4;
        const val = ((h ^ (h >>> 16)) >>> 24) & 255;
        noiseTexBytes[idx] = val;
        noiseTexBytes[idx + 1] = val;
        noiseTexBytes[idx + 2] = val;
        noiseTexBytes[idx + 3] = 255;
      }
    }
    const skyNoiseTex = new THREE.DataTexture(
      noiseTexBytes,
      noiseTexSize,
      noiseTexSize,
      THREE.RGBAFormat,
    );
    skyNoiseTex.wrapS = THREE.RepeatWrapping;
    skyNoiseTex.wrapT = THREE.RepeatWrapping;
    skyNoiseTex.magFilter = THREE.LinearFilter;
    skyNoiseTex.minFilter = THREE.LinearFilter;
    skyNoiseTex.needsUpdate = true;

    const skyGeo = new THREE.PlaneGeometry(54, 34, 1, 1);
    const skyMat = new THREE.ShaderMaterial({
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uNoiseTex: { value: skyNoiseTex },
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
        uniform float uScroll;
        uniform vec2 uPointer;
        uniform sampler2D uNoiseTex;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return texture2D(uNoiseTex, (i + u + 0.5) / 256.0).r;
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = rot * p * 2.04 + vec2(1.7, 9.2);
            a *= 0.49;
          }
          return v;
        }

        void main() {
          vec2 uv = vUv;
          vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
          p += uPointer * 0.032;
          float t = uTime * 0.026;

          // Scroll shifts vertical atmosphere smoothly between sections
          float sy = uScroll * 1.15;

          // Deep velvet midnight-blue foundation (rich shadows, zero muddy grey)
          vec3 abyss = vec3(0.004, 0.014, 0.056);
          vec3 deepBlue = vec3(0.012, 0.048, 0.168);
          vec3 col = mix(abyss, deepBlue, smoothstep(0.0, 0.88, 1.0 - abs(uv.y - 0.45) * 1.25));

          // Domain-warped cosmic nebula clouds
          vec2 warp = vec2(
            fbm(p * 1.7 + vec2(t, -t * 0.6 + sy * 0.35)),
            fbm(p * 1.7 + vec2(-t * 0.7 + 4.2, t * 0.5 - sy * 0.25))
          );
          float nebBlue = fbm(p * 2.1 + warp * 1.35 + vec2(0.0, sy * 0.22));
          float nebViolet = fbm(p * 2.5 - warp * 1.15 + vec2(3.1, -sy * 0.3));
          float nebPink = fbm(p * 3.1 + warp * 0.95 + vec2(-5.2, sy * 0.45));

          // Subtle diagonal Milky Way galaxy band with dusty core
          float diag = (p.x * 0.58 + (p.y + (uScroll - 0.5) * 0.35) * 0.82);
          float galaxyBand = exp(-diag * diag * 7.5);
          float galaxyDetail = fbm(p * 4.2 + warp * 0.85);
          float dustLane = smoothstep(0.38, 0.68, fbm(p * 5.6 + vec2(1.4, -2.2)));

          // Edge prominence vs calm dark reading corridor in the horizontal center
          float edgeX = smoothstep(0.14, 0.68, abs(uv.x - 0.5) * 2.0);
          float centerCalm = mix(0.46, 1.0, edgeX);

          // Balanced cosmos palette: midnight/royal/electric blue, cyan, amethyst purple, lavender, soft magenta & champagne gold
          vec3 electricCol = vec3(0.03, 0.38, 0.95);
          vec3 cyanCol = vec3(0.14, 0.78, 0.98);
          vec3 turquoiseCol = vec3(0.10, 0.80, 0.78);
          vec3 royalPurpleCol = vec3(0.36, 0.16, 0.82);
          vec3 violetCol = vec3(0.62, 0.36, 0.99);
          vec3 lavenderCol = vec3(0.76, 0.66, 1.0);
          vec3 pinkCol = vec3(0.94, 0.32, 0.72);
          vec3 goldDustCol = vec3(0.99, 0.80, 0.42);

          // Section-responsive subtle hue weighting across scroll journey
          float wRules = smoothstep(0.18, 0.42, uScroll) * (1.0 - smoothstep(0.52, 0.72, uScroll));
          float wSectors = smoothstep(0.42, 0.68, uScroll) * (1.0 - smoothstep(0.78, 0.95, uScroll));
          float wJoin = smoothstep(0.72, 0.98, uScroll);

          // Rich blue & cyan-turquoise nebula volume
          col += electricCol * pow(smoothstep(0.34, 0.86, nebBlue), 1.75) * 0.38 * centerCalm;
          col += mix(cyanCol, turquoiseCol, 0.42) * pow(smoothstep(0.50, 0.92, nebBlue), 2.3) * 0.25 * edgeX;

          // Swirling amethyst purple & lavender outer clouds
          col += royalPurpleCol * pow(smoothstep(0.36, 0.88, nebViolet), 1.65) * (0.31 + wSectors * 0.13 + wJoin * 0.15) * centerCalm;
          col += mix(violetCol, lavenderCol, 0.35) * pow(smoothstep(0.54, 0.94, nebViolet), 2.4) * 0.21 * edgeX;

          // Restrained luminous soft magenta filaments along flanks
          float pinkFil = pow(smoothstep(0.56, 0.92, nebPink), 2.5) * (0.16 + wSectors * 0.08 + wJoin * 0.07);
          col += pinkCol * pinkFil * (0.28 + 0.72 * edgeX);

          // Subtle galaxy band + dark cosmic dust lane for depth separation
          vec3 galaxyGlow = mix(cyanCol * 0.62, violetCol * 0.8, smoothstep(-0.5, 0.6, p.x));
          galaxyGlow = mix(galaxyGlow, goldDustCol * 0.74, wRules * 0.45 + smoothstep(0.68, 0.95, galaxyDetail) * 0.34);
          col += galaxyGlow * galaxyBand * galaxyDetail * 0.24 * mix(0.46, 1.0, edgeX);
          col *= 1.0 - galaxyBand * dustLane * 0.26;

          // Soft warm champagne gold nebula blooms whispering along upper & lower flanks
          float topGold = exp(-pow(p.x - 0.58, 2.0) * 4.8 - pow(p.y - 0.22, 2.0) * 6.0);
          float leftGold = exp(-pow(p.x + 0.64, 2.0) * 5.2 - pow(p.y + 0.18, 2.0) * 6.2);
          col += goldDustCol * (topGold * (0.065 + wRules * 0.06) + leftGold * 0.048) * edgeX;

          // Subtle moving horizontal light wave shimmer
          float wave = sin(p.x * 3.4 - t * 4.5 + warp.x * 3.0) * 0.5 + 0.5;
          float waveBand = exp(-pow(p.y - 0.12 * sin(p.x * 1.9 + t * 3.0), 2.0) * 14.0);
          col += mix(cyanCol, pinkCol, 0.35 + 0.35 * sin(t * 2.5)) * wave * waveBand * 0.085 * edgeX;

          // Optical filmic edge vignette (rich deep shadows, preserves detail)
          float vig = smoothstep(0.54, 1.38, length(p * vec2(0.86, 1.08)));
          col *= mix(1.0, 0.48, vig);

          // Gentle subtle center reading channel darkening for crisp Bengali prose contrast
          float centerDip = (1.0 - edgeX) * smoothstep(0.08, 0.22, uScroll);
          col *= mix(1.0, 0.76, centerDip);

          // Tiny ordered micro-dither to prevent 8-bit dark gradient banding
          float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
          gl_FragColor = vec4(max(vec3(0.0), col + dither), 1.0);
        }
      `,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.position.set(0, 0, -24);
    skyMesh.renderOrder = 0;
    scene.add(skyMesh);

    // -------------------------------------------------------------------------
    // 2. SUBTLE MOVING AURORA LIGHT WAVE CURTAINS (upper-left & upper-right)
    // -------------------------------------------------------------------------
    const auroraMats: THREE.ShaderMaterial[] = [];
    const auroraGeos: THREE.BufferGeometry[] = [];
    const auroraConfigs = [
      {
        x: -7.6,
        y: 3.1,
        z: -14.5,
        w: 12,
        h: 7.5,
        rotZ: -0.18,
        c1: 0x2cf2dc,
        c2: 0x8d5bff,
        phase: 0.4,
      },
      {
        x: 7.8,
        y: 2.6,
        z: -15.5,
        w: 13,
        h: 7.8,
        rotZ: 0.16,
        c1: 0x48e5ff,
        c2: 0xff6ec7,
        phase: 2.7,
      },
      {
        x: 0.4,
        y: 5.4,
        z: -17.5,
        w: 18,
        h: 5.6,
        rotZ: -0.05,
        c1: 0xc29eff,
        c2: 0xffe092,
        phase: 4.9,
      },
      {
        x: -8.6,
        y: -3.2,
        z: -16.2,
        w: 14,
        h: 6.4,
        rotZ: 0.14,
        c1: 0x3b6bff,
        c2: 0xd4a4ff,
        phase: 1.9,
      },
      {
        x: 8.8,
        y: -3.0,
        z: -16.8,
        w: 13.5,
        h: 6.2,
        rotZ: -0.15,
        c1: 0x9d6bff,
        c2: 0x48e5ff,
        phase: 3.8,
      },
    ];

    // -------------------------------------------------------------------------
    // 2B. DISTANT ROTATING SPIRAL GALAXIES (deep cosmic depth along flanks)
    // -------------------------------------------------------------------------
    const galaxyGeo = new THREE.PlaneGeometry(1, 1);
    const galaxyMats: THREE.ShaderMaterial[] = [];
    const galaxyMeshes: THREE.Mesh[] = [];
    const galaxySpecs = [
      {
        x: -10.8,
        y: 4.3,
        z: -20.5,
        sx: 6.8,
        sy: 4.1,
        rotZ: -0.34,
        core: 0xffe6a8,
        armA: 0x48e5ff,
        armB: 0x9d6bff,
        arms: 2,
        twist: 5.4,
        opacity: 0.34,
        phase: 0.6,
      },
      {
        x: 11.2,
        y: -3.6,
        z: -21.2,
        sx: 7.4,
        sy: 4.4,
        rotZ: 0.28,
        core: 0xffe0f6,
        armA: 0xb68eff,
        armB: 0xff72c6,
        arms: 2,
        twist: 6.2,
        opacity: 0.32,
        phase: 2.1,
      },
      {
        x: 9.8,
        y: 5.1,
        z: -22.2,
        sx: 5.2,
        sy: 2.4,
        rotZ: -0.22,
        core: 0xe6f8ff,
        armA: 0x2cf2dc,
        armB: 0x8d6bff,
        arms: 3,
        twist: 4.8,
        opacity: 0.26,
        phase: 4.2,
      },
    ];
    for (const g of galaxySpecs) {
      const gMat = createSpiralGalaxyMaterial(
        g.core,
        g.armA,
        g.armB,
        g.arms,
        g.twist,
        g.opacity,
        g.phase,
      );
      galaxyMats.push(gMat);
      const gMesh = new THREE.Mesh(galaxyGeo, gMat);
      gMesh.position.set(g.x, g.y, g.z);
      gMesh.scale.set(g.sx, g.sy, 1);
      gMesh.rotation.z = g.rotZ;
      gMesh.renderOrder = 1;
      scene.add(gMesh);
      galaxyMeshes.push(gMesh);
    }

    for (const cfg of auroraConfigs) {
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.h, 24, 1);
      auroraGeos.push(geo);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: cfg.phase },
          uColorA: { value: new THREE.Color(cfg.c1) },
          uColorB: { value: new THREE.Color(cfg.c2) },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.z += sin(uv.x * 5.0 + uTime * 0.42 + uPhase) * 0.85;
            p.y += cos(uv.x * 3.2 - uTime * 0.28 + uPhase) * 0.25;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;
          void main() {
            float sx = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
            float sy = smoothstep(0.0, 0.32, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
            float streaks =
              0.55 +
              0.28 * sin(vUv.x * 26.0 + uTime * 0.75 + uPhase) +
              0.17 * sin(vUv.x * 52.0 - uTime * 1.15);
            vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.88, vUv.y + sin(vUv.x * 3.0 + uTime * 0.3) * 0.18));
            float alpha = sx * sy * streaks * 0.11;
            gl_FragColor = vec4(col * alpha, alpha);
          }
        `,
      });
      auroraMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.rotation.z = cfg.rotZ;
      mesh.renderOrder = 1;
      scene.add(mesh);
    }

    // -------------------------------------------------------------------------
    // 3. VOLUMETRIC PRISMATIC GOD-RAY SHAFTS (framed softly on left & right)
    // -------------------------------------------------------------------------
    const rayGeo = new THREE.PlaneGeometry(3.8, 22);
    const rayMats: THREE.ShaderMaterial[] = [];
    const raySpecs = [
      { x: -9.8, y: 2.5, z: -12, rotZ: -0.34, color: 0x26c6ff, opacity: 0.085, phase: 0.0 },
      { x: -6.2, y: 3.6, z: -13.5, rotZ: -0.22, color: 0x2cf2dc, opacity: 0.055, phase: 1.5 },
      { x: 6.4, y: 3.4, z: -13.2, rotZ: 0.24, color: 0x9d6bff, opacity: 0.07, phase: 3.1 },
      { x: 9.8, y: 2.4, z: -11.8, rotZ: 0.35, color: 0xff72c6, opacity: 0.055, phase: 4.4 },
    ];
    for (const spec of raySpecs) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: spec.phase },
          uOpacity: { value: spec.opacity },
          uColor: { value: new THREE.Color(spec.color) },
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
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float across = sin(vUv.x * 3.14159265);
            across = pow(max(0.0, across), 2.2);
            float along = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
            float shimmer = 0.78 + 0.22 * sin(uTime * 0.45 + uPhase + vUv.x * 4.0);
            float a = across * along * uOpacity * shimmer;
            gl_FragColor = vec4(uColor * a, a);
          }
        `,
      });
      rayMats.push(mat);
      const mesh = new THREE.Mesh(rayGeo, mat);
      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.rotation.z = spec.rotZ;
      mesh.renderOrder = 2;
      scene.add(mesh);
    }

    // -------------------------------------------------------------------------
    // 4. DEPTH-STRATIFIED COSMIC STARFIELD, DIAMOND STARS, CONSTELLATIONS & DUST
    // -------------------------------------------------------------------------
    const densityMult = isMobile ? 0.65 : isUltra ? 1.28 : 1.05;
    const distantCount = Math.round(1120 * densityMult);
    const brightStarCount = Math.round(320 * densityMult);
    const goldenStarCount = Math.round(132 * densityMult);
    const dustCount = Math.round(240 * densityMult);
    const bokehCount = Math.round(46 * densityMult);
    const totalPts =
      distantCount + brightStarCount + goldenStarCount + dustCount + bokehCount;

    const positions = new Float32Array(totalPts * 3);
    const sizes = new Float32Array(totalPts);
    const phases = new Float32Array(totalPts);
    const speeds = new Float32Array(totalPts);
    const kinds = new Float32Array(totalPts);
    const colors = new Float32Array(totalPts * 3);

    const starColors = [
      new THREE.Color(0xf5faff), // Pearl white
      new THREE.Color(0x9eeeff), // Ice cyan
      new THREE.Color(0x48e5ff), // Luminous cyan
      new THREE.Color(0xdcc8ff), // Lavender
      new THREE.Color(0xffb4e6), // Soft magenta
      new THREE.Color(0xffe7a8), // Champagne gold
    ];
    const diamondStarColors = [
      new THREE.Color(0xffd466), // Champagne gold
      new THREE.Color(0xffe9aa), // Warm pearl gold
      new THREE.Color(0x7beeff), // Celestial cyan
      new THREE.Color(0xdfcbff), // Amethyst lavender
      new THREE.Color(0xf5faff), // Diamond pearl white
      new THREE.Color(0xff9cd8), // Soft magenta rose
    ];
    const bokehColors = [
      new THREE.Color(0x48e5ff),
      new THREE.Color(0x2cf2dc),
      new THREE.Color(0x9d6bff),
      new THREE.Color(0xff6ec7),
      new THREE.Color(0xffd466),
      new THREE.Color(0x00a8ff),
    ];

    let idx = 0;
    const pushPoint = (
      x: number,
      y: number,
      z: number,
      size: number,
      speed: number,
      kind: number,
      col: THREE.Color,
    ) => {
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;
      sizes[idx] = size;
      phases[idx] = Math.random() * Math.PI * 20;
      speeds[idx] = speed;
      kinds[idx] = kind;
      colors[idx * 3] = col.r;
      colors[idx * 3 + 1] = col.g;
      colors[idx * 3 + 2] = col.b;
      idx++;
    };

    // Far distant pinpoint stars (enormous sky depth)
    for (let i = 0; i < distantCount; i++) {
      const c = starColors[Math.floor(Math.random() * starColors.length)];
      pushPoint(
        (Math.random() - 0.5) * 52,
        (Math.random() - 0.5) * 30,
        -11 - Math.random() * 15,
        1.3 + Math.random() * 2.3,
        0.5 + Math.random() * 1.1,
        0,
        c,
      );
    }
    // Mid-depth luminous stars
    for (let i = 0; i < brightStarCount; i++) {
      const c = starColors[Math.floor(Math.random() * starColors.length)];
      pushPoint(
        (Math.random() - 0.5) * 42,
        (Math.random() - 0.5) * 24,
        -4.5 - Math.random() * 12,
        2.6 + Math.random() * 3.5,
        0.65 + Math.random() * 1.0,
        1,
        c,
      );
    }
    // Sparkling 4-point celestial diamond stars (champagne gold, cyan, lavender & pearl white)
    for (let i = 0; i < goldenStarCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const edgeBias = i < goldenStarCount * 0.74;
      const x = edgeBias
        ? side * (3.6 + Math.random() * 13.5)
        : (Math.random() - 0.5) * 26;
      const c = diamondStarColors[Math.floor(Math.random() * diamondStarColors.length)];
      pushPoint(
        x,
        (Math.random() - 0.5) * 20,
        -3.5 - Math.random() * 12,
        5.8 + Math.random() * 8.2,
        0.68 + Math.random() * 0.92,
        2,
        c,
      );
    }
    // Floating colorful cosmic dust
    for (let i = 0; i < dustCount; i++) {
      const c = bokehColors[Math.floor(Math.random() * bokehColors.length)];
      pushPoint(
        (Math.random() - 0.5) * 28,
        (Math.random() - 0.5) * 21,
        -6 + Math.random() * 11,
        2.1 + Math.random() * 3.8,
        0.38 + Math.random() * 0.72,
        3,
        c,
      );
    }
    // Edge-framed soft shallow-DoF colorful bokeh orbs
    for (let i = 0; i < bokehCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = side * (3.8 + Math.random() * 7.8);
      const c = bokehColors[i % bokehColors.length];
      pushPoint(
        x,
        (Math.random() - 0.5) * 16,
        -1.5 + Math.random() * 6.5,
        11 + Math.random() * 15,
        0.26 + Math.random() * 0.42,
        4,
        c,
      );
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    ptGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    ptGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    ptGeo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
    ptGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const ptMat = createStarfieldShaderMaterial(dpr, 0.58);
    const starPoints = new THREE.Points(ptGeo, ptMat);
    starPoints.renderOrder = 3;
    scene.add(starPoints);

    // -------------------------------------------------------------------------
    // 4B. SUBTLE 3D CONSTELLATION STAR MAPS (framing left, right & upper sky)
    // -------------------------------------------------------------------------
    const constellationClusters: Array<{
      nodes: Array<[number, number, number]>;
      edges: Array<[number, number]>;
      color: number;
    }> = [
      // Left upper wing constellation (cyan-gold crown)
      {
        color: 0x72e6ff,
        nodes: [
          [-12.2, 4.6, -13.5],
          [-9.8, 5.4, -13.2],
          [-8.1, 3.6, -12.8],
          [-10.4, 2.2, -13.0],
          [-13.0, 2.5, -13.8],
          [-6.4, 4.8, -13.6],
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 0],
          [1, 5],
        ],
      },
      // Right upper constellation (lavender-champagne spire)
      {
        color: 0xd8c2ff,
        nodes: [
          [11.8, 4.9, -13.6],
          [9.4, 5.5, -13.1],
          [7.8, 3.8, -12.7],
          [10.2, 2.4, -13.0],
          [12.8, 2.8, -13.9],
          [6.3, 4.7, -13.4],
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [1, 5],
          [2, 5],
        ],
      },
      // Left lower constellation (amethyst-cyan arc)
      {
        color: 0xffe49c,
        nodes: [
          [-11.6, -2.4, -12.9],
          [-9.1, -1.6, -12.4],
          [-7.4, -3.5, -12.6],
          [-9.8, -5.0, -13.1],
          [-12.4, -4.6, -13.5],
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
        ],
      },
      // Right lower constellation (cyan-magenta prism)
      {
        color: 0x7feaff,
        nodes: [
          [11.4, -2.2, -12.8],
          [8.9, -1.5, -12.3],
          [7.5, -3.6, -12.5],
          [10.1, -4.9, -13.1],
          [12.5, -4.3, -13.6],
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [0, 3],
        ],
      },
    ];

    const segVerts: number[] = [];
    const segColors: number[] = [];
    const nodeVerts: number[] = [];
    const nodeColors: number[] = [];
    const _tmpCol = new THREE.Color();

    for (const cluster of constellationClusters) {
      _tmpCol.setHex(cluster.color);
      for (const [aIdx, bIdx] of cluster.edges) {
        const a = cluster.nodes[aIdx];
        const b = cluster.nodes[bIdx];
        segVerts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        segColors.push(_tmpCol.r, _tmpCol.g, _tmpCol.b, _tmpCol.r, _tmpCol.g, _tmpCol.b);
      }
      for (const n of cluster.nodes) {
        nodeVerts.push(n[0], n[1], n[2]);
        nodeColors.push(_tmpCol.r, _tmpCol.g, _tmpCol.b);
      }
    }

    const constellationGeo = new THREE.BufferGeometry();
    constellationGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(segVerts, 3),
    );
    constellationGeo.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(segColors, 3),
    );
    const constellationMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const constellationLines = new THREE.LineSegments(constellationGeo, constellationMat);
    constellationLines.renderOrder = 2;
    scene.add(constellationLines);

    const constNodeGeo = new THREE.BufferGeometry();
    constNodeGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(nodeVerts, 3),
    );
    constNodeGeo.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(nodeColors, 3),
    );
    const constNodeMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowSpriteTexForConstellation(),
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const constNodePts = new THREE.Points(constNodeGeo, constNodeMat);
    constNodePts.renderOrder = 3;
    scene.add(constNodePts);

    function glowSpriteTexForConstellation() {
      return createGlowSpriteTexture();
    }

    // -------------------------------------------------------------------------
    // 5. ANIMATED SHOOTING STARS (blazing white-gold head + fading cyan/violet tail)
    // -------------------------------------------------------------------------
    const meteorGeo = new THREE.PlaneGeometry(3.8, 0.14);
    const shootingStars: ShootingStar[] = [];
    const meteorTints = [0x48e5ff, 0xffd466, 0xb88cff, 0xff82cf];

    const resetMeteor = (s: ShootingStar, initialDelay?: number) => {
      const fromLeft = Math.random() > 0.5;
      s.active = false;
      s.elapsed = 0;
      s.duration = 0.85 + Math.random() * 0.55;
      s.cooldown = initialDelay ?? 2.4 + Math.random() * 4.8;
      // Frame shooting stars nicely across upper and lateral sky arcs
      s.startX = fromLeft
        ? -14 - Math.random() * 5
        : 14 + Math.random() * 5;
      s.startY = 2.5 + Math.random() * 6.2;
      s.startZ = -8 - Math.random() * 7;
      s.dx = (fromLeft ? 1 : -1) * (10 + Math.random() * 7);
      s.dy = -(3.4 + Math.random() * 3.8);
      s.mesh.visible = false;
      s.mesh.rotation.z = Math.atan2(s.dy, s.dx);
    };

    const meteorCount = isMobile ? 2 : 4;
    for (let i = 0; i < meteorCount; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uAlpha: { value: 0 },
          uTailColor: { value: new THREE.Color(meteorTints[i % meteorTints.length]) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uAlpha;
          uniform vec3 uTailColor;
          varying vec2 vUv;
          void main() {
            // Head sits at vUv.x = 1.0, trailing tail fades to vUv.x = 0.0
            float lengthFade = pow(smoothstep(0.0, 0.96, vUv.x), 2.8);
            float widthFade = exp(-pow((vUv.y - 0.5) * 6.4, 2.0));
            float head = exp(-pow((vUv.x - 0.94) * 16.0, 2.0)) * exp(-pow((vUv.y - 0.5) * 4.2, 2.0));
            vec3 col = mix(uTailColor, vec3(1.0, 0.97, 0.86), clamp(head * 1.4 + smoothstep(0.78, 1.0, vUv.x) * 0.7, 0.0, 1.0));
            float a = (lengthFade * widthFade * 0.85 + head * 1.15) * uAlpha;
            if (a < 0.005) discard;
            gl_FragColor = vec4(col * a, a);
          }
        `,
      });
      const mesh = new THREE.Mesh(meteorGeo, mat);
      mesh.renderOrder = 5;
      scene.add(mesh);
      const star: ShootingStar = {
        mesh,
        mat,
        active: false,
        elapsed: 0,
        duration: 1.0,
        cooldown: 1.0,
        startX: 0,
        startY: 0,
        startZ: -10,
        dx: 12,
        dy: -5,
      };
      resetMeteor(star, 0.7 + i * 2.2);
      shootingStars.push(star);
    }

    // -------------------------------------------------------------------------
    // 6. ANIMATED CURVED STARLIGHT LIGHT TRAILS (framing outer left/right edges)
    // -------------------------------------------------------------------------
    const trailGeos: THREE.BufferGeometry[] = [];
    const trailMats: THREE.ShaderMaterial[] = [];
    const trailSpecs = [
      {
        pts: [
          new THREE.Vector3(-12.5, -5.8, -6.5),
          new THREE.Vector3(-9.2, -1.5, -4.8),
          new THREE.Vector3(-10.8, 2.6, -5.6),
          new THREE.Vector3(-7.6, 6.4, -7.2),
        ],
        c1: 0x48e5ff,
        c2: 0x2cf2dc,
        speed: 0.24,
        phase: 0.0,
      },
      {
        pts: [
          new THREE.Vector3(12.2, -6.0, -6.2),
          new THREE.Vector3(9.0, -1.2, -4.4),
          new THREE.Vector3(10.6, 2.9, -5.8),
          new THREE.Vector3(7.4, 6.8, -7.4),
        ],
        c1: 0xa77bff,
        c2: 0xff6ec7,
        speed: 0.21,
        phase: 2.1,
      },
      {
        pts: [
          new THREE.Vector3(-10.6, 6.2, -9.2),
          new THREE.Vector3(-7.8, 1.8, -8.0),
          new THREE.Vector3(-9.8, -2.6, -8.6),
          new THREE.Vector3(-6.8, -6.6, -9.5),
        ],
        c1: 0xffd466,
        c2: 0x48e5ff,
        speed: 0.17,
        phase: 4.3,
      },
      {
        pts: [
          new THREE.Vector3(10.4, 6.0, -9.0),
          new THREE.Vector3(7.9, 1.4, -7.6),
          new THREE.Vector3(9.6, -3.0, -8.5),
          new THREE.Vector3(7.0, -6.8, -9.4),
        ],
        c1: 0xff7ad0,
        c2: 0xffd466,
        speed: 0.19,
        phase: 5.5,
      },
    ];

    const activeTrails = isMobile ? trailSpecs.slice(0, 2) : trailSpecs;
    for (const sp of activeTrails) {
      const curve = new THREE.CatmullRomCurve3(sp.pts);
      const geo = new THREE.TubeGeometry(curve, 54, 0.032, 5, false);
      trailGeos.push(geo);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: sp.speed },
          uPhase: { value: sp.phase },
          uColorA: { value: new THREE.Color(sp.c1) },
          uColorB: { value: new THREE.Color(sp.c2) },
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
          uniform float uSpeed;
          uniform float uPhase;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;
          void main() {
            float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
            float pulsePos = fract(uTime * uSpeed + uPhase * 0.17);
            float distA = abs(vUv.x - pulsePos);
            distA = min(distA, 1.0 - distA);
            float pulse = exp(-distA * 11.0);

            float pulsePos2 = fract(pulsePos + 0.52);
            float distB = abs(vUv.x - pulsePos2);
            distB = min(distB, 1.0 - distB);
            float pulse2 = exp(-distB * 14.0) * 0.6;

            float ribbon = (0.08 + pulse * 0.68 + pulse2 * 0.5) * ends;
            vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.85, vUv.x));
            col = mix(col, vec3(1.0), pulse * 0.45);
            gl_FragColor = vec4(col * ribbon * 0.55, ribbon * 0.55);
          }
        `,
      });
      trailMats.push(mat);
      const trailMesh = new THREE.Mesh(geo, mat);
      trailMesh.renderOrder = 4;
      scene.add(trailMesh);
    }

    // -------------------------------------------------------------------------
    // 7. FLOATING 3D LUMINOUS FLOWERS (edge-framed so center prose stays calm)
    // -------------------------------------------------------------------------
    const petalGeo = createCurvedPetalGeo();
    const glowSpriteTex = createGlowSpriteTexture();
    const petalTints = ['cyan', 'pink', 'lavender', 'gold'] as const;
    const petalTextures: THREE.Texture[] = [glowSpriteTex];
    const petalMats: THREE.MeshPhysicalMaterial[] = [];
    const coreMats: THREE.SpriteMaterial[] = [];

    for (const tint of petalTints) {
      const tex = createBlossomPetalTexture(tint);
      petalTextures.push(tex);
      const emColor =
        tint === 'cyan'
          ? 0x48e5ff
          : tint === 'pink'
            ? 0xff74cc
            : tint === 'lavender'
              ? 0xb68eff
              : 0xffd466;
      petalMats.push(
        new THREE.MeshPhysicalMaterial({
          map: tex,
          emissive: new THREE.Color(emColor),
          emissiveMap: tex,
          emissiveIntensity: 0.44,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide,
          roughness: 0.28,
          metalness: 0.08,
          depthWrite: false,
        }),
      );
      coreMats.push(
        new THREE.SpriteMaterial({
          map: glowSpriteTex,
          color: tint === 'pink' ? 0xffe6b8 : 0xffdf80,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
    }

    const blossoms: FloatingBlossom[] = [];
    const blossomSpecs: Array<{
      side: -1 | 1;
      x: number;
      y: number;
      z: number;
      tintIdx: number;
      scale: number;
      petals: number;
    }> = [
      { side: -1, x: -7.9, y: 2.9, z: -1.8, tintIdx: 1, scale: 0.68, petals: 6 },
      { side: 1, x: 8.1, y: 2.4, z: -2.2, tintIdx: 0, scale: 0.72, petals: 6 },
      { side: -1, x: -6.9, y: -2.6, z: -2.6, tintIdx: 2, scale: 0.62, petals: 5 },
      { side: 1, x: 7.2, y: -2.9, z: -1.5, tintIdx: 3, scale: 0.56, petals: 6 },
      { side: -1, x: -9.4, y: 0.2, z: -4.2, tintIdx: 0, scale: 0.82, petals: 6 },
      { side: 1, x: 9.6, y: 0.5, z: -4.5, tintIdx: 1, scale: 0.78, petals: 5 },
      { side: -1, x: -5.8, y: 4.3, z: -5.5, tintIdx: 3, scale: 0.54, petals: 5 },
      { side: 1, x: 6.1, y: -4.4, z: -5.0, tintIdx: 2, scale: 0.64, petals: 6 },
    ];

    const blossomSubset = isMobile ? blossomSpecs.slice(0, 4) : blossomSpecs;
    for (let i = 0; i < blossomSubset.length; i++) {
      const sp = blossomSubset[i];
      const group = new THREE.Group();
      const pMat = petalMats[sp.tintIdx];
      // Outer petal whorl
      for (let p = 0; p < sp.petals; p++) {
        const pivot = new THREE.Group();
        pivot.rotation.y = (p / sp.petals) * Math.PI * 2;
        const mesh = new THREE.Mesh(petalGeo, pMat);
        mesh.rotation.x = 0.92;
        pivot.add(mesh);
        group.add(pivot);
      }
      // Delicate smaller inner petal whorl offset half-step
      for (let p = 0; p < sp.petals; p++) {
        const pivot = new THREE.Group();
        pivot.rotation.y = ((p + 0.5) / sp.petals) * Math.PI * 2;
        const mesh = new THREE.Mesh(petalGeo, pMat);
        mesh.scale.setScalar(0.62);
        mesh.rotation.x = 0.52;
        pivot.add(mesh);
        group.add(pivot);
      }
      const coreSprite = new THREE.Sprite(coreMats[sp.tintIdx]);
      coreSprite.scale.set(0.46, 0.46, 1);
      coreSprite.position.set(0, 0.08, 0);
      coreSprite.renderOrder = 6;
      group.add(coreSprite);

      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.renderOrder = 6;
        }
      });
      group.scale.setScalar(sp.scale);
      group.position.set(sp.x, sp.y, sp.z);
      scene.add(group);

      blossoms.push({
        group,
        coreSprite,
        side: sp.side,
        baseX: sp.x,
        baseY: sp.y,
        baseZ: sp.z,
        driftSpeed: 0.22 + (i % 4) * 0.07,
        spinX: (i % 2 === 0 ? 1 : -1) * 0.14,
        spinY: (i % 3 === 0 ? 1 : -1) * 0.24,
        spinZ: (i % 2 === 0 ? -1 : 1) * 0.1,
        phase: i * 1.45,
        baseScale: sp.scale,
      });
    }

    // -------------------------------------------------------------------------
    // 8. 10 REALISTIC 3D BUTTERFLIES (Cyan, Electric Blue, Sapphire, Violet, Purple, Aurora)
    //    Edge-balanced mid/background parallax orbits + 2 foreground sweeping flybys
    // -------------------------------------------------------------------------
    const bfShared = createButterflySharedAssets(isSoft, 0.34, maxAniso);
    const bgTracks: BgButterflyTrack[] = [];
    const bgSpecs: Array<{
      variant: ButterflyVariant;
      side: -1 | 1;
      cx: number;
      cy: number;
      cz: number;
      rx: number;
      ry: number;
      rz: number;
      speed: number;
      scale: number;
    }> = [
      { variant: 'cyan', side: -1, cx: -6.1, cy: 2.35, cz: -1.4, rx: 2.0, ry: 1.2, rz: 1.4, speed: 0.25, scale: 0.98 },
      { variant: 'violet', side: 1, cx: 6.3, cy: 1.95, cz: -1.7, rx: 1.9, ry: 1.12, rz: 1.35, speed: 0.23, scale: 0.94 },
      { variant: 'sapphire', side: -1, cx: -7.0, cy: -1.75, cz: -2.4, rx: 2.15, ry: 1.28, rz: 1.5, speed: 0.21, scale: 1.04 },
      { variant: 'electric', side: 1, cx: 6.7, cy: -2.15, cz: -2.1, rx: 2.05, ry: 1.14, rz: 1.4, speed: 0.24, scale: 0.98 },
      { variant: 'purple', side: -1, cx: -8.5, cy: 0.65, cz: -5.4, rx: 2.7, ry: 1.42, rz: 1.9, speed: 0.17, scale: 0.78 },
      { variant: 'aurora', side: 1, cx: 8.2, cy: 0.85, cz: -4.9, rx: 2.45, ry: 1.38, rz: 1.75, speed: 0.19, scale: 0.86 },
      { variant: 'purple', side: -1, cx: -5.3, cy: 3.75, cz: -6.2, rx: 2.3, ry: 0.95, rz: 1.45, speed: 0.16, scale: 0.66 },
      { variant: 'cyan', side: 1, cx: 5.6, cy: -3.55, cz: -5.8, rx: 2.2, ry: 1.05, rz: 1.55, speed: 0.18, scale: 0.72 },
    ];

    const activeBgSpecs = isMobile ? bgSpecs.slice(0, 4) : bgSpecs;
    for (let i = 0; i < activeBgSpecs.length; i++) {
      const s = activeBgSpecs[i];
      const bf = buildRealisticButterfly(bfShared, s.variant, {
        scale: s.scale,
        flapRate: 6.8 + (i % 4) * 1.1,
        flapPhase: i * 1.6,
        uniqueLighting: true,
      });
      scene.add(bf.group);
      bgTracks.push({
        bf,
        side: s.side,
        centerX: s.cx,
        centerY: s.cy,
        centerZ: s.cz,
        rx: s.rx,
        ry: s.ry,
        rz: s.rz,
        speed: s.speed,
        phase: i * 1.27,
        fig8: i % 2 === 0 ? 1 : 0.6,
        baseScale: bf.group.scale.x,
      });
    }

    // Occasional close-to-camera foreground sweeping flybys
    const flybys: FlybyTrack[] = [];
    const flybyVariants: Array<{
      v: ButterflyVariant;
      side: 1 | -1;
      period: number;
      offset: number;
      y: number;
    }> = [
      { v: 'aurora', side: 1, period: 17.5, offset: 2.8, y: 1.35 },
      { v: 'violet', side: -1, period: 22.0, offset: 11.5, y: -1.15 },
    ];

    for (let i = 0; i < (isMobile ? 1 : 2); i++) {
      const fv = flybyVariants[i];
      const bf = buildRealisticButterfly(bfShared, fv.v, {
        scale: 1.24,
        flapRate: 8.6 + i * 0.8,
        flapPhase: i * 2.4,
        uniqueLighting: true,
      });
      bf.group.visible = false;
      scene.add(bf.group);
      flybys.push({
        bf,
        period: fv.period,
        duration: 5.8,
        offset: fv.offset,
        side: fv.side,
        baseY: fv.y,
        arcH: 1.5,
        nearZ: 5.4,
        baseScale: bf.group.scale.x,
      });
    }

    // -------------------------------------------------------------------------
    // Responsive resize, pointer parallax, scroll uniform & lifecycle
    // -------------------------------------------------------------------------
    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerSmooth = new THREE.Vector2(0, 0);
    let scrollTarget = 0;
    let scrollSmooth = 0;
    let aspectScaleX = 1;
    let decorScale = 1;
    let isMobileViewport = false;

    const updateAspectScale = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const aspect = w / h;
      isMobileViewport = w < 640;
      if (isMobileViewport) {
        // Keep side butterflies & 3D blossoms gracefully visible inside portrait phone edges
        aspectScaleX = THREE.MathUtils.clamp(aspect / 1.65, 0.25, 0.54);
        decorScale = THREE.MathUtils.clamp(w / 520, 0.62, 0.86);
      } else {
        // Preserve desktop (>= 640px) horizontal layout & scale 100% identical
        aspectScaleX = THREE.MathUtils.clamp(aspect / 1.65, 0.56, 1.22);
        decorScale = 1;
      }
      for (const tr of bgTracks) {
        tr.bf.group.scale.setScalar(tr.baseScale * decorScale);
      }
      for (const fb of flybys) {
        fb.bf.group.scale.setScalar(fb.baseScale * (isMobileViewport ? decorScale * 0.92 : 1));
      }
    };
    updateAspectScale();

    let cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const refreshMaxScroll = () => {
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll));
    };

    const docRo = new ResizeObserver(refreshMaxScroll);
    docRo.observe(document.documentElement);

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateAspectScale();
      refreshMaxScroll();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || pausedRef.current) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    let isScrolling = false;
    let scrollIdleTimer = 0;
    const onScroll = () => {
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll));
      if (isMobile) {
        if (!isScrolling) {
          isScrolling = true;
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
        window.clearTimeout(scrollIdleTimer);
        scrollIdleTimer = window.setTimeout(() => {
          isScrolling = false;
          if (!disposed && !tabHidden && !contextLost) {
            lastTs = performance.now();
            scheduleNext();
          }
        }, 125);
      }
    };
    onScroll();

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
      scheduleNext();
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let tabHidden = document.hidden;
    let lastTs = performance.now();
    let elapsed = 0;

    const evalBgPos = (tr: BgButterflyTrack, time: number, out: THREE.Vector3) => {
      const a = time * tr.speed + tr.phase;
      const x = tr.centerX * aspectScaleX + Math.cos(a) * tr.rx * aspectScaleX;
      const y = tr.centerY + Math.sin(a * (1 + tr.fig8 * 0.5)) * tr.ry;
      const z = tr.centerZ + Math.sin(a * 0.85) * tr.rz;
      out.set(x, y, z);
    };

    const scheduleNext = () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      frameId = 0;
      timerId = 0;
      if (disposed || tabHidden || contextLost || (isMobile && isScrolling)) return;
      if (isSoft) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    let lastRenderTs = 0;
    const tick = () => {
      if (disposed || tabHidden || contextLost) return;
      if (isMobile && isScrolling) return;

      const now = performance.now();
      // Keep full native resolution & shaders while pacing background cosmos at steady 30fps on mobile.
      if (isMobile && lastRenderTs > 0 && now - lastRenderTs < 32) {
        scheduleNext();
        return;
      }
      const dt = Math.min((now - lastTs) / 1000, 0.06);
      lastTs = now;
      lastRenderTs = now;

      // Skip GPU work when paused externally
      if (pausedRef.current) {
        timerId = window.setTimeout(tick, 140);
        return;
      }

      elapsed += dt * motionScale;

      // Damped multi-layer camera parallax
      const damp = 1 - Math.exp(-dt * 3.8);
      pointerSmooth.lerp(pointerTarget, damp);
      scrollSmooth += (scrollTarget - scrollSmooth) * (1 - Math.exp(-dt * 4.5));

      camera.position.x = pointerSmooth.x * 0.55 + Math.sin(elapsed * 0.16) * 0.22;
      camera.position.y = pointerSmooth.y * 0.34 + Math.cos(elapsed * 0.13) * 0.14;
      camera.lookAt(pointerSmooth.x * 0.12, pointerSmooth.y * 0.08, -6);

      // Update sky dome, aurora waves, volumetric rays, particles & light trails
      skyMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uScroll.value = scrollSmooth;
      skyMat.uniforms.uPointer.value.copy(pointerSmooth);

      for (const am of auroraMats) am.uniforms.uTime.value = elapsed;
      for (let gi = 0; gi < galaxyMats.length; gi++) {
        galaxyMats[gi].uniforms.uTime.value = elapsed;
        const spec = galaxySpecs[gi];
        galaxyMeshes[gi].position.x = spec.x * Math.max(0.42, aspectScaleX);
        galaxyMeshes[gi].position.y = spec.y + (scrollSmooth - 0.5) * (gi === 1 ? -1.4 : 1.4);
      }
      for (const rm of rayMats) rm.uniforms.uTime.value = elapsed;
      for (const tm of trailMats) tm.uniforms.uTime.value = elapsed;

      ptMat.uniforms.uTime.value = elapsed;
      ptMat.uniforms.uScroll.value = scrollSmooth;

      // Subtle breathing shimmer & depth parallax on 3D constellations
      const constBreath = 0.17 + Math.sin(elapsed * 0.65) * 0.045;
      constellationMat.opacity = constBreath;
      constellationLines.position.y = (scrollSmooth - 0.5) * 0.9;
      constNodePts.position.y = constellationLines.position.y;
      constNodeMat.opacity = 0.76 + Math.sin(elapsed * 0.85) * 0.14;

      // Drift dynamic colorful lights along left & right cosmos flanks
      leftOrbLight.position.set(
        (-6.4 + Math.sin(elapsed * 0.38) * 1.4) * aspectScaleX,
        1.8 + Math.cos(elapsed * 0.31) * 2.1,
        1.8 + Math.sin(elapsed * 0.27) * 1.2,
      );
      leftOrbLight.intensity = 4.2 + Math.sin(elapsed * 0.42) * 0.22;

      rightOrbLight.position.set(
        (6.4 + Math.cos(elapsed * 0.34) * 1.4) * aspectScaleX,
        -1.2 + Math.sin(elapsed * 0.29) * 2.2,
        1.6 + Math.cos(elapsed * 0.25) * 1.2,
      );
      rightOrbLight.intensity = 4.0 + Math.cos(elapsed * 0.38) * 0.22;

      // Update shooting stars
      for (const s of shootingStars) {
        if (!s.active) {
          s.cooldown -= dt * (reducedMotion ? 0.15 : 1);
          if (s.cooldown <= 0) {
            s.active = true;
            s.elapsed = 0;
            s.mesh.visible = true;
          }
        } else {
          s.elapsed += dt;
          const p = s.elapsed / s.duration;
          if (p >= 1) {
            resetMeteor(s);
          } else {
            const ease = 1 - Math.pow(Math.max(0, 1 - p), 1.45);
            const meteorScaleX = isMobileViewport
              ? Math.max(0.32, aspectScaleX)
              : Math.max(0.8, aspectScaleX);
            s.mesh.position.set(
              (s.startX + s.dx * ease) * meteorScaleX,
              s.startY + s.dy * ease,
              s.startZ,
            );
            const alpha = Math.sin(p * Math.PI);
            s.mat.uniforms.uAlpha.value = alpha * alpha * 0.92;
          }
        }
      }

      // Update floating 3D luminous blossoms along outer viewport edges
      for (const fl of blossoms) {
        const t = elapsed * fl.driftSpeed + fl.phase;
        fl.group.position.set(
          (fl.baseX + Math.sin(t * 0.85) * 0.48) * aspectScaleX,
          fl.baseY + Math.cos(t * 0.65) * 0.56 + (scrollSmooth - 0.5) * (fl.side * 0.6 + 1.1),
          fl.baseZ + Math.sin(t * 0.5) * 0.4,
        );
        fl.group.rotation.set(
          0.55 + Math.sin(t * 0.7) * 0.35 + fl.spinX * elapsed * 0.25,
          t * fl.spinY,
          Math.cos(t * 0.55) * 0.28 + fl.spinZ * elapsed * 0.18,
        );
        const pulse = 1 + Math.sin(elapsed * 0.65 + fl.phase) * 0.025;
        fl.group.scale.setScalar(fl.baseScale * pulse * decorScale);
        fl.coreSprite.scale.setScalar(0.42 + Math.sin(elapsed * 0.85 + fl.phase) * 0.04);
      }

      // Update mid/background realistic 3D butterflies + depth parallax & dynamic proximity lighting
      for (const tr of bgTracks) {
        evalBgPos(tr, elapsed - 0.08, _posPrev);
        evalBgPos(tr, elapsed, _posCurr);
        evalBgPos(tr, elapsed + 0.08, _posNext);
        const depthParallax = THREE.MathUtils.clamp((tr.centerZ + 7) / 6.5, 0.15, 1.0) * 0.42;
        const pxOff = pointerSmooth.x * depthParallax;
        const pyOff = pointerSmooth.y * depthParallax * 0.55;
        _posCurr.x += pxOff;
        _posCurr.y += pyOff;

        tr.bf.group.position.copy(_posCurr);
        _vel.subVectors(_posNext, _posPrev);
        evalBgPos(tr, elapsed, _acc);
        _acc.multiplyScalar(-2).add(_posNext).add(_posPrev);

        if (_vel.lengthSq() > 0.00001) {
          const yaw = Math.atan2(_vel.x, _vel.z);
          const horiz = Math.hypot(_vel.x, _vel.z);
          const pitch = THREE.MathUtils.clamp(-Math.atan2(_vel.y, Math.max(horiz, 0.0001)) * 0.72, -0.34, 0.34);
          const accLeft = _acc.x * Math.cos(yaw) - _acc.z * Math.sin(yaw);
          const bank = THREE.MathUtils.clamp(-accLeft * 28, -0.38, 0.38);
          tr.bf.group.rotation.y = yaw;
          tr.bf.group.rotation.x = pitch;
          tr.bf.group.rotation.z = bank;
        }
        updateButterflyFlap(tr.bf, elapsed, 1);

        // Brighten wings softly when passing close to either drifting glowing orb light
        const dLSq = _posCurr.distanceToSquared(leftOrbLight.position);
        const dRSq = _posCurr.distanceToSquared(rightOrbLight.position);
        const nearL = dLSq < 38.44 ? 1 - Math.sqrt(dLSq) / 6.2 : 0;
        const nearR = dRSq < 38.44 ? 1 - Math.sqrt(dRSq) / 6.2 : 0;
        const prox = Math.max(nearL, nearR);
        _lightTint.setHex(nearL >= nearR ? 0x72f8ff : 0xcfa8ff);
        updateButterflyProximityLight(tr.bf, prox * prox, _lightTint, 0.24);
      }

      // Update occasional close-to-camera sweeping foreground butterfly flybys
      for (const fb of flybys) {
        const cycle = (elapsed + fb.offset) % fb.period;
        if (cycle < fb.duration && !reducedMotion) {
          const u = cycle / fb.duration;
          const ease = u * u * (3 - 2 * u);
          const x = fb.side * (-11.5 + ease * 23.0) * aspectScaleX + pointerSmooth.x * 0.6;
          const y =
            fb.baseY +
            Math.sin(u * Math.PI) * fb.arcH +
            Math.sin(u * Math.PI * 3) * 0.25 +
            pointerSmooth.y * 0.35;
          const z = 1.2 + Math.sin(u * Math.PI) * (fb.nearZ - 1.2);
          _posCurr.set(x, y, z);

          const u2 = Math.min(1, u + 0.015);
          const e2 = u2 * u2 * (3 - 2 * u2);
          _posNext.set(
            fb.side * (-11.5 + e2 * 23.0) * aspectScaleX + pointerSmooth.x * 0.6,
            fb.baseY +
              Math.sin(u2 * Math.PI) * fb.arcH +
              Math.sin(u2 * Math.PI * 3) * 0.25 +
              pointerSmooth.y * 0.35,
            1.2 + Math.sin(u2 * Math.PI) * (fb.nearZ - 1.2),
          );

          fb.bf.group.visible = true;
          fb.bf.group.position.copy(_posCurr);
          _vel.subVectors(_posNext, _posCurr);
          if (_vel.lengthSq() > 0.00001) {
            const yaw = Math.atan2(_vel.x, _vel.z);
            const horiz = Math.hypot(_vel.x, _vel.z);
            fb.bf.group.rotation.y = yaw;
            fb.bf.group.rotation.x = THREE.MathUtils.clamp(-Math.atan2(_vel.y, Math.max(horiz, 0.0001)) * 0.7, -0.32, 0.32);
            fb.bf.group.rotation.z = fb.side * -0.22 * Math.cos(u * Math.PI);
          }
          updateButterflyFlap(fb.bf, elapsed, 1.15);

          const glowPeak = Math.sin(u * Math.PI);
          _lightTint.setHex(fb.bf.variant === 'violet' ? 0xd2b0ff : 0x8ef8ff);
          updateButterflyProximityLight(fb.bf, glowPeak * 0.65, _lightTint, 0.22);
        } else {
          fb.bf.group.visible = false;
        }
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (!tabHidden) {
        lastTs = performance.now();
        scheduleNext();
      } else {
        cancelAnimationFrame(frameId);
        window.clearTimeout(timerId);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (isMobile) {
      // Let hero typography and buttons paint cleanly before compiling 15+ WebGL shaders.
      frameId = requestAnimationFrame(() => {
        if (disposed || tabHidden || contextLost) return;
        if (!isSoft) {
          renderer.compile(scene, camera);
        }
        lastTs = performance.now();
        tick();
      });
    } else {
      if (!isSoft) {
        renderer.compile(scene, camera);
      }
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      window.clearTimeout(scrollIdleTimer);
      docRo.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);

      skyNoiseTex.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      auroraGeos.forEach((g) => g.dispose());
      auroraMats.forEach((m) => m.dispose());
      galaxyGeo.dispose();
      galaxyMats.forEach((m) => m.dispose());
      rayGeo.dispose();
      rayMats.forEach((m) => m.dispose());
      ptGeo.dispose();
      ptMat.dispose();
      constellationGeo.dispose();
      constellationMat.dispose();
      constNodeGeo.dispose();
      disposeCanvasTexture(constNodeMat.map);
      constNodeMat.dispose();
      meteorGeo.dispose();
      shootingStars.forEach((s) => s.mat.dispose());
      trailGeos.forEach((g) => g.dispose());
      trailMats.forEach((m) => m.dispose());
      petalGeo.dispose();
      petalMats.forEach((m) => m.dispose());
      coreMats.forEach((m) => m.dispose());
      petalTextures.forEach((t) => disposeCanvasTexture(t));
      bfShared.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010618]"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 15% 25%, rgba(0, 168, 255, 0.26), transparent 65%), radial-gradient(ellipse 55% 48% at 85% 30%, rgba(157, 107, 255, 0.28), transparent 65%), radial-gradient(ellipse 45% 42% at 82% 78%, rgba(255, 110, 199, 0.18), transparent 64%), radial-gradient(ellipse 50% 45% at 18% 76%, rgba(44, 242, 220, 0.18), transparent 65%), radial-gradient(ellipse 42% 36% at 52% 14%, rgba(255, 212, 102, 0.12), transparent 64%), linear-gradient(180deg, #010514 0%, #020B25 50%, #010514 100%)',
          }}
        />
        {/* Crisp starfield fallback pattern */}
        <div
          className="absolute inset-0 opacity-75"
          style={{
            backgroundImage:
              'radial-gradient(1.2px 1.2px at 8% 14%, #F5FAFF, transparent), radial-gradient(1.6px 1.6px at 18% 42%, #FFD466, transparent), radial-gradient(1.2px 1.2px at 26% 78%, #48E5FF, transparent), radial-gradient(1.5px 1.5px at 38% 18%, #D8C2FF, transparent), radial-gradient(1.2px 1.2px at 54% 84%, #F5FAFF, transparent), radial-gradient(1.6px 1.6px at 68% 24%, #FFD466, transparent), radial-gradient(1.4px 1.4px at 78% 62%, #48E5FF, transparent), radial-gradient(1.5px 1.5px at 88% 36%, #FF9CD8, transparent), radial-gradient(1.2px 1.2px at 93% 82%, #F5FAFF, transparent)',
            backgroundSize: '420px 320px',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#010618]"
      style={{ contain: 'strict', transform: 'translate3d(0, 0, 0)' }}
    />
  );
}
