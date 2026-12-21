import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createCarvedStoneNormalMap,
  createRuneRingTexture,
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

interface MagicalPortalSceneProps {
  className?: string;
}

const _pPrev = new THREE.Vector3();
const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _pVel = new THREE.Vector3();
const _pAcc = new THREE.Vector3();
const _portalTint = new THREE.Color();
const _tintCyan = new THREE.Color(0x48e5ff);
const _tintViolet = new THREE.Color(0x9d6bff);
const _tintPink = new THREE.Color(0xff6ec7);
const _tintGold = new THREE.Color(0xffd466);

/**
 * Swirling translucent energy vortex shader with expanding concentric light wave ripples.
 * Center stays softly translucent so the uploaded starry portal path shines right through.
 */
function createPortalVortexMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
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
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float ang = atan(p.y, p.x);
        // Spiral coordinate warp
        float swirl = ang + (1.0 - r) * 3.4 - uTime * 0.42;
        vec2 swUv = vec2(cos(swirl), sin(swirl)) * r * 2.8;

        float n1 = noise(swUv + uTime * 0.22);
        float n2 = noise(swUv * 2.1 - uTime * 0.31 + n1 * 1.1);
        float filaments = smoothstep(0.28, 0.85, n1 * 0.55 + n2 * 0.45);

        // Luminous ring rim + delicate expanding wave pulses
        float rimGlow = exp(-pow((r - 0.88) * 9.5, 2.0));
        float innerMist = smoothstep(0.98, 0.25, r) * (0.14 + filaments * 0.26);
        float wave1 = exp(-pow(fract(r * 1.4 - uTime * 0.28) - 0.5, 2.0) * 90.0) * smoothstep(1.0, 0.35, r) * smoothstep(0.08, 0.4, r);
        float wave2 = exp(-pow(fract(r * 1.4 - uTime * 0.28 + 0.5) - 0.5, 2.0) * 110.0) * smoothstep(1.0, 0.4, r) * smoothstep(0.08, 0.4, r);

        vec3 sapphire = vec3(0.02, 0.28, 0.84);
        vec3 turquoise = vec3(0.14, 0.92, 0.86);
        vec3 cyan = vec3(0.28, 0.89, 1.0);
        vec3 violet = vec3(0.62, 0.42, 1.0);
        vec3 pink = vec3(1.0, 0.43, 0.78);
        vec3 gold = vec3(1.0, 0.83, 0.42);
        vec3 whiteCore = vec3(0.96, 0.99, 1.0);

        float bandViolet = smoothstep(0.35, 0.92, sin(swirl * 2.0 + r * 2.4) * 0.5 + 0.5);
        float bandPink = smoothstep(0.58, 0.98, cos(swirl * 3.0 - uTime * 0.35) * 0.5 + 0.5);
        float bandTurq = smoothstep(0.45, 0.92, sin(swirl * 2.5 - r * 3.2) * 0.5 + 0.5);

        vec3 col = mix(sapphire, cyan, filaments * 0.72 + rimGlow * 0.48);
        col = mix(col, turquoise, bandTurq * 0.34);
        col = mix(col, violet, bandViolet * 0.48);
        col = mix(col, pink, bandPink * 0.28 * filaments);
        col += whiteCore * rimGlow * 0.28;
        col += mix(cyan, gold, 0.42 + 0.35 * sin(uTime * 0.8 + ang * 2.0)) * wave1 * 0.48;
        col += mix(violet, pink, 0.45) * wave2 * 0.34;

        // Edge soft mask & translucent center window
        float outerMask = smoothstep(1.0, 0.8, r);
        float alpha = (innerMist * 0.66 + rimGlow * 0.62 + wave1 * 0.22 + wave2 * 0.16) * outerMask;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.74));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Volumetric flared cone rays projecting softly out through the portal ring.
 */
function createPortalVolumetricConeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      void main() {
        float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 0.65);
        float rays =
          0.5 +
          0.28 * sin(vUv.x * 62.8318 + uTime * 0.35) +
          0.22 * cos(vUv.x * 100.53 - uTime * 0.22);
        float lenFade = smoothstep(0.0, 0.16, vUv.y) * pow(1.0 - vUv.y, 1.85);
        float hueWave = sin(vUv.x * 18.8495 + uTime * 0.28) * 0.5 + 0.5;
        vec3 cCyan = vec3(0.24, 0.89, 1.0);
        vec3 cViolet = vec3(0.62, 0.42, 1.0);
        vec3 cPinkGold = mix(vec3(1.0, 0.45, 0.78), vec3(1.0, 0.82, 0.42), smoothstep(0.0, 0.45, 1.0 - vUv.y));
        vec3 col = mix(cCyan, cViolet, vUv.y * 0.58 + hueWave * 0.22);
        col = mix(col, cPinkGold, pow(hueWave, 3.0) * 0.34);
        float alpha = rays * lenFade * fresnel * 0.125;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function MagicalPortalScene({ className = '' }: MagicalPortalSceneProps) {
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
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x010514, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.92;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 60);
    camera.position.set(0, 0.08, 7.15);
    camera.lookAt(0, 0.05, 0);

    // Rich balanced-cosmos fantasy lighting rig
    scene.add(new THREE.HemisphereLight(0x88e6ff, 0x160a3b, 0.92));
    const keyLight = new THREE.DirectionalLight(0xffeed4, 1.65);
    keyLight.position.set(4.2, 5.6, 6.2);
    scene.add(keyLight);
    const portalCoreLight = new THREE.PointLight(0x48e5ff, 4.4, 15, 1.4);
    portalCoreLight.position.set(0, 0.1, 0.95);
    scene.add(portalCoreLight);
    const violetBackLight = new THREE.PointLight(0x9d6bff, 3.6, 15, 1.4);
    violetBackLight.position.set(-0.9, -0.5, -1.2);
    scene.add(violetBackLight);
    const magentaRimLight = new THREE.PointLight(0xff6ec7, 2.2, 13, 1.5);
    magentaRimLight.position.set(2.2, 1.4, 0.4);
    scene.add(magentaRimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const runeTex = createRuneRingTexture(maxAniso);
    const carvedNormal = createCarvedStoneNormalMap(maxAniso);
    textures.push(runeTex, carvedNormal);

    // Master Layered 3D Portal Group
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0.12, 0);
    scene.add(portalGroup);

    // Shared PBR Metallic-Stone & Luminous Crystal Materials
    const stoneMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c245a,
      normalMap: carvedNormal,
      normalScale: new THREE.Vector2(0.92, 0.92),
      roughness: 0.38,
      metalness: 0.72,
      clearcoat: 0.42,
      emissive: new THREE.Color(0x0b3ba0),
      emissiveIntensity: 0.38,
    });
    const goldTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xffdf88,
      roughness: 0.17,
      metalness: 0.96,
      clearcoat: 0.86,
      clearcoatRoughness: 0.12,
      emissive: new THREE.Color(0x7a4f00),
      emissiveIntensity: 0.24,
    });
    const brushedSilverMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0f2ff,
      roughness: 0.16,
      metalness: 0.94,
      clearcoat: 0.84,
      emissive: new THREE.Color(0x1f9cff),
      emissiveIntensity: 0.36,
    });
    const violetTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0b8ff,
      roughness: 0.2,
      metalness: 0.88,
      clearcoat: 0.78,
      emissive: new THREE.Color(0x8b4dff),
      emissiveIntensity: 0.48,
    });
    const coreEnergyTubeMat = new THREE.MeshBasicMaterial({
      color: 0x9ef4ff,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const crystalGemMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5faff,
      roughness: 0.08,
      metalness: 0.22,
      clearcoat: 1.0,
      emissive: new THREE.Color(0x48e5ff),
      emissiveIntensity: 0.78,
    });
    const roseGemMat = new THREE.MeshPhysicalMaterial({
      color: 0xffeef8,
      roughness: 0.08,
      metalness: 0.24,
      clearcoat: 1.0,
      emissive: new THREE.Color(0xff6ec7),
      emissiveIntensity: 0.72,
    });
    materials.push(
      stoneMetalMat,
      goldTrimMat,
      brushedSilverMat,
      violetTrimMat,
      coreEnergyTubeMat,
      crystalGemMat,
      roseGemMat,
    );

    // 1. Back Deep Outer Carved Ring (Layer Z = -0.45)
    const outerRingGroup = new THREE.Group();
    outerRingGroup.position.z = -0.42;
    portalGroup.add(outerRingGroup);

    const outerTorusGeo = new THREE.TorusGeometry(2.12, 0.095, 16, 84);
    const outerBeadGeo = new THREE.TorusGeometry(2.26, 0.024, 10, 84);
    const outerInnerGoldGeo = new THREE.TorusGeometry(1.99, 0.015, 8, 84);
    const lugGeo = new THREE.BoxGeometry(0.145, 0.29, 0.165);
    const lugGemGeo = new THREE.OctahedronGeometry(0.068, 0);
    geometries.push(outerTorusGeo, outerBeadGeo, outerInnerGoldGeo, lugGeo, lugGemGeo);

    outerRingGroup.add(new THREE.Mesh(outerTorusGeo, stoneMetalMat));
    outerRingGroup.add(new THREE.Mesh(outerBeadGeo, goldTrimMat));
    outerRingGroup.add(new THREE.Mesh(outerInnerGoldGeo, goldTrimMat));

    // 12 Radial Carved Keystone Lugs & Glowing Sapphire / Rose-Gold Crystal Inlays
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const isCardinal = i % 3 === 0;
      const lug = new THREE.Mesh(lugGeo, isCardinal ? goldTrimMat : stoneMetalMat);
      lug.position.set(Math.cos(a) * 2.13, Math.sin(a) * 2.13, 0.02);
      lug.rotation.z = a - Math.PI / 2;
      outerRingGroup.add(lug);

      if (isCardinal) {
        const gem = new THREE.Mesh(lugGemGeo, i % 6 === 0 ? crystalGemMat : roseGemMat);
        gem.position.set(Math.cos(a) * 2.13, Math.sin(a) * 2.13, 0.135);
        gem.scale.set(0.88, 1.42, 0.78);
        gem.rotation.z = a - Math.PI / 2;
        outerRingGroup.add(gem);
      }
    }

    // 2. Middle Tilted Luminous Astrolabe Ring (Layer Z = 0.0)
    const midRingGroup = new THREE.Group();
    portalGroup.add(midRingGroup);

    const midTorusGeo = new THREE.TorusGeometry(1.82, 0.045, 14, 76);
    const midCoreGeo = new THREE.TorusGeometry(1.74, 0.018, 10, 76);
    geometries.push(midTorusGeo, midCoreGeo);
    midRingGroup.add(new THREE.Mesh(midTorusGeo, brushedSilverMat));
    const coreEnergyTubeMesh = new THREE.Mesh(midCoreGeo, coreEnergyTubeMat);
    coreEnergyTubeMesh.renderOrder = 4;
    midRingGroup.add(coreEnergyTubeMesh);

    // Subtle arc segments along the middle ring for mechanical/arcane layering
    const arcGeo = new THREE.TorusGeometry(1.94, 0.016, 8, 28, Math.PI * 0.34);
    geometries.push(arcGeo);
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(arcGeo, violetTrimMat);
      arc.rotation.z = (i * Math.PI * 2) / 3;
      midRingGroup.add(arc);
    }

    // 3. Foreground Delicate Gimbal Light Ring (Layer Z = +0.26)
    const innerRingGroup = new THREE.Group();
    innerRingGroup.position.z = 0.26;
    portalGroup.add(innerRingGroup);

    const innerTorusGeo = new THREE.TorusGeometry(1.52, 0.022, 12, 72);
    const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
    geometries.push(innerTorusGeo, nodeGeo);
    innerRingGroup.add(new THREE.Mesh(innerTorusGeo, violetTrimMat));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const node = new THREE.Mesh(nodeGeo, i % 2 === 0 ? goldTrimMat : roseGemMat);
      node.position.set(Math.cos(a) * 1.52, Math.sin(a) * 1.52, 0.02);
      innerRingGroup.add(node);
    }

    // 4. Dual Counter-Rotating 1024px Prismatic Glowing Arcane Rune Discs
    const runeGeoA = new THREE.PlaneGeometry(4.68, 4.68);
    const runeMatA = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xffffff, // preserve true multicolored cyan/gold/violet/pink prismatic astrolabe
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const runeGeoB = new THREE.PlaneGeometry(3.86, 3.86);
    const runeMatB = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xe6c8ff,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    geometries.push(runeGeoA, runeGeoB);
    materials.push(runeMatA, runeMatB);
    const runeDiscA = new THREE.Mesh(runeGeoA, runeMatA);
    runeDiscA.position.z = -0.28;
    runeDiscA.renderOrder = 2;
    const runeDiscB = new THREE.Mesh(runeGeoB, runeMatB);
    runeDiscB.position.z = 0.1;
    runeDiscB.renderOrder = 3;
    portalGroup.add(runeDiscA, runeDiscB);

    // 5. Translucent Swirling Starlight Energy Vortex & Expanding Wave Ripples
    const vortexGeo = new THREE.PlaneGeometry(3.62, 3.62);
    const vortexMat = createPortalVortexMaterial();
    geometries.push(vortexGeo);
    materials.push(vortexMat);
    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    vortexMesh.position.z = -0.18;
    vortexMesh.renderOrder = 1;
    portalGroup.add(vortexMesh);

    // 6. Soft Volumetric Flared Light Ray Cone projecting outward toward camera
    const coneGeo = new THREE.CylinderGeometry(1.56, 2.75, 3.2, 48, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0, 1.45);
    const coneMat = createPortalVolumetricConeMaterial();
    geometries.push(coneGeo);
    materials.push(coneMat);
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.position.z = -0.2;
    coneMesh.renderOrder = 5;
    portalGroup.add(coneMesh);

    // 7. Depth-Aware GPU Spiraling Stardust, 4-Point Golden Stars & Soft Bokeh Orbs
    const pCount = tier === 'mobile' ? 110 : 210;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pSize = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    const pSpeed = new Float32Array(pCount);
    const pKind = new Float32Array(pCount); // 0 = dust, 1 = 4-point sparkle star, 2 = bokeh orb

    const palette = [0xf5faff, 0x48e5ff, 0x2cf2dc, 0xa77bff, 0xff6ec7, 0xffd466];
    const tmpCol = new THREE.Color();
    for (let i = 0; i < pCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.15 + Math.pow(Math.random(), 0.78) * 1.72;
      pPos[i * 3] = ang;
      pPos[i * 3 + 1] = rad;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.1; // depth cycle offset

      const isOrb = i % 10 === 0;
      const isStar = !isOrb && i % 4 === 0;
      pKind[i] = isOrb ? 2.0 : isStar ? 1.0 : 0.0;

      tmpCol.setHex(isStar && i % 8 === 0 ? 0xffd466 : palette[i % palette.length]);
      pCol[i * 3] = tmpCol.r;
      pCol[i * 3 + 1] = tmpCol.g;
      pCol[i * 3 + 2] = tmpCol.b;

      pSize[i] = isOrb
        ? 0.4 + Math.random() * 0.48
        : isStar
          ? 0.16 + Math.random() * 0.24
          : 0.08 + Math.random() * 0.19;
      pPhase[i] = Math.random() * Math.PI * 2;
      pSpeed[i] = (isOrb ? 0.24 : 0.42) + Math.random() * 0.48;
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
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aKind;

        uniform float uTime;
        uniform float uPixelRatio;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vKind;

        void main() {
          float zLoop = mod(position.z + 1.55 + uTime * aSpeed * 0.55, 3.1) - 1.55;
          float ang = position.x + uTime * (aSpeed * 0.46) * (aKind > 1.5 ? -0.6 : 1.0);
          float rad = position.y + sin(uTime * 0.72 + aPhase) * 0.15 + max(0.0, zLoop) * 0.22;

          vec3 pos = vec3(cos(ang) * rad, sin(ang) * rad, zLoop);
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          float dist = max(1.0, -mv.z);

          float zFade = smoothstep(-1.55, -0.5, zLoop) * smoothstep(1.55, 0.5, zLoop);
          float tw = 0.76 + 0.24 * sin(uTime * 1.05 + aPhase * 3.0);
          if (aKind > 0.5 && aKind < 1.5) {
            tw = 0.62 + 0.38 * pow(0.5 + 0.5 * sin(uTime * 1.2 + aPhase * 4.0), 1.6);
          }

          vColor = aColor;
          vAlpha = zFade * tw * (aKind > 1.5 ? 0.22 : 0.88);
          vKind = aKind;

          gl_PointSize = clamp((aSize * uPixelRatio * 205.0) / dist, 1.4, aKind > 1.5 ? 38.0 : 22.0);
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
          if (vKind > 1.5) {
            shape = smoothstep(0.5, 0.14, d) * 0.65;
          } else if (vKind > 0.5) {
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
    const portalParticles = new THREE.Points(pGeo, pMat);
    portalParticles.frustumCulled = false;
    portalParticles.renderOrder = 6;
    portalGroup.add(portalParticles);

    // 8. Six Ultra-Realistic Colorful 3D Butterflies orbiting through the portal rings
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
      { v: 'cyan', rx: 2.25, ry: 1.85, rz: 1.05, sp: 0.44, ph: 0.2, sc: 0.98, rate: 8.4 },
      { v: 'pink', rx: 2.58, ry: 1.52, rz: 1.28, sp: -0.36, ph: 1.7, sc: 0.92, rate: 7.7 },
      { v: 'violet', rx: 1.88, ry: 2.12, rz: 0.92, sp: 0.52, ph: 3.1, sc: 0.83, rate: 9.2 },
      { v: 'electric', rx: 2.78, ry: 1.72, rz: 1.18, sp: -0.32, ph: 4.5, sc: 1.04, rate: 7.2 },
      { v: 'purple', rx: 2.08, ry: 1.28, rz: 1.38, sp: 0.41, ph: 5.4, sc: 0.88, rate: 8.7 },
      { v: 'aurora', rx: 2.95, ry: 2.05, rz: 1.48, sp: 0.29, ph: 2.5, sc: 1.1, rate: 8.1 },
    ];
    const bfRigs = bfSpecs.map((cfg) => {
      const rig = buildRealisticButterfly(bfShared, cfg.v, {
        scale: cfg.sc,
        flapRate: cfg.rate,
        flapPhase: cfg.ph,
        uniqueLighting: true,
      });
      portalGroup.add(rig.group);
      return { ...cfg, rig, baseScale: rig.group.scale.x };
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    let bfScaleX = 1;
    let bfSizeScale = 1;
    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      // Preserve desktop (>= 860px) exactly at 7.05 while pulling narrow portrait cards back so portal & butterflies stay unclipped
      camera.position.z =
        w < 360 ? 11.2 : w < 440 ? 10.1 : w < 540 ? 9.1 : w < 860 ? 7.6 : 7.05;
      bfScaleX = w < 540 ? THREE.MathUtils.clamp(w / 500, 0.56, 0.88) : 1;
      bfSizeScale = w < 540 ? THREE.MathUtils.clamp(w / 460, 0.72, 0.92) : 1;
      for (const bf of bfRigs) {
        bf.rig.group.scale.setScalar(bf.baseScale * bfSizeScale);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !visible || tabHidden) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const update = (dt: number) => {
      const ms = prefersReducedMotion ? 0.14 : 1;
      elapsed += dt;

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

      // Gentle 3D perspective parallax revealing multi-layer ring depth
      portalGroup.rotation.y = pointer.sx * 0.24 + Math.sin(elapsed * 0.22 * ms) * 0.07;
      portalGroup.rotation.x = pointer.sy * 0.14 + Math.cos(elapsed * 0.18 * ms) * 0.04;

      // Independent concentric ring rotations & subtle astrolabe gimbal precession
      outerRingGroup.rotation.z = elapsed * 0.06 * ms;
      midRingGroup.rotation.z = -elapsed * 0.14 * ms;
      midRingGroup.rotation.x = Math.sin(elapsed * 0.32 * ms) * 0.1;
      midRingGroup.rotation.y = Math.cos(elapsed * 0.26 * ms) * 0.1;

      innerRingGroup.rotation.z = elapsed * 0.24 * ms;
      innerRingGroup.rotation.x = Math.cos(elapsed * 0.42 * ms) * 0.14;
      innerRingGroup.rotation.y = Math.sin(elapsed * 0.35 * ms) * 0.14;

      runeDiscA.rotation.z = elapsed * 0.09 * ms;
      runeDiscB.rotation.z = -elapsed * 0.17 * ms;

      // Update GLSL swirling vortex, volumetric rays & particle uniforms
      vortexMat.uniforms.uTime.value = elapsed * ms;
      coneMat.uniforms.uTime.value = elapsed * ms;
      pMat.uniforms.uTime.value = elapsed * ms;

      const pulse = 0.975 + Math.sin(elapsed * 0.55 * ms) * 0.025;
      portalCoreLight.intensity = 4.4 * pulse;
      violetBackLight.intensity = 3.6 * (1.0 - Math.sin(elapsed * 0.48 * ms) * 0.025);
      magentaRimLight.intensity = 2.2 * (1.0 + Math.cos(elapsed * 0.44 * ms) * 0.025);
      coreEnergyTubeMat.opacity = 0.68 * pulse;

      // Smooth cycling portal reflection tint (cyan -> violet -> pink -> warm gold)
      const cycle = (Math.sin(elapsed * 0.42 * ms) * 0.5 + 0.5) * 3.0;
      if (cycle < 1.0) {
        _portalTint.copy(_tintCyan).lerp(_tintViolet, cycle);
      } else if (cycle < 2.0) {
        _portalTint.copy(_tintViolet).lerp(_tintPink, cycle - 1.0);
      } else {
        _portalTint.copy(_tintPink).lerp(_tintGold, cycle - 2.0);
      }
      portalCoreLight.color.copy(_tintCyan).lerp(_portalTint, 0.35);

      // Update 6 orbiting 3D butterflies with smooth YXZ heading, pitch, banking & portal illumination
      for (const bf of bfRigs) {
        const t = elapsed * bf.sp * ms + bf.ph;
        const step = 0.05 * Math.sign(bf.sp);
        const tp = t - step;
        const tn = t + step;
        _pPrev.set(
          Math.cos(tp) * bf.rx * bfScaleX,
          Math.sin(tp * 1.15) * bf.ry * 0.72,
          Math.sin(tp) * bf.rz,
        );
        _pA.set(
          Math.cos(t) * bf.rx * bfScaleX,
          Math.sin(t * 1.15) * bf.ry * 0.72,
          Math.sin(t) * bf.rz,
        );
        _pB.set(
          Math.cos(tn) * bf.rx * bfScaleX,
          Math.sin(tn * 1.15) * bf.ry * 0.72,
          Math.sin(tn) * bf.rz,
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
        const distFromCore = _pA.length();
        const prox = THREE.MathUtils.clamp(1.0 - (distFromCore - 1.35) / 2.2, 0, 1);
        updateButterflyProximityLight(bf.rig, prox * pulse, _portalTint, 0.22);
        updateButterflyFlap(bf.rig, elapsed, ms);
      }

      // Gentle camera sway for spatial depth perception
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.sx * 0.35, 2.5, dt);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.08 - pointer.sy * 0.22,
        2.5,
        dt,
      );
      camera.lookAt(0, 0.08, 0);
    };

    const stopLoop = () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      frameId = 0;
      timerId = 0;
    };

    const scheduleNext = () => {
      stopLoop();
      if (disposed || !visible || tabHidden || lost) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !visible || tabHidden || lost) {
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
          scheduleNext();
        } else if (!nextVis && visible) {
          visible = false;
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

    update(0.016);
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      bfShared.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (disabled) return null;
  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
}
