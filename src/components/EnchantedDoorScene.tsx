import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createCarvedStoneNormalMap,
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
} from '../utils/butterfly3d';

interface EnchantedDoorSceneProps {
  className?: string;
}

const DOOR_W = 1.44;
const DOOR_BOTTOM = -2.02;
const DOOR_SPRING_Y = 0.56;
const DOOR_TOP = DOOR_SPRING_Y + DOOR_W; // 2.00
const DOOR_DEPTH = 0.14;
const DOOR_MAX_OPEN_RAD = 1.88; // ~108 deg graceful inward swing

// Pre-allocated math helpers outside render loop (zero GC churn)
const _pPrev = new THREE.Vector3();
const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _pVel = new THREE.Vector3();
const _pAcc = new THREE.Vector3();
const _lightTint = new THREE.Color();
const _tintCyan = new THREE.Color(0x48e5ff);
const _tintViolet = new THREE.Color(0x9d6bff);
const _tintGold = new THREE.Color(0xffd466);
const _tintPink = new THREE.Color(0xff7ec8);

/**
 * Generates paired high-resolution albedo + roughness canvas maps for one arched
 * royal door leaf. Left and right leaves carry matching halves of a celestial
 * star-crescent medallion that unite seamlessly along the center seam when closed.
 */
function createDoorLeafTextures(
  side: 'left' | 'right',
  maxAniso: number,
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const cw = 512;
  const ch = 1024;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = cw;
  colCanvas.height = ch;
  const ctx = colCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = cw;
  rCanvas.height = ch;
  const rctx = rCanvas.getContext('2d')!;

  // Base deep midnight-sapphire royal lacquered timber with vertical depth sheen
  const baseGrad = ctx.createLinearGradient(0, 0, cw, ch);
  baseGrad.addColorStop(0, '#0C1D4F');
  baseGrad.addColorStop(0.35, '#071336');
  baseGrad.addColorStop(0.7, '#0E1442');
  baseGrad.addColorStop(1, '#040B24');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, cw, ch);

  // Subtle vertical wood grain & celestial velvet texture
  rctx.fillStyle = '#929292'; // ~0.57 roughness for satin royal wood
  rctx.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 160; i++) {
    const gx = (i / 160) * cw + Math.sin(i * 1.9) * 3;
    ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(116, 178, 255, 0.045)' : 'rgba(2, 6, 22, 0.24)';
    ctx.lineWidth = 1.2 + (i % 4) * 0.45;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.bezierCurveTo(
      gx + Math.sin(i) * 8,
      ch * 0.35,
      gx - Math.cos(i * 0.7) * 8,
      ch * 0.7,
      gx + Math.sin(i * 0.5) * 4,
      ch,
    );
    ctx.stroke();

    rctx.strokeStyle = i % 2 === 0 ? 'rgba(190,190,190,0.08)' : 'rgba(105,105,105,0.08)';
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(gx, 0);
    rctx.lineTo(gx, ch);
    rctx.stroke();
  }

  // Soft interior radial nebula glow reflection painted on the upper leaf face
  const seamX = side === 'left' ? cw : 0;
  const innerGlow = ctx.createRadialGradient(seamX, ch * 0.46, 10, seamX, ch * 0.46, cw * 0.95);
  innerGlow.addColorStop(0, 'rgba(104, 232, 255, 0.22)');
  innerGlow.addColorStop(0.45, 'rgba(157, 107, 255, 0.12)');
  innerGlow.addColorStop(1, 'rgba(4, 11, 36, 0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(0, 0, cw, ch);

  // Mirror drawing space so seam always sits on x = cw in local drawing coords
  ctx.save();
  rctx.save();
  if (side === 'right') {
    ctx.translate(cw, 0);
    ctx.scale(-1, 1);
    rctx.translate(cw, 0);
    rctx.scale(-1, 1);
  }

  const goldGrad = ctx.createLinearGradient(0, 0, cw, ch);
  goldGrad.addColorStop(0, '#FFF2C6');
  goldGrad.addColorStop(0.35, '#F6C85A');
  goldGrad.addColorStop(0.7, '#C69022');
  goldGrad.addColorStop(1, '#FFE6A0');

  const drawGoldStroke = (w: number, alpha = 1) => {
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = w;
    ctx.globalAlpha = alpha;
    ctx.stroke();
    ctx.globalAlpha = 1;

    rctx.strokeStyle = '#303030'; // glossy polished metallic gold (~0.19 roughness)
    rctx.lineWidth = w + 1;
    rctx.stroke();
  };

  // Outer carved recessed border panel following vertical edge
  ctx.beginPath();
  ctx.moveTo(42, ch - 44);
  ctx.lineTo(42, 365);
  ctx.quadraticCurveTo(42, 130, cw - 36, 54);
  ctx.lineTo(cw - 36, ch - 44);
  ctx.closePath();
  rctx.beginPath();
  rctx.moveTo(42, ch - 44);
  rctx.lineTo(42, 365);
  rctx.quadraticCurveTo(42, 130, cw - 36, 54);
  rctx.lineTo(cw - 36, ch - 44);
  rctx.closePath();
  drawGoldStroke(8, 0.96);

  // Fine inner pinstripe filigree border
  ctx.beginPath();
  ctx.moveTo(64, ch - 66);
  ctx.lineTo(64, 372);
  ctx.quadraticCurveTo(64, 152, cw - 58, 78);
  ctx.lineTo(cw - 58, ch - 66);
  ctx.closePath();
  rctx.beginPath();
  rctx.moveTo(64, ch - 66);
  rctx.lineTo(64, 372);
  rctx.quadraticCurveTo(64, 152, cw - 58, 78);
  rctx.lineTo(cw - 58, ch - 66);
  rctx.closePath();
  drawGoldStroke(3.2, 0.85);

  // Lower carved royal panel rectangle with diamond inset
  ctx.beginPath();
  ctx.rect(92, 650, cw - 178, 280);
  rctx.beginPath();
  rctx.rect(92, 650, cw - 178, 280);
  drawGoldStroke(5, 0.9);

  // Recessed shadow fill inside lower panel
  ctx.fillStyle = 'rgba(2, 6, 22, 0.44)';
  ctx.fillRect(102, 660, cw - 198, 260);

  // Delicate diamond filigree inside lower panel
  const lcx = 92 + (cw - 178) * 0.5;
  const lcy = 790;
  ctx.beginPath();
  ctx.moveTo(lcx, 682);
  ctx.lineTo(lcx + 104, lcy);
  ctx.lineTo(lcx, 898);
  ctx.lineTo(lcx - 104, lcy);
  ctx.closePath();
  rctx.beginPath();
  rctx.moveTo(lcx, 682);
  rctx.lineTo(lcx + 104, lcy);
  rctx.lineTo(lcx, 898);
  rctx.lineTo(lcx - 104, lcy);
  rctx.closePath();
  drawGoldStroke(3.5, 0.82);

  // Center 4-point gold star inside lower panel
  const drawStar = (x: number, y: number, rOuter: number, rInner: number, fill: string) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    rctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) rctx.moveTo(px, py);
      else rctx.lineTo(px, py);
    }
    rctx.closePath();
    rctx.fillStyle = '#282828';
    rctx.fill();
  };
  drawStar(lcx, lcy, 36, 10, '#FFE49B');
  drawStar(lcx, lcy, 20, 6, '#9CF3FF');

  // Matching half of central celestial rose-compass medallion along the seam edge (x = cw)
  const medY = 445;
  for (const [rad, lw] of [
    [186, 5.5],
    [164, 2.2],
    [122, 4.0],
    [72, 2.5],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cw, medY, rad, Math.PI * 0.5, Math.PI * 1.5);
    rctx.beginPath();
    rctx.arc(cw, medY, rad, Math.PI * 0.5, Math.PI * 1.5);
    drawGoldStroke(lw, 0.94);
  }

  // Radiant golden starburst rays inside the central half-medallion
  for (let i = 0; i <= 8; i++) {
    const ang = Math.PI * 0.5 + (i / 8) * Math.PI;
    const isMajor = i % 2 === 0;
    const r0 = isMajor ? 28 : 72;
    const r1 = isMajor ? 182 : 162;
    ctx.beginPath();
    ctx.moveTo(cw + Math.cos(ang) * r0, medY + Math.sin(ang) * r0);
    ctx.lineTo(cw + Math.cos(ang) * r1, medY + Math.sin(ang) * r1);
    rctx.beginPath();
    rctx.moveTo(cw + Math.cos(ang) * r0, medY + Math.sin(ang) * r0);
    rctx.lineTo(cw + Math.cos(ang) * r1, medY + Math.sin(ang) * r1);
    drawGoldStroke(isMajor ? 3.8 : 2.0, isMajor ? 0.92 : 0.7);
  }

  // Glowing celestial starlight dots along upper arch filigree
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const ang = Math.PI + t * (Math.PI * 0.44);
    const sx = cw + Math.cos(ang) * (cw * 0.72);
    const sy = 360 + Math.sin(ang) * 240;
    drawStar(sx, sy, i % 2 === 0 ? 15 : 10, i % 2 === 0 ? 4.5 : 3, i % 2 === 0 ? '#FFE9A8' : '#7BF2FF');
  }

  // Engraved swirling baroque scroll corner near hinge
  ctx.beginPath();
  ctx.moveTo(86, 590);
  ctx.bezierCurveTo(135, 550, 210, 560, 240, 610);
  ctx.bezierCurveTo(210, 590, 145, 590, 96, 618);
  rctx.beginPath();
  rctx.moveTo(86, 590);
  rctx.bezierCurveTo(135, 550, 210, 560, 240, 610);
  drawGoldStroke(3.2, 0.86);

  // Subtle vertical luminous cyan/gold accent running down the seam edge
  const edgeGrad = ctx.createLinearGradient(cw - 14, 0, cw, 0);
  edgeGrad.addColorStop(0, 'rgba(72, 229, 255, 0)');
  edgeGrad.addColorStop(1, 'rgba(130, 244, 255, 0.34)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(cw - 14, 40, 14, ch - 80);

  ctx.restore();
  rctx.restore();

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.anisotropy = maxAniso;

  return { map, roughnessMap };
}

/**
 * Remaps UVs on extruded arch door leaves so the canvas filigree texture maps
 * cleanly [0..1] across the front & back faces of each leaf with zero stretching.
 */
function normalizeLeafUVs(geo: THREE.BufferGeometry, side: 'left' | 'right') {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const minX = side === 'left' ? 0 : -DOOR_W;
  const height = DOOR_TOP - DOOR_BOTTOM;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(
      i,
      THREE.MathUtils.clamp((x - minX) / DOOR_W, 0, 1),
      THREE.MathUtils.clamp((y - DOOR_BOTTOM) / height, 0, 1),
    );
  }
  uv.needsUpdate = true;
}

/**
 * Builds the swirling celestial energy doorway glowing behind the parting double doors.
 */
function createGatewayBackdropMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpen: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpen;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 p = (vUv - vec2(0.5, 0.46)) * vec2(1.6, 2.0);
        float r = length(p);
        float ang = atan(p.y, p.x);

        float swirl = ang + (1.4 - r) * 2.4 - uTime * 0.34;
        vec2 sUv = vec2(cos(swirl), sin(swirl)) * r * 2.6;
        float n1 = noise(sUv + uTime * 0.22);
        float n2 = noise(sUv * 2.1 - uTime * 0.28 + n1);
        float wisps = smoothstep(0.24, 0.88, n1 * 0.56 + n2 * 0.44);

        // Bright golden-white horizon light & cyan/amethyst dreamlike sky inside
        vec3 deepBlue = vec3(0.02, 0.08, 0.28);
        vec3 cyan = vec3(0.28, 0.9, 1.0);
        vec3 violet = vec3(0.62, 0.4, 1.0);
        vec3 pink = vec3(1.0, 0.48, 0.8);
        vec3 gold = vec3(1.0, 0.86, 0.48);
        vec3 whiteCore = vec3(1.0, 0.98, 0.95);

        float core = exp(-r * r * 2.6);
        float horizon = exp(-pow(vUv.y - 0.14, 2.0) * 18.0) * (1.0 - abs(vUv.x - 0.5) * 1.6);

        vec3 col = mix(deepBlue, cyan, wisps * 0.72 + core * 0.4);
        col = mix(col, violet, smoothstep(0.35, 0.92, sin(swirl * 1.8 + r) * 0.5 + 0.5) * 0.55);
        col = mix(col, pink, smoothstep(0.55, 0.95, cos(swirl * 2.4 - uTime * 0.25) * 0.5 + 0.5) * 0.28);
        col += mix(cyan, gold, 0.55 + 0.35 * sin(uTime * 0.5)) * horizon * 0.85;
        col += whiteCore * core * (0.42 + uOpen * 0.72);

        float intensity = mix(0.2, 1.0, smoothstep(0.02, 0.8, uOpen));
        float alpha = clamp((0.28 + wisps * 0.34 + core * 0.46 + horizon * 0.3) * intensity, 0.0, 0.88);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Volumetric sunbeam-like golden-cyan rays spilling forward as the doors open.
 */
function createLightRaysMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpen: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpen;
      varying vec2 vUv;

      void main() {
        float x = (vUv.x - 0.5) * 2.0;
        float spread = smoothstep(1.0, 0.12, abs(x));
        float lenFade = smoothstep(0.0, 0.14, vUv.y) * pow(1.0 - vUv.y, 1.65);
        float rays = 0.52 + 0.28 * sin(x * 16.0 + uTime * 0.42) + 0.2 * cos(x * 27.0 - uTime * 0.31);
        vec3 col = mix(vec3(0.32, 0.9, 1.0), vec3(1.0, 0.85, 0.48), smoothstep(0.85, 0.15, abs(x)));
        col = mix(col, vec3(0.75, 0.52, 1.0), vUv.y * 0.4);
        float openVis = smoothstep(0.04, 0.72, uOpen);
        float alpha = spread * lenFade * rays * openVis * 0.32;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function EnchantedDoorScene({ className = '' }: EnchantedDoorSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) {
      setDisabled(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = isSoftwareWebGL();
    const tier = getAdaptiveQualityTier();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setDisabled(true);
      return;
    }

    const w0 = Math.max(container.clientWidth, 280);
    const h0 = Math.max(container.clientHeight, 280);
    const dpr = isSoftwareGl
      ? 1
      : tier === 'mobile'
        ? Math.min(window.devicePixelRatio, 1.35)
        : Math.min(window.devicePixelRatio, 1.85);
    renderer.setSize(w0, h0);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x010514, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.96;
    envScene.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 60);
    camera.position.set(0, 0.06, 7.2);
    camera.lookAt(0, 0.02, 0);

    // Balanced royal warm/cool studio lighting rig
    scene.add(new THREE.HemisphereLight(0x98e6ff, 0x160a3b, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffeed4, 1.9);
    keyLight.position.set(3.8, 5.2, 6.4);
    scene.add(keyLight);
    const innerPortalLight = new THREE.PointLight(0xffdf8c, 0.8, 12, 1.45);
    innerPortalLight.position.set(0, 0.1, -0.55);
    scene.add(innerPortalLight);
    const cyanGlowLight = new THREE.PointLight(0x48e5ff, 3.2, 14, 1.4);
    cyanGlowLight.position.set(0, 0.35, 1.15);
    scene.add(cyanGlowLight);
    const leftLanternLight = new THREE.PointLight(0xffca68, 1.8, 7, 1.7);
    leftLanternLight.position.set(-1.92, 0.56, 0.52);
    scene.add(leftLanternLight);
    const rightLanternLight = new THREE.PointLight(0xffca68, 1.8, 7, 1.7);
    rightLanternLight.position.set(1.92, 0.56, 0.52);
    scene.add(rightLanternLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const carvedNormal = createCarvedStoneNormalMap(maxAniso);
    const leftTex = createDoorLeafTextures('left', maxAniso);
    const rightTex = createDoorLeafTextures('right', maxAniso);
    textures.push(carvedNormal, leftTex.map, leftTex.roughnessMap, rightTex.map, rightTex.roughnessMap);

    const masterGroup = new THREE.Group();
    masterGroup.position.set(0, 0.04, 0);
    scene.add(masterGroup);

    // PBR Materials with clear roughness/metalness contrast
    const stoneArchMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1f4d,
      normalMap: carvedNormal,
      normalScale: new THREE.Vector2(0.88, 0.88),
      roughness: 0.46,
      metalness: 0.58,
      clearcoat: 0.34,
      emissive: new THREE.Color(0x061b52),
      emissiveIntensity: 0.34,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffdf88,
      roughness: 0.16,
      metalness: 0.96,
      clearcoat: 0.88,
      clearcoatRoughness: 0.1,
      emissive: new THREE.Color(0x7a4e00),
      emissiveIntensity: 0.28,
    });
    const silverTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0f0ff,
      roughness: 0.18,
      metalness: 0.92,
      clearcoat: 0.8,
      emissive: new THREE.Color(0x1f8fff),
      emissiveIntensity: 0.3,
    });
    const crystalCyanMat = new THREE.MeshPhysicalMaterial({
      color: 0xeefcff,
      roughness: 0.06,
      metalness: 0.2,
      clearcoat: 1.0,
      emissive: new THREE.Color(0x48e5ff),
      emissiveIntensity: 0.92,
    });
    const crystalVioletMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7eaff,
      roughness: 0.07,
      metalness: 0.22,
      clearcoat: 1.0,
      emissive: new THREE.Color(0xb06eff),
      emissiveIntensity: 0.86,
    });
    const lanternCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffe9aa,
      transparent: true,
      opacity: 0.92,
    });
    const leftDoorMat = new THREE.MeshPhysicalMaterial({
      map: leftTex.map,
      roughnessMap: leftTex.roughnessMap,
      roughness: 0.85,
      metalness: 0.42,
      clearcoat: 0.56,
      clearcoatRoughness: 0.24,
      emissive: new THREE.Color(0x0c2466),
      emissiveIntensity: 0.22,
    });
    const rightDoorMat = new THREE.MeshPhysicalMaterial({
      map: rightTex.map,
      roughnessMap: rightTex.roughnessMap,
      roughness: 0.85,
      metalness: 0.42,
      clearcoat: 0.56,
      clearcoatRoughness: 0.24,
      emissive: new THREE.Color(0x0c2466),
      emissiveIntensity: 0.22,
    });
    const seamGlowMat = new THREE.MeshBasicMaterial({
      color: 0xbef6ff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    materials.push(
      stoneArchMat,
      goldMat,
      silverTrimMat,
      crystalCyanMat,
      crystalVioletMat,
      lanternCoreMat,
      leftDoorMat,
      rightDoorMat,
      seamGlowMat,
    );

    // 1. Monumental Beveled Arched Stone & Gold Frame
    const frameShape = new THREE.Shape();
    const outerR = DOOR_W + 0.42;
    frameShape.moveTo(-outerR, DOOR_BOTTOM - 0.14);
    frameShape.lineTo(outerR, DOOR_BOTTOM - 0.14);
    frameShape.lineTo(outerR, DOOR_SPRING_Y);
    frameShape.absarc(0, DOOR_SPRING_Y, outerR, 0, Math.PI, false);
    frameShape.closePath();

    const holePath = new THREE.Path();
    holePath.moveTo(-DOOR_W, DOOR_BOTTOM);
    holePath.lineTo(DOOR_W, DOOR_BOTTOM);
    holePath.lineTo(DOOR_W, DOOR_SPRING_Y);
    holePath.absarc(0, DOOR_SPRING_Y, DOOR_W, 0, Math.PI, false);
    holePath.closePath();
    frameShape.holes.push(holePath);

    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.048,
      bevelSegments: 3,
      curveSegments: 40,
    });
    frameGeo.translate(0, 0, -0.22);
    geometries.push(frameGeo);
    masterGroup.add(new THREE.Mesh(frameGeo, stoneArchMat));

    // Inner & Outer Metallic Gold Arch Moldings
    const innerArchMoldGeo = new THREE.TorusGeometry(DOOR_W + 0.025, 0.042, 12, 60, Math.PI);
    const outerArchMoldGeo = new THREE.TorusGeometry(outerR + 0.03, 0.032, 10, 64, Math.PI);
    geometries.push(innerArchMoldGeo, outerArchMoldGeo);

    const innerMold = new THREE.Mesh(innerArchMoldGeo, goldMat);
    innerMold.position.set(0, DOOR_SPRING_Y, 0.24);
    const outerMold = new THREE.Mesh(outerArchMoldGeo, silverTrimMat);
    outerMold.position.set(0, DOOR_SPRING_Y, 0.2);
    masterGroup.add(innerMold, outerMold);

    // Side vertical gold trim rails & flanking stone pillars with carved capitals
    const sideRailGeo = new THREE.BoxGeometry(0.065, DOOR_SPRING_Y - DOOR_BOTTOM + 0.04, 0.06);
    const pillarGeo = new THREE.BoxGeometry(0.32, DOOR_SPRING_Y - DOOR_BOTTOM + 0.16, 0.34);
    const capGeo = new THREE.BoxGeometry(0.46, 0.16, 0.44);
    const baseGeo = new THREE.BoxGeometry(0.48, 0.2, 0.46);
    geometries.push(sideRailGeo, pillarGeo, capGeo, baseGeo);

    for (const s of [-1, 1] as const) {
      const rail = new THREE.Mesh(sideRailGeo, goldMat);
      rail.position.set(s * (DOOR_W + 0.025), (DOOR_SPRING_Y + DOOR_BOTTOM) * 0.5, 0.24);
      masterGroup.add(rail);

      const pillar = new THREE.Mesh(pillarGeo, stoneArchMat);
      pillar.position.set(s * (outerR + 0.12), (DOOR_SPRING_Y + DOOR_BOTTOM) * 0.5 - 0.05, 0.1);
      masterGroup.add(pillar);

      const cap = new THREE.Mesh(capGeo, goldMat);
      cap.position.set(s * (outerR + 0.12), DOOR_SPRING_Y + 0.04, 0.12);
      masterGroup.add(cap);

      const pBase = new THREE.Mesh(baseGeo, goldMat);
      pBase.position.set(s * (outerR + 0.12), DOOR_BOTTOM - 0.08, 0.12);
      masterGroup.add(pBase);

      // Ornate glowing pillar lantern / sconce
      const lanternGroup = new THREE.Group();
      lanternGroup.position.set(s * (outerR + 0.12), DOOR_SPRING_Y + 0.36, 0.3);
      const lCapGeo = new THREE.ConeGeometry(0.15, 0.15, 6);
      const lBodyGeo = new THREE.CylinderGeometry(0.085, 0.068, 0.22, 6);
      const lBaseGeo = new THREE.ConeGeometry(0.1, 0.12, 6);
      geometries.push(lCapGeo, lBodyGeo, lBaseGeo);
      const lCap = new THREE.Mesh(lCapGeo, goldMat);
      lCap.position.y = 0.16;
      const lCore = new THREE.Mesh(lBodyGeo, lanternCoreMat);
      const lBot = new THREE.Mesh(lBaseGeo, goldMat);
      lBot.rotation.x = Math.PI;
      lBot.position.y = -0.15;
      lanternGroup.add(lCap, lCore, lBot);
      masterGroup.add(lanternGroup);
    }

    // Carved stone threshold step spanning beneath the archway
    const stepGeo = new THREE.BoxGeometry((outerR + 0.42) * 2, 0.22, 0.92);
    const stepTrimGeo = new THREE.BoxGeometry((outerR + 0.38) * 2, 0.045, 0.96);
    geometries.push(stepGeo, stepTrimGeo);
    const step = new THREE.Mesh(stepGeo, stoneArchMat);
    step.position.set(0, DOOR_BOTTOM - 0.19, 0.16);
    const stepTrim = new THREE.Mesh(stepTrimGeo, goldMat);
    stepTrim.position.set(0, DOOR_BOTTOM - 0.08, 0.16);
    masterGroup.add(step, stepTrim);

    // Royal Keystone Crown + Faceted Cyan Diamond Jewel + Arch Gem Accents
    const crownGemGeo = new THREE.OctahedronGeometry(0.19, 0);
    const archGemGeo = new THREE.OctahedronGeometry(0.072, 0);
    const crownBackingGeo = new THREE.BoxGeometry(0.46, 0.36, 0.24);
    geometries.push(crownGemGeo, archGemGeo, crownBackingGeo);

    const crownBack = new THREE.Mesh(crownBackingGeo, goldMat);
    crownBack.position.set(0, DOOR_SPRING_Y + outerR - 0.08, 0.2);
    const crownGem = new THREE.Mesh(crownGemGeo, crystalCyanMat);
    crownGem.position.set(0, DOOR_SPRING_Y + outerR - 0.02, 0.33);
    crownGem.scale.set(0.82, 1.38, 0.72);
    masterGroup.add(crownBack, crownGem);

    for (let i = 1; i <= 6; i++) {
      if (i === 3) continue; // skip center keystone
      const ang = (i / 6) * Math.PI;
      const gx = Math.cos(ang) * (DOOR_W + 0.22);
      const gy = DOOR_SPRING_Y + Math.sin(ang) * (DOOR_W + 0.22);
      const gem = new THREE.Mesh(archGemGeo, i % 2 === 0 ? crystalCyanMat : crystalVioletMat);
      gem.position.set(gx, gy, 0.27);
      gem.rotation.z = ang - Math.PI / 2;
      masterGroup.add(gem);
    }

    // 2. Sculpted Arched Glowing Gateway Backdrop (positioned behind full door swing radius to prevent clipping)
    const gwScale = 1.24;
    const gwW = DOOR_W * gwScale;
    const gwBot = DOOR_BOTTOM * gwScale;
    const gwSpringY = DOOR_SPRING_Y * gwScale;
    const gatewayShape = new THREE.Shape();
    gatewayShape.moveTo(-gwW, gwBot);
    gatewayShape.lineTo(gwW, gwBot);
    gatewayShape.lineTo(gwW, gwSpringY);
    gatewayShape.absarc(0, gwSpringY, gwW, 0, Math.PI, false);
    gatewayShape.closePath();

    const gatewayGeo = new THREE.ShapeGeometry(gatewayShape, 40);
    // Normalize UVs [0..1] across the arched gateway so shader coordinates stay centered
    const gwPos = gatewayGeo.attributes.position;
    const gwUv = gatewayGeo.attributes.uv;
    const gwH = gwSpringY + gwW - gwBot;
    for (let i = 0; i < gwPos.count; i++) {
      gwUv.setXY(
        i,
        (gwPos.getX(i) + gwW) / (gwW * 2),
        (gwPos.getY(i) - gwBot) / gwH,
      );
    }
    gwUv.needsUpdate = true;

    const gatewayMat = createGatewayBackdropMaterial();
    geometries.push(gatewayGeo);
    materials.push(gatewayMat);
    const gatewayMesh = new THREE.Mesh(gatewayGeo, gatewayMat);
    gatewayMesh.position.set(0, 0, -1.62);
    gatewayMesh.renderOrder = 1;
    masterGroup.add(gatewayMesh);

    // Subtle arched inner seam glow flaring brightly right as the double doors crack open
    const seamGlowGeo = new THREE.PlaneGeometry(0.11, DOOR_TOP - DOOR_BOTTOM - 0.1);
    seamGlowGeo.translate(0, (DOOR_TOP + DOOR_BOTTOM) * 0.5, 0.115);
    geometries.push(seamGlowGeo);
    const seamGlowMesh = new THREE.Mesh(seamGlowGeo, seamGlowMat);
    seamGlowMesh.renderOrder = 4;
    masterGroup.add(seamGlowMesh);

    // 3. Left & Right Hinged Sculpted Double Doors
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-DOOR_W, 0, 0.02);
    masterGroup.add(leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(DOOR_W, 0, 0.02);
    masterGroup.add(rightDoorPivot);

    // Left arched door leaf shape (local x: 0 hinge -> +DOOR_W seam)
    const leftLeafShape = new THREE.Shape();
    leftLeafShape.moveTo(0, DOOR_BOTTOM);
    leftLeafShape.lineTo(DOOR_W - 0.012, DOOR_BOTTOM);
    leftLeafShape.lineTo(DOOR_W - 0.012, DOOR_TOP);
    leftLeafShape.absarc(DOOR_W, DOOR_SPRING_Y, DOOR_W, Math.PI * 0.5, Math.PI, false);
    leftLeafShape.lineTo(0, DOOR_BOTTOM);
    leftLeafShape.closePath();

    const leftLeafGeo = new THREE.ExtrudeGeometry(leftLeafShape, {
      depth: DOOR_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 36,
    });
    leftLeafGeo.translate(0, 0, -DOOR_DEPTH * 0.5);
    normalizeLeafUVs(leftLeafGeo, 'left');
    geometries.push(leftLeafGeo);
    leftDoorPivot.add(new THREE.Mesh(leftLeafGeo, leftDoorMat));

    // Right arched door leaf shape (local x: 0 hinge -> -DOOR_W seam)
    const rightLeafShape = new THREE.Shape();
    rightLeafShape.moveTo(0, DOOR_BOTTOM);
    rightLeafShape.lineTo(0, DOOR_SPRING_Y);
    rightLeafShape.absarc(-DOOR_W, DOOR_SPRING_Y, DOOR_W, 0, Math.PI * 0.5, false);
    rightLeafShape.lineTo(-DOOR_W + 0.012, DOOR_BOTTOM);
    rightLeafShape.closePath();

    const rightLeafGeo = new THREE.ExtrudeGeometry(rightLeafShape, {
      depth: DOOR_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 36,
    });
    rightLeafGeo.translate(0, 0, -DOOR_DEPTH * 0.5);
    normalizeLeafUVs(rightLeafGeo, 'right');
    geometries.push(rightLeafGeo);
    rightDoorPivot.add(new THREE.Mesh(rightLeafGeo, rightDoorMat));

    // Raised gold seam astragal bars & sculpted 3D ring-pull door knockers
    const seamBarGeo = new THREE.BoxGeometry(0.055, DOOR_TOP - DOOR_BOTTOM - 0.06, 0.04);
    const knockerPlateGeo = new THREE.CylinderGeometry(0.145, 0.165, 0.042, 24);
    knockerPlateGeo.rotateX(Math.PI / 2);
    const knockerRingGeo = new THREE.TorusGeometry(0.125, 0.022, 10, 28);
    const knockerGemGeo = new THREE.OctahedronGeometry(0.055, 0);
    const hingeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.24, 12);
    geometries.push(seamBarGeo, knockerPlateGeo, knockerRingGeo, knockerGemGeo, hingeGeo);

    const buildDoorHardware = (pivot: THREE.Group, side: 'left' | 'right') => {
      const dir = side === 'left' ? 1 : -1;
      // Vertical gold edge molding at center seam
      const bar = new THREE.Mesh(seamBarGeo, goldMat);
      bar.position.set(dir * (DOOR_W - 0.03), (DOOR_TOP + DOOR_BOTTOM) * 0.5, DOOR_DEPTH * 0.5 + 0.022);
      pivot.add(bar);

      // Ornate knocker plate + ring pull + faceted crystal core
      const kx = dir * (DOOR_W - 0.34);
      const ky = -0.18;
      const kz = DOOR_DEPTH * 0.5 + 0.03;

      const plate = new THREE.Mesh(knockerPlateGeo, goldMat);
      plate.position.set(kx, ky, kz);
      const gem = new THREE.Mesh(knockerGemGeo, side === 'left' ? crystalCyanMat : crystalVioletMat);
      gem.position.set(kx, ky, kz + 0.032);
      const ring = new THREE.Mesh(knockerRingGeo, goldMat);
      ring.position.set(kx, ky - 0.095, kz + 0.032);
      pivot.add(plate, gem, ring);

      // Raised forged metallic hinges along outer jamb
      for (const hy of [-1.42, 0.18]) {
        const hMesh = new THREE.Mesh(hingeGeo, goldMat);
        hMesh.position.set(dir * 0.015, hy, DOOR_DEPTH * 0.5 + 0.025);
        pivot.add(hMesh);
      }
    };

    buildDoorHardware(leftDoorPivot, 'left');
    buildDoorHardware(rightDoorPivot, 'right');

    // 4. Volumetric Light Rays streaming out through the open doors
    const rayGeo = new THREE.PlaneGeometry(3.8, 3.6);
    rayGeo.translate(0, 1.8, 0);
    const rayMat = createLightRaysMaterial();
    geometries.push(rayGeo);
    materials.push(rayMat);

    const rayMeshA = new THREE.Mesh(rayGeo, rayMat);
    rayMeshA.position.set(0, -0.45, -0.18);
    rayMeshA.rotation.x = Math.PI * 0.42;
    rayMeshA.renderOrder = 5;

    const rayMeshB = new THREE.Mesh(rayGeo, rayMat);
    rayMeshB.position.set(0, -0.35, -0.05);
    rayMeshB.rotation.x = Math.PI * 0.5;
    rayMeshB.rotation.z = 0.08;
    rayMeshB.scale.set(0.86, 1.08, 1);
    rayMeshB.renderOrder = 5;
    masterGroup.add(rayMeshA, rayMeshB);

    // 5. GPU Stardust & 4-point Golden Sparkles floating out of the open doorway
    const pCount = tier === 'mobile' ? 90 : 170;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pSize = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    const pSpeed = new Float32Array(pCount);
    const pKind = new Float32Array(pCount);

    const palette = [0xf5faff, 0x48e5ff, 0xffd466, 0xa77bff, 0xff8ed8];
    const tmpCol = new THREE.Color();
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 2.9;
      pPos[i * 3 + 1] = DOOR_BOTTOM + Math.random() * (DOOR_TOP - DOOR_BOTTOM + 0.4);
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.6;
      const isStar = i % 3 === 0;
      pKind[i] = isStar ? 1.0 : 0.0;
      tmpCol.setHex(isStar ? 0xffdf88 : palette[i % palette.length]);
      pCol[i * 3] = tmpCol.r;
      pCol[i * 3 + 1] = tmpCol.g;
      pCol[i * 3 + 2] = tmpCol.b;
      pSize[i] = isStar ? 0.2 + Math.random() * 0.24 : 0.08 + Math.random() * 0.16;
      pPhase[i] = Math.random() * Math.PI * 2;
      pSpeed[i] = 0.28 + Math.random() * 0.42;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));
    pGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpeed, 1));
    pGeo.setAttribute('aKind', new THREE.BufferAttribute(pKind, 1));

    const pMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpen: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aKind;

        uniform float uTime;
        uniform float uOpen;
        uniform float uPixelRatio;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vKind;

        void main() {
          float zLoop = mod(position.z + 1.0 + uTime * aSpeed * (0.45 + uOpen * 0.65), 2.8) - 0.8;
          float driftX = position.x * (1.0 + max(0.0, zLoop) * 0.25) + sin(uTime * 0.65 + aPhase) * 0.22;
          float driftY = position.y + cos(uTime * 0.55 + aPhase * 1.4) * 0.16 + max(0.0, zLoop) * 0.12;
          vec4 mv = modelViewMatrix * vec4(driftX, driftY, zLoop, 1.0);
          float dist = max(1.0, -mv.z);
          float zFade = smoothstep(-0.8, 0.0, zLoop) * smoothstep(2.0, 0.6, zLoop);
          float tw = 0.68 + 0.32 * sin(uTime * 1.6 + aPhase * 3.0);
          vColor = aColor;
          vAlpha = zFade * tw * mix(0.28, 0.92, uOpen);
          vKind = aKind;
          gl_PointSize = clamp((aSize * uPixelRatio * 205.0) / dist, 1.6, 22.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vKind;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float shape = 0.0;
          if (vKind > 0.5) {
            float cx = exp(-abs(uv.y) * 26.0) * smoothstep(0.5, 0.0, abs(uv.x));
            float cy = exp(-abs(uv.x) * 26.0) * smoothstep(0.5, 0.0, abs(uv.y));
            shape = clamp(exp(-d * d * 40.0) + (cx + cy) * 0.78, 0.0, 1.0);
          } else {
            shape = exp(-d * d * 20.0);
          }
          float a = shape * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    geometries.push(pGeo);
    materials.push(pMat);
    const particles = new THREE.Points(pGeo, pMat);
    particles.frustumCulled = false;
    particles.renderOrder = 6;
    masterGroup.add(particles);

    // 6. Six Ultra-Realistic 3D Butterflies orbiting gracefully around the enchanted door
    const bfShared = createButterflySharedAssets(isSoftwareGl, 0.34, maxAniso);
    const bfSpecs: Array<{
      v: ButterflyVariant;
      rx: number;
      ry: number;
      rz: number;
      sp: number;
      ph: number;
      sc: number;
      rate: number;
    }> = [
      { v: 'cyan', rx: 2.35, ry: 1.75, rz: 1.15, sp: 0.42, ph: 0.2, sc: 0.96, rate: 8.3 },
      { v: 'pink', rx: 2.65, ry: 1.48, rz: 1.25, sp: -0.36, ph: 1.7, sc: 0.9, rate: 7.7 },
      { v: 'violet', rx: 2.02, ry: 2.05, rz: 0.98, sp: 0.5, ph: 3.1, sc: 0.84, rate: 9.0 },
      { v: 'electric', rx: 2.85, ry: 1.65, rz: 1.22, sp: -0.31, ph: 4.5, sc: 1.02, rate: 7.2 },
      { v: 'purple', rx: 2.18, ry: 1.26, rz: 1.35, sp: 0.4, ph: 5.4, sc: 0.88, rate: 8.6 },
      { v: 'aurora', rx: 3.0, ry: 1.98, rz: 1.42, sp: 0.29, ph: 2.5, sc: 1.08, rate: 8.0 },
    ];
    const bfRigs = bfSpecs.map((cfg) => {
      const rig = buildRealisticButterfly(bfShared, cfg.v, {
        scale: cfg.sc,
        flapRate: cfg.rate,
        flapPhase: cfg.ph,
        uniqueLighting: true,
      });
      masterGroup.add(rig.group);
      return { ...cfg, rig, baseScale: rig.group.scale.x };
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    let bfScaleX = 1;
    let targetOpen = 0;
    let currentOpen = 0;

    // Scroll-driven open/close calculation:
    // Closed (0) when scrolled above the section; smoothly swings WIDE OPEN (1) as user scrolls down;
    // closes right back down (0) when scrolling back up!
    const updateScrollTarget = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height * 0.5;
      const raw = THREE.MathUtils.clamp((vh * 0.96 - center) / (vh * 0.4), 0, 1);
      targetOpen = raw * raw * (3 - 2 * raw); // smoothstep easing
    };

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.position.z =
        w < 360 ? 11.4 : w < 440 ? 10.2 : w < 540 ? 9.1 : w < 860 ? 7.8 : 7.25;
      bfScaleX = w < 540 ? THREE.MathUtils.clamp(w / 500, 0.58, 0.9) : 1;
      const bfSizeScale = w < 540 ? THREE.MathUtils.clamp(w / 460, 0.72, 0.92) : 1;
      for (const bf of bfRigs) {
        bf.rig.group.scale.setScalar(bf.baseScale * bfSizeScale);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateScrollTarget();
    };
    onResize();
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let last = performance.now();
    let visible = false;
    let tabHidden = document.hidden;
    let lost = false;
    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let elapsed = 0;

    let isMobileScrolling = false;
    let mobileScrollIdleTimer = 0;
    const onScroll = () => {
      updateScrollTarget();
      if (tier !== 'mobile') return;
      if (!isMobileScrolling) {
        isMobileScrolling = true;
        stopLoop();
      }
      window.clearTimeout(mobileScrollIdleTimer);
      mobileScrollIdleTimer = window.setTimeout(() => {
        isMobileScrolling = false;
        if (!disposed && visible && !tabHidden && !lost) {
          last = performance.now();
          updateScrollTarget();
          scheduleNext();
        }
      }, 125);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !visible || tabHidden) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const update = (dt: number) => {
      const ms = prefersReducedMotion ? 0.16 : 1;
      elapsed += dt;

      // Weighted majestic exponential damping for door swing
      currentOpen = THREE.MathUtils.damp(currentOpen, targetOpen, prefersReducedMotion ? 10 : 4.2, dt);

      pointer.sx = THREE.MathUtils.damp(
        pointer.sx,
        prefersReducedMotion ? 0 : pointer.x,
        2.8,
        dt,
      );
      pointer.sy = THREE.MathUtils.damp(
        pointer.sy,
        prefersReducedMotion ? 0 : pointer.y,
        2.8,
        dt,
      );

      // Subtle architectural parallax tilt
      masterGroup.rotation.y = pointer.sx * 0.16 + Math.sin(elapsed * 0.2 * ms) * 0.035;
      masterGroup.rotation.x = pointer.sy * 0.08;

      // Double doors swing smoothly inward as user scrolls down & close when scrolling up
      const openAngle = currentOpen * DOOR_MAX_OPEN_RAD;
      leftDoorPivot.rotation.y = openAngle;
      rightDoorPivot.rotation.y = -openAngle;

      // Subtle floating gem bob & breathing light glow
      const pulse = 0.94 + Math.sin(elapsed * 0.85 * ms) * 0.06;
      crownGem.rotation.y = elapsed * 0.48 * ms;
      crownGem.position.y = DOOR_SPRING_Y + outerR - 0.02 + Math.sin(elapsed * 1.1 * ms) * 0.025;

      // Center seam sliver glows brightest while door is just cracking open
      const seamCrack = Math.exp(-Math.pow((currentOpen - 0.12) * 3.8, 2)) * 0.95 + (1 - currentOpen) * 0.45;
      seamGlowMat.opacity = seamCrack * pulse;

      // Light spilling out intensifies dramatically as the doors swing open
      innerPortalLight.intensity = 0.6 + currentOpen * 8.2 * pulse;
      cyanGlowLight.intensity = 2.6 + currentOpen * 2.8 * pulse;
      leftLanternLight.intensity = (1.5 + Math.sin(elapsed * 1.8 * ms) * 0.25) * pulse;
      rightLanternLight.intensity = (1.5 + Math.cos(elapsed * 1.7 * ms) * 0.25) * pulse;

      // Subtle warm-cool light tint shift
      const cycle = (Math.sin(elapsed * 0.36 * ms) * 0.5 + 0.5) * 3.0;
      if (cycle < 1.0) {
        _lightTint.copy(_tintCyan).lerp(_tintGold, cycle);
      } else if (cycle < 2.0) {
        _lightTint.copy(_tintGold).lerp(_tintViolet, cycle - 1.0);
      } else {
        _lightTint.copy(_tintViolet).lerp(_tintPink, cycle - 2.0);
      }
      innerPortalLight.color.copy(_tintGold).lerp(_lightTint, 0.35);

      // Update GLSL shader uniforms
      gatewayMat.uniforms.uTime.value = elapsed * ms;
      gatewayMat.uniforms.uOpen.value = currentOpen;
      rayMat.uniforms.uTime.value = elapsed * ms;
      rayMat.uniforms.uOpen.value = currentOpen;
      pMat.uniforms.uTime.value = elapsed * ms;
      pMat.uniforms.uOpen.value = currentOpen;

      // Animate 6 butterflies with smooth YXZ heading, pitch & centripetal banking
      const spreadBoost = 1 + currentOpen * 0.16;
      for (const bf of bfRigs) {
        const t = elapsed * bf.sp * ms + bf.ph;
        const step = 0.05 * Math.sign(bf.sp);
        const tp = t - step;
        const tn = t + step;
        const zPush = currentOpen * 0.55;
        _pPrev.set(
          Math.cos(tp) * bf.rx * bfScaleX * spreadBoost,
          Math.sin(tp * 1.12) * bf.ry * 0.72,
          Math.sin(tp) * bf.rz + zPush,
        );
        _pA.set(
          Math.cos(t) * bf.rx * bfScaleX * spreadBoost,
          Math.sin(t * 1.12) * bf.ry * 0.72,
          Math.sin(t) * bf.rz + zPush,
        );
        _pB.set(
          Math.cos(tn) * bf.rx * bfScaleX * spreadBoost,
          Math.sin(tn * 1.12) * bf.ry * 0.72,
          Math.sin(tn) * bf.rz + zPush,
        );
        bf.rig.group.position.copy(_pA);
        _pVel.subVectors(_pB, _pPrev);
        _pAcc.subVectors(_pB, _pA).sub(_pA).add(_pPrev);
        if (_pVel.lengthSq() > 0.000001) {
          const yaw = Math.atan2(_pVel.x, _pVel.z);
          const horiz = Math.hypot(_pVel.x, _pVel.z);
          const pitch = THREE.MathUtils.clamp(-Math.atan2(_pVel.y, Math.max(horiz, 0.0001)) * 0.65, -0.34, 0.34);
          const lateralAcc = _pAcc.x * Math.cos(yaw) - _pAcc.z * Math.sin(yaw);
          const bank = THREE.MathUtils.clamp(-lateralAcc * 36, -0.4, 0.4);
          bf.rig.group.rotation.y = yaw;
          bf.rig.group.rotation.x = pitch;
          bf.rig.group.rotation.z = bank;
        }
        const prox = THREE.MathUtils.clamp(1.0 - (_pA.length() - 1.2) / 2.4, 0, 1);
        updateButterflyProximityLight(bf.rig, prox * (0.4 + currentOpen * 0.6), _lightTint, 0.28);
        updateButterflyFlap(bf.rig, elapsed, ms);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.sx * 0.28, 2.5, dt);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.06 - pointer.sy * 0.16,
        2.5,
        dt,
      );
      camera.lookAt(0, 0.02, 0);
    };

    const stopLoop = () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      frameId = 0;
      timerId = 0;
    };

    const scheduleNext = () => {
      stopLoop();
      if (disposed || !visible || tabHidden || lost || isMobileScrolling) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !visible || tabHidden || lost || isMobileScrolling) {
        stopLoop();
        return;
      }
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.075);
      last = now;

      update(dt);
      renderer.render(scene, camera);
      scheduleNext();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[0]?.isIntersecting ?? false;
        if (nextVis && !visible) {
          visible = true;
          last = performance.now();
          updateScrollTarget();
          scheduleNext();
        } else if (!nextVis && visible) {
          visible = false;
          updateScrollTarget();
          stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    io.observe(container);

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (!tabHidden && visible) {
        last = performance.now();
        scheduleNext();
      } else if (tabHidden) {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      stopLoop();
    };
    const onRestored = () => {
      lost = false;
      if (visible && !tabHidden) {
        last = performance.now();
        scheduleNext();
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    updateScrollTarget();
    currentOpen = targetOpen;
    update(0.016);
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      window.clearTimeout(mobileScrollIdleTimer);
      stopLoop();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      bfShared.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => disposeCanvasTexture(t));
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (disabled) return null;
  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
}
