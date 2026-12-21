import * as THREE from 'three';
import {
  createButterflyWingTexture,
  type ButterflyColorVariant,
} from './webglHelpers';

export type ButterflyVariant = ButterflyColorVariant;

const ALL_VARIANTS: ButterflyVariant[] = [
  'cyan',
  'electric',
  'violet',
  'purple',
  'pink',
  'aurora',
  'sapphire',
];

const SHEEN_HEX: Record<ButterflyVariant, number> = {
  cyan: 0x72f8ff,
  electric: 0x3ec6ff,
  sapphire: 0x62d6ff,
  violet: 0xd0a8ff,
  purple: 0xe6b8ff,
  pink: 0xe8b4ff,
  aurora: 0x9ef8ff,
};

interface WingFlexUniform {
  value: number;
}

export interface ButterflySharedAssets {
  rightWingGeo: THREE.BufferGeometry;
  leftWingGeo: THREE.BufferGeometry;
  thoraxGeo: THREE.BufferGeometry;
  abdomenGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  eyeGeo: THREE.BufferGeometry;
  antennaLeftGeo: THREE.BufferGeometry;
  antennaRightGeo: THREE.BufferGeometry;
  antennaClubGeo: THREE.BufferGeometry;
  proboscisGeo: THREE.BufferGeometry;
  legGeo: THREE.BufferGeometry;
  bodyMat: THREE.MeshPhysicalMaterial;
  eyeMat: THREE.MeshPhysicalMaterial;
  wingMats: Record<ButterflyVariant, THREE.MeshPhysicalMaterial>;
  depthMats: Record<ButterflyVariant, THREE.MeshDepthMaterial>;
  clonedMats: THREE.MeshPhysicalMaterial[];
  baseEmissiveStrength: number;
  isSoftwareGl: boolean;
  textures: THREE.Texture[];
  dispose: () => void;
}

export interface RealisticButterflyInstance {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  antennaPivot: THREE.Group;
  wingMat: THREE.MeshPhysicalMaterial;
  flexUniform: WingFlexUniform | null;
  baseEmissive: number;
  variant: ButterflyVariant;
  flapRate: number;
  flapPhase: number;
  glideFreq: number;
  glideBias: number;
  baseScale: number;
  lastElapsed: number;
  accumTime: number;
}

/**
 * Builds a naturally cambered, fluted multi-segment sculpted butterfly wing half
 * so specular light, normal-mapped chitin veins, and iridescence catch real curvature.
 */
function createSculptedWingGeometry(side: 'left' | 'right', span = 0.6): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(span, span * 1.04, 18, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const rx = pos.getX(i);
    const ry = pos.getY(i);
    const u = THREE.MathUtils.clamp((rx + span / 2) / span, 0, 1); // 0 body hinge -> 1 outer wingtip
    const v = THREE.MathUtils.clamp(ry / (span * 0.52), -1, 1); // -1 hindwing -> +1 forewing

    // Aerodynamic airfoil camber + delicate hindwing scoop + subtle inter-vein corrugation
    const camber = Math.sin(u * Math.PI) * 0.056 - u * u * 0.022;
    const leadingSweep = v > 0 ? Math.pow(u, 1.3) * v * 0.02 : 0;
    const hindTwist = v < 0 ? Math.abs(v) * u * 0.036 : -v * u * 0.016;
    const veinFlute = Math.sin(v * 14.0 + u * 2.2) * 0.0052 * Math.sin(u * Math.PI);

    const x = side === 'right' ? u * span : -u * span;
    pos.setX(i, x);
    pos.setY(i, ry + leadingSweep);
    pos.setZ(i, camber + hindTwist + veinFlute);
  }
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a segmented, tapered anatomical butterfly abdomen using LatheGeometry
 * with 6 subtle tergite rings.
 */
function createSegmentedAbdomenGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 22;
  const len = 0.21;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 posterior tip -> 1 thorax junction
    const y = (t - 0.5) * len;
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.0175;
    const ring = 1.0 + Math.sin(t * Math.PI * 12) * 0.095 * Math.sin(t * Math.PI);
    const r = Math.max(0.0014, envelope * ring);
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a subtly sculpted plump thorax matching real Papilio/Morpho proportions.
 */
function createSculptedThoraxGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 14;
  const len = 0.135;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * len;
    const r = Math.max(0.002, Math.sin(t * Math.PI) * 0.026 * (0.92 + 0.14 * Math.sin(t * Math.PI * 3)));
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Attaches a lightweight vertex-level aeroelastic wingtip flex shader extension
 * onto MeshPhysicalMaterial so full PBR lighting, normal maps, iridescence, and sheen stay intact.
 */
function attachWingFlexShader(
  mat: THREE.MeshPhysicalMaterial,
  flexUniform: WingFlexUniform,
) {
  mat.customProgramCacheKey = () => 'dream-butterfly-wing-flex-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWingFlex = flexUniform;
    shader.vertexShader = `uniform float uWingFlex;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float wingDist = clamp(abs(position.x) / 0.6, 0.0, 1.0);
      float tipCurve = wingDist * wingDist;
      // Outer wingtip softly lags opposite flap velocity + slight trailing-edge feather twist
      float trailFactor = 1.0 + clamp(-position.z * 1.4, -0.35, 0.55);
      transformed.y -= uWingFlex * tipCurve * 0.115 * trailFactor;
      `,
    );
  };
}

/**
 * Creates shared reusable PBR geometries & iridescent normal/roughness-mapped wing materials
 * across all magical blue, cyan, sapphire, violet, purple, and aurora species.
 */
export function createButterflySharedAssets(
  isSoftwareGl: boolean,
  emissiveStrength = 0.52,
  maxAnisotropy = 4,
): ButterflySharedAssets {
  const rightWingGeo = createSculptedWingGeometry('right', 0.6);
  const leftWingGeo = createSculptedWingGeometry('left', 0.6);

  const thoraxGeo = createSculptedThoraxGeometry();
  const abdomenGeo = createSegmentedAbdomenGeometry();
  const headGeo = new THREE.SphereGeometry(0.022, 10, 10);
  const eyeGeo = new THREE.SphereGeometry(0.0115, 8, 8);

  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.006, 0.008, 0.012),
    new THREE.Vector3(-0.026, 0.036, 0.072),
    new THREE.Vector3(-0.058, 0.056, 0.128),
    new THREE.Vector3(-0.076, 0.062, 0.156),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.006, 0.008, 0.012),
    new THREE.Vector3(0.026, 0.036, 0.072),
    new THREE.Vector3(0.058, 0.056, 0.128),
    new THREE.Vector3(0.076, 0.062, 0.156),
  ]);
  const antennaLeftGeo = new THREE.TubeGeometry(curveL, 10, 0.0028, 5, false);
  const antennaRightGeo = new THREE.TubeGeometry(curveR, 10, 0.0028, 5, false);

  const antennaClubGeo = new THREE.SphereGeometry(0.0062, 7, 7);
  antennaClubGeo.scale(0.82, 0.72, 1.85);

  const proboscisGeo = new THREE.TorusGeometry(0.011, 0.0019, 5, 14, Math.PI * 1.45);
  proboscisGeo.rotateY(Math.PI / 2);

  const legCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.016, -0.022, -0.006),
    new THREE.Vector3(0.01, -0.044, -0.024),
  ]);
  const legGeo = new THREE.TubeGeometry(legCurve, 5, 0.0016, 4, false);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x071336,
    roughness: 0.44,
    metalness: 0.34,
    clearcoat: isSoftwareGl ? 0 : 0.45,
    clearcoatRoughness: 0.28,
    sheen: isSoftwareGl ? 0 : 0.85,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0x6ecaff),
    emissive: new THREE.Color(0x163c8c),
    emissiveIntensity: 0.24,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x050a1e,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    emissive: new THREE.Color(0x1e5ea8),
    emissiveIntensity: 0.2,
  });

  const textures: THREE.Texture[] = [];
  const wingMats = {} as Record<ButterflyVariant, THREE.MeshPhysicalMaterial>;
  const depthMats = {} as Record<ButterflyVariant, THREE.MeshDepthMaterial>;
  const clonedMats: THREE.MeshPhysicalMaterial[] = [];

  for (const v of ALL_VARIANTS) {
    const { map, normalMap, roughnessMap, emissiveMap } = createButterflyWingTexture(
      v,
      maxAnisotropy,
    );
    textures.push(map, normalMap, roughnessMap, emissiveMap);

    wingMats[v] = new THREE.MeshPhysicalMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap,
      roughness: 0.92, // modulated by roughnessMap: ~0.20 glossy iridescent scales, ~0.78 velvet chitin rim
      metalness: 0.26,
      emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: emissiveStrength,
      transparent: true,
      alphaTest: 0.06,
      opacity: 0.93,
      side: THREE.DoubleSide,
      clearcoat: isSoftwareGl ? 0 : 0.56,
      clearcoatRoughness: 0.18,
      iridescence: isSoftwareGl ? 0 : 0.96,
      iridescenceIOR: 1.46,
      iridescenceThicknessRange: [180, 460],
      sheen: isSoftwareGl ? 0 : 0.84,
      sheenRoughness: 0.3,
      sheenColor: new THREE.Color(SHEEN_HEX[v]),
      depthWrite: false,
    });

    // Alpha-tested depth material so PCFSoftShadowMap casts true scalloped wing silhouettes
    depthMats[v] = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
    });
  }

  return {
    rightWingGeo,
    leftWingGeo,
    thoraxGeo,
    abdomenGeo,
    headGeo,
    eyeGeo,
    antennaLeftGeo,
    antennaRightGeo,
    antennaClubGeo,
    proboscisGeo,
    legGeo,
    bodyMat,
    eyeMat,
    wingMats,
    depthMats,
    clonedMats,
    baseEmissiveStrength: emissiveStrength,
    isSoftwareGl,
    textures,
    dispose: () => {
      rightWingGeo.dispose();
      leftWingGeo.dispose();
      thoraxGeo.dispose();
      abdomenGeo.dispose();
      headGeo.dispose();
      eyeGeo.dispose();
      antennaLeftGeo.dispose();
      antennaRightGeo.dispose();
      antennaClubGeo.dispose();
      proboscisGeo.dispose();
      legGeo.dispose();
      bodyMat.dispose();
      eyeMat.dispose();
      for (const v of ALL_VARIANTS) {
        wingMats[v].dispose();
        depthMats[v].dispose();
      }
      for (const cm of clonedMats) cm.dispose();
      textures.forEach((t) => t.dispose());
    },
  };
}

/**
 * Instantiates a composite 10-part articulated 3D butterfly (head, twin glossy compound eyes,
 * coiled proboscis, velvety thorax, segmented abdomen, tucked legs, dual curved clubbed antennae,
 * and sculpted cambered normal-mapped iridescent wings with alpha-tested shadow silhouettes).
 */
export function buildRealisticButterfly(
  shared: ButterflySharedAssets,
  variant: ButterflyVariant,
  options?: {
    scale?: number;
    flapRate?: number;
    flapPhase?: number;
    castShadow?: boolean;
    uniqueLighting?: boolean;
  },
): RealisticButterflyInstance {
  const group = new THREE.Group();
  // YXZ ensures yaw (heading) applies first, then local pitch (nose up/down), then local roll (turn banking)
  group.rotation.order = 'YXZ';
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Primary silhouette: sculpted velvety thorax + segmented tapered abdomen
  const thorax = new THREE.Mesh(shared.thoraxGeo, shared.bodyMat);
  const abdomen = new THREE.Mesh(shared.abdomenGeo, shared.bodyMat);
  abdomen.position.set(0, -0.011, -0.142);
  abdomen.rotation.x = -0.11;

  // Head + twin compound eyes + delicate curled proboscis
  const head = new THREE.Mesh(shared.headGeo, shared.bodyMat);
  head.position.set(0, 0.008, 0.072);

  const eyeL = new THREE.Mesh(shared.eyeGeo, shared.eyeMat);
  eyeL.position.set(-0.0155, 0.011, 0.078);
  const eyeR = new THREE.Mesh(shared.eyeGeo, shared.eyeMat);
  eyeR.position.set(0.0155, 0.011, 0.078);

  const proboscis = new THREE.Mesh(shared.proboscisGeo, shared.eyeMat);
  proboscis.position.set(0, -0.008, 0.088);

  // Articulated antennae group with curved shafts & characteristic clubbed tips
  const antennaPivot = new THREE.Group();
  antennaPivot.position.set(0, 0.012, 0.072);
  const antL = new THREE.Mesh(shared.antennaLeftGeo, shared.bodyMat);
  const antR = new THREE.Mesh(shared.antennaRightGeo, shared.bodyMat);
  const clubL = new THREE.Mesh(shared.antennaClubGeo, shared.eyeMat);
  clubL.position.set(-0.077, 0.063, 0.158);
  clubL.rotation.set(-0.22, -0.42, 0);
  const clubR = new THREE.Mesh(shared.antennaClubGeo, shared.eyeMat);
  clubR.position.set(0.077, 0.063, 0.158);
  clubR.rotation.set(-0.22, 0.42, 0);
  antennaPivot.add(antL, antR, clubL, clubR);

  // Subtle tucked legs beneath thorax
  for (const zOff of [-0.018, 0.016]) {
    const legR = new THREE.Mesh(shared.legGeo, shared.bodyMat);
    legR.position.set(0.009, -0.016, zOff);
    const legL = new THREE.Mesh(shared.legGeo, shared.bodyMat);
    legL.position.set(-0.009, -0.016, zOff);
    legL.scale.x = -1;
    bodyPivot.add(legL, legR);
  }

  let wingMat = shared.wingMats[variant];
  let flexUniform: WingFlexUniform | null = null;
  if (options?.uniqueLighting) {
    wingMat = wingMat.clone();
    shared.clonedMats.push(wingMat);
    if (!shared.isSoftwareGl) {
      flexUniform = { value: 0 };
      attachWingFlexShader(wingMat, flexUniform);
    }
  }

  const leftWing = new THREE.Mesh(shared.leftWingGeo, wingMat);
  const rightWing = new THREE.Mesh(shared.rightWingGeo, wingMat);
  leftWing.position.set(-0.013, 0.012, 0.012);
  rightWing.position.set(0.013, 0.012, 0.012);

  if (options?.castShadow && !shared.isSoftwareGl) {
    thorax.castShadow = true;
    abdomen.castShadow = true;
    leftWing.castShadow = true;
    rightWing.castShadow = true;
    leftWing.customDepthMaterial = shared.depthMats[variant];
    rightWing.customDepthMaterial = shared.depthMats[variant];
  }

  bodyPivot.add(thorax, abdomen, head, eyeL, eyeR, proboscis, antennaPivot, leftWing, rightWing);

  const baseScale = options?.scale ?? 1;
  group.scale.setScalar(baseScale);

  return {
    group,
    bodyPivot,
    leftWing,
    rightWing,
    antennaPivot,
    wingMat,
    flexUniform,
    baseEmissive: shared.baseEmissiveStrength,
    variant,
    flapRate: options?.flapRate ?? 7.4 + Math.random() * 2.6,
    flapPhase: options?.flapPhase ?? Math.random() * Math.PI * 2,
    glideFreq: 0.36 + Math.random() * 0.34,
    glideBias: Math.random() * Math.PI * 2,
    baseScale,
    lastElapsed: -1,
    accumTime: 0,
  };
}

const _white = new THREE.Color(0xffffff);

/**
 * Dynamically enhances a butterfly's translucent wing illumination and reflection
 * when it glides near a glowing light source (e.g. opening book spine or celestial portal).
 * Zero allocations inside the render loop.
 */
export function updateButterflyProximityLight(
  bf: RealisticButterflyInstance,
  proximity01: number,
  lightTint: THREE.Color,
  boostAmount = 0.56,
) {
  const p = Math.max(0, Math.min(1, proximity01));
  bf.wingMat.emissiveIntensity = bf.baseEmissive + p * boostAmount;
  bf.wingMat.emissive.copy(_white).lerp(lightTint, p * 0.38);
}

/**
 * Updates realistic asymmetric flap-and-glide Lepidoptera kinematics:
 * powerful slightly faster downstroke for lift, aeroelastic wingtip flex lag,
 * trailing-edge pitch twist (pronation/supination), soaring open-wing glides,
 * opposing buoyant body bounce, and delicate antenna micro-sway.
 */
export function updateButterflyFlap(
  bf: RealisticButterflyInstance,
  elapsed: number,
  motionScale = 1,
) {
  // Accumulate scaled time incrementally so changing motionScale (e.g. burst speed)
  // smoothly speeds up wingbeats without ever jumping or reversing phase.
  if (bf.lastElapsed < 0) {
    bf.lastElapsed = elapsed;
    bf.accumTime = elapsed * motionScale;
  } else {
    const dt = THREE.MathUtils.clamp(elapsed - bf.lastElapsed, 0, 0.12);
    bf.lastElapsed = elapsed;
    bf.accumTime += dt * motionScale;
  }
  const t = bf.accumTime;
  const glideWave = Math.sin(t * bf.glideFreq + bf.glideBias);
  // Keep graceful flapping alive with brief buoyant gliding moments
  const flutterAmt = THREE.MathUtils.lerp(0.22, 1.0, THREE.MathUtils.smoothstep(glideWave, -0.78, -0.05));

  const phase = t * bf.flapRate + bf.flapPhase;
  // Asymmetric harmonic stroke: snappier downward powerbeat, gentler recovery sweep
  const rawStroke = Math.sin(phase) + 0.22 * Math.sin(phase * 2.0 - 0.52) + 0.04 * Math.cos(phase * 3.0);
  const strokeVel = Math.cos(phase) + 0.44 * Math.cos(phase * 2.0 - 0.52);

  const glideAngle = 0.24 + Math.sin(t * 1.85 + bf.flapPhase) * 0.065;
  const flapAngle = THREE.MathUtils.lerp(
    glideAngle,
    rawStroke * 0.86 + 0.18,
    flutterAmt,
  );

  bf.leftWing.rotation.z = -flapAngle;
  bf.rightWing.rotation.z = flapAngle;

  // Subtle aerodynamic wing pitch twist (feathers slightly on upstroke/downstroke)
  const wingTwist = -strokeVel * 0.11 * flutterAmt;
  bf.leftWing.rotation.x = wingTwist;
  bf.rightWing.rotation.x = wingTwist;

  // Live aeroelastic wingtip lag (GPU vertex flex, zero allocations)
  if (bf.flexUniform) {
    bf.flexUniform.value = THREE.MathUtils.clamp(strokeVel * flutterAmt, -1.25, 1.25);
  }

  // Opposing buoyant lift bounce & delicate thorax pitch oscillation
  bf.bodyPivot.position.y = -Math.sin(phase) * 0.03 * flutterAmt;
  bf.bodyPivot.rotation.x = 0.13 - Math.sin(phase - 0.25) * 0.075 * flutterAmt;

  // Delicate reactive antenna micro-bob
  bf.antennaPivot.rotation.x = Math.cos(phase) * 0.055 * flutterAmt + Math.sin(t * 2.4 + bf.flapPhase) * 0.025;
}
