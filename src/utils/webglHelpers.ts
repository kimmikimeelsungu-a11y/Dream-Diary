import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export type QualityTier = 'ultra' | 'high' | 'mobile' | 'software';

export type ButterflyColorVariant =
  | 'cyan'
  | 'electric'
  | 'violet'
  | 'purple'
  | 'pink'
  | 'aurora'
  | 'sapphire';

/**
 * Probes the WebGL2 renderer string once to detect software rasterizers
 * (SwiftShader, llvmpipe, WARP). Used solely to scale render cost & frame pacing.
 */
export function isSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = true;
    return true;
  }
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function getAdaptiveQualityTier(): QualityTier {
  if (isSoftwareWebGL()) return 'software';
  if (typeof window === 'undefined') return 'high';
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const isSmall = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
  if (isCoarse || isSmall) return 'mobile';
  if (cores >= 8 && mem >= 8 && window.innerWidth >= 1200) return 'ultra';
  return 'high';
}

/**
 * Deterministic fast hash for repeatable high-detail procedural textures.
 */
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Fast deterministic 32-bit integer lattice hash (~12x faster than Math.sin per pixel)
 * for valueNoise2D across 1024x1360 procedural PBR textures.
 */
function hash2i(ix: number, iy: number): number {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2i(xi, yi);
  const b = hash2i(xi + 1, yi);
  const c = hash2i(xi, yi + 1);
  const d = hash2i(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * Generates a tangent-space normal map from a grayscale height canvas using Sobel filtering.
 * Left in linear color space (NoColorSpace) for physically accurate PBR lighting.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;
  // Immediately release throwaway height-map bitmap memory on mobile browsers (never used after Sobel pass).
  heightCanvas.width = 0;
  heightCanvas.height = 0;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext('2d')!;
  const dst = oCtx.createImageData(w, h);
  const out = dst.data;

  const inv255Strength = strength / 255;
  const wMax = w - 1;
  const hMax = h - 1;

  for (let y = 0; y < h; y++) {
    const rowPrev = (y > 0 ? y - 1 : 0) * w;
    const rowCurr = y * w;
    const rowNext = (y < hMax ? y + 1 : hMax) * w;
    for (let x = 0; x < w; x++) {
      const xp = x > 0 ? x - 1 : 0;
      const xn = x < wMax ? x + 1 : wMax;

      const tl = src[(rowPrev + xp) << 2];
      const t = src[(rowPrev + x) << 2];
      const tr = src[(rowPrev + xn) << 2];
      const l = src[(rowCurr + xp) << 2];
      const r = src[(rowCurr + xn) << 2];
      const bl = src[(rowNext + xp) << 2];
      const b = src[(rowNext + x) << 2];
      const br = src[(rowNext + xn) << 2];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * inv255Strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * inv255Strength;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);

      const i = (rowCurr + x) << 2;
      out[i] = ((-dx * invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      out[i + 1] = ((-dy * invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      out[i + 2] = ((invLen * 0.5 + 0.5) * 255 + 0.5) | 0;
      out[i + 3] = 255;
    }
  }

  oCtx.putImageData(dst, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fully disposes a Three.js texture and zeroes any backing HTMLCanvasElement bitmap
 * so iOS Safari and low-RAM Android browsers reclaim memory immediately instead of OOM-crashing.
 */
export function disposeCanvasTexture(tex: THREE.Texture | null | undefined): void {
  if (!tex) return;
  const img = tex.image as unknown;
  tex.dispose();
  if (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
    img.width = 0;
    img.height = 0;
  }
}

/**
 * Software-WebGL-safe frame pacing using WebGL2 fenceSync so slow CPU draws
 * finish before queuing the next frame (never starving the main thread).
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  setTimer: (id: number) => void,
) {
  const gl = renderer.getContext();
  if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      setTimer(window.setTimeout(cb, 80));
      return;
    }
    const poll = () => {
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        setTimer(window.setTimeout(poll, 5));
      } else {
        gl.deleteSync(sync);
        setTimer(window.setTimeout(cb, 80));
      }
    };
    setTimer(window.setTimeout(poll, 5));
  } else {
    setTimer(window.setTimeout(cb, 90));
  }
}

/**
 * Custom GLSL Cinematic Split-Tone Color Grading ShaderPass for EffectComposer.
 * Preserves deep rich sapphire-black shadows (without crushing detail), boosts
 * perceptual vibrance naturally (never neon-clipping), separates cyan/violet/magenta
 * midtones, gently rolls off bright highlights, and applies a delicate optical vignette.
 */
export const CinematicColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uContrast: { value: 1.09 },
    uVibrance: { value: 0.24 },
    uVignette: { value: 0.28 },
    uPreserveAlpha: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uVibrance;
    uniform float uVignette;
    uniform float uPreserveAlpha;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = max(texel.rgb, vec3(0.0));

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));

      // Perceptual vibrance: lifts muted midtones while protecting already-saturated hues
      float maxC = max(col.r, max(col.g, col.b));
      float minC = min(col.r, min(col.g, col.b));
      float sat = maxC - minC;
      float vibAmt = uVibrance * (1.0 - clamp(sat * 1.15, 0.0, 1.0)) * smoothstep(0.015, 0.22, luma);
      col = mix(vec3(luma), col, 1.0 + vibAmt);

      // Subtle split-tone grading: deep sapphire shadows, hint of violet-rose midtones, crisp cyan-gold highs
      float shadowW = pow(clamp(1.0 - luma * 2.2, 0.0, 1.0), 1.6);
      float midW = clamp(1.0 - abs(luma - 0.36) * 2.8, 0.0, 1.0);
      float highW = smoothstep(0.55, 1.35, luma);

      col += vec3(0.002, 0.006, 0.018) * shadowW * (uPreserveAlpha > 0.5 ? texel.a : 1.0);
      col *= vec3(1.02, 1.0, 1.055) * midW + vec3(1.0) * (1.0 - midW);
      col += vec3(0.015, 0.018, 0.012) * highW;

      // Filmic S-curve contrast around dark-mode pivot
      float pivot = 0.22;
      col = max(vec3(0.0), (col - pivot) * uContrast + pivot);

      // Gentle highlight roll-off preserving luminous brilliance and vibrant saturation
      col = col / (1.0 + col * 0.12);

      // Subtle optical edge vignette (disabled when transparent canvas edge masks externally)
      if (uVignette > 0.001) {
        vec2 dv = (vUv - 0.5) * vec2(1.22, 1.08);
        float vig = smoothstep(0.42, 0.98, dot(dv, dv));
        col *= mix(1.0, 1.0 - uVignette, vig);
      }

      gl_FragColor = vec4(col, uPreserveAlpha > 0.5 ? texel.a : 1.0);
    }
  `,
};

export interface BookCoverPBRSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Generates a high-resolution physically based SAPPHIRE MOROCCO LEATHER & ORNATE 24K GOLD
 * FILIGREE book cover texture set: albedo (sRGB), Sobel normal map, cavity roughness,
 * gold metalness mask, and selective warm-gold / cyan-violet emissive map.
 * Pass `isBack = true` for a matching compass-embossed back cover without title lettering.
 */
export function createBookCoverPBRSet(
  maxAnisotropy: number,
  isBack = false,
): BookCoverPBRSet {
  const w = 1024;
  const h = 1360;

  const albedo = document.createElement('canvas');
  albedo.width = w;
  albedo.height = h;
  const aCtx = albedo.getContext('2d')!;

  const height = document.createElement('canvas');
  height.width = w;
  height.height = h;
  const hCtx = height.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = w;
  rough.height = h;
  const rCtx = rough.getContext('2d')!;

  const metal = document.createElement('canvas');
  metal.width = w;
  metal.height = h;
  const mCtx = metal.getContext('2d')!;
  mCtx.fillStyle = '#080808'; // non-metallic pebbled leather base
  mCtx.fillRect(0, 0, w, h);

  const emissive = document.createElement('canvas');
  emissive.width = w;
  emissive.height = h;
  const eCtx = emissive.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Rich multi-octave Morocco pebble-grain sapphire leather with subtle indigo-violet hand patina
  const aImg = aCtx.createImageData(w, h);
  const hImg = hCtx.createImageData(w, h);
  const rImg = rCtx.createImageData(w, h);
  const aData = aImg.data;
  const hData = hImg.data;
  const rData = rImg.data;

  // Hoist x-only exponential spine/hinge/coordinate curves out of the 1.39M pixel loop
  const nxArr = new Float32Array(w);
  const absNxArr = new Float32Array(w);
  const nxSq08Arr = new Float32Array(w);
  const spineProxArr = new Float32Array(w);
  const hingeGrooveArr = new Float32Array(w);
  const invW = 1 / w;
  const invH = 1 / h;
  for (let x = 0; x < w; x++) {
    const u = x * invW;
    const nx = (u - 0.5) * 2;
    nxArr[x] = nx;
    absNxArr[x] = Math.abs(nx);
    nxSq08Arr[x] = nx * nx * 0.8;
    const sp = isBack ? (1 - u) * 18 : u * 18;
    spineProxArr[x] = Math.exp(-sp * sp);
    const hg = (isBack ? u - 0.935 : u - 0.065) * 95;
    hingeGrooveArr[x] = Math.exp(-hg * hg);
  }

  for (let y = 0; y < h; y++) {
    const v = y * invH;
    const ny = (v - 0.5) * 2;
    const absNy = Math.abs(ny);
    const nySq065 = ny * ny * 0.65;
    const ny15 = ny * 1.5;
    const y145 = y * 0.145;
    const y34 = y * 0.34 + 9.1;
    const y055 = y * 0.055 + 23.8;
    const y09 = y * 0.09;
    const y0085 = y * 0.0085 + 6.2;
    const rowOffset = y * w;

    for (let x = 0; x < w; x++) {
      // Fine interlocking cellular pebble grain + micro skin wrinkles + broad antique patina
      const n1 = valueNoise2D(x * 0.145, y145);
      const n2 = valueNoise2D(x * 0.34 + 17.3, y34);
      const n3 = valueNoise2D(x * 0.055 + 41.2, y055);
      const crease = Math.abs(valueNoise2D(x * 0.032, y09) - 0.5) * 2.0;
      const macro = valueNoise2D(x * 0.0085 + 3.4, y0085);

      // Sharp pebble pores (dark troughs, softly rounded raised leather crowns)
      const rawGrain = n1 * 0.54 + n2 * 0.28 + n3 * 0.18;
      const pebble = Math.pow(Math.min(1, Math.max(0, rawGrain)), 1.32);
      const finePore = 1.0 - Math.pow(Math.max(0, 1.0 - rawGrain * 1.45), 2.2) * 0.42;

      const nx = nxArr[x];
      const absNx = absNxArr[x];
      const edgeDist = absNx > absNy ? absNx : absNy;
      const edgeDark = edgeDist > 0.68 ? Math.pow((edgeDist - 0.68) / 0.32, 1.75) * 0.45 : 0;
      const spineProx = spineProxArr[x];
      const hingeGroove = hingeGrooveArr[x];

      const violetSheen = (0.5 + 0.5 * Math.sin(nx * 1.9 + ny15)) * 0.45;
      const centerDist = 1.0 - (nxSq08Arr[x] + nySq065);
      const centerGlow = centerDist > 0 ? centerDist * 0.34 : 0;

      const i = (rowOffset + x) << 2;
      const shade = finePore * (1.0 - edgeDark * 0.65 - hingeGroove * 0.38);
      const baseR = (10 + pebble * 17 + macro * 11 + violetSheen * 16 + spineProx * 9) * shade;
      const baseG = (30 + pebble * 36 + macro * 21 + centerGlow * 28 + spineProx * 10) * shade;
      const baseB = (94 + pebble * 66 + macro * 34 + centerGlow * 48 + violetSheen * 18) * shade;

      aData[i] = baseR < 3 ? 3 : baseR > 255 ? 255 : baseR;
      aData[i + 1] = baseG < 9 ? 9 : baseG > 255 ? 255 : baseG;
      aData[i + 2] = baseB < 32 ? 32 : baseB > 255 ? 255 : baseB;
      aData[i + 3] = 255;

      const hRaw = 0.28 + pebble * 0.34 + crease * 0.04 - hingeGroove * 0.22;
      const hv = ((hRaw < 0 ? 0 : hRaw > 1 ? 1 : hRaw) * 255 + 0.5) | 0;
      hData[i] = hv;
      hData[i + 1] = hv;
      hData[i + 2] = hv;
      hData[i + 3] = 255;

      // Hand-burnished satin Morocco leather crowns (~0.52 roughness) vs matte deep pores (~0.90)
      const rRaw = 0.9 - pebble * 0.34 - centerGlow * 0.05 + edgeDark * 0.08;
      const rv = ((rRaw < 0.46 ? 0.46 : rRaw > 0.95 ? 0.95 : rRaw) * 255 + 0.5) | 0;
      rData[i] = rv;
      rData[i + 1] = rv;
      rData[i + 2] = rv;
      rData[i + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle recessed blind-tooled diamond quilting field between outer frame & central medallion
  const sx = w / 512;
  const sy = h / 680;
  const drawBlindTooled = (fn: (ctx: CanvasRenderingContext2D) => void) => {
    aCtx.save();
    aCtx.scale(sx, sy);
    aCtx.strokeStyle = 'rgba(2, 6, 22, 0.34)';
    fn(aCtx);
    aCtx.restore();

    hCtx.save();
    hCtx.scale(sx, sy);
    hCtx.strokeStyle = '#1d1d1d';
    fn(hCtx);
    hCtx.restore();

    rCtx.save();
    rCtx.scale(sx, sy);
    rCtx.strokeStyle = '#d8d8d8';
    fn(rCtx);
    rCtx.restore();
  };

  drawBlindTooled((ctx) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(58, 62, 512 - 116, 680 - 124);
    ctx.clip();
    ctx.lineWidth = 1.1;
    const step = 36;
    for (let d = -680; d < 1200; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + 680, 680);
      ctx.moveTo(d + 680, 0);
      ctx.lineTo(d, 680);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Hand-stitched perimeter saddle-thread seam just inside the outer leather edge
  aCtx.save();
  hCtx.save();
  aCtx.scale(sx, sy);
  hCtx.scale(sx, sy);
  aCtx.strokeStyle = 'rgba(196, 158, 86, 0.55)';
  aCtx.lineWidth = 1.25;
  aCtx.setLineDash([5.5, 4.5]);
  aCtx.strokeRect(14, 16, 512 - 28, 680 - 32);
  hCtx.strokeStyle = '#c8c8c8';
  hCtx.lineWidth = 1.4;
  hCtx.setLineDash([5.5, 4.5]);
  hCtx.strokeRect(14, 16, 512 - 28, 680 - 32);
  aCtx.restore();
  hCtx.restore();

  const drawGoldOrnament = (
    fn: (ctx: CanvasRenderingContext2D) => void,
    options?: {
      foilLight?: string;
      foilMid?: string;
      foilDark?: string;
      glowColor?: string;
      glowBlur?: number;
      metalHex?: string;
      roughHex?: string;
    },
  ) => {
    const foilLight = options?.foilLight ?? '#FCECC0';
    const foilMid = options?.foilMid ?? '#D9A743';
    const foilDark = options?.foilDark ?? '#9C6D1A';
    const glowColor = options?.glowColor ?? 'rgba(248, 200, 96, 0.14)';
    const glowBlur = options?.glowBlur ?? 3;
    const metalHex = options?.metalHex ?? '#f2f2f2';
    const roughHex = options?.roughHex ?? '#383838';

    // Crisp recessed debossed leather cavity behind raised gold leaf
    aCtx.save();
    aCtx.scale(sx, sy);
    aCtx.translate(1.5, 1.9);
    aCtx.strokeStyle = 'rgba(1, 5, 18, 0.84)';
    aCtx.fillStyle = 'rgba(1, 5, 18, 0.84)';
    fn(aCtx);
    aCtx.restore();

    hCtx.save();
    hCtx.scale(sx, sy);
    hCtx.translate(1.2, 1.4);
    hCtx.strokeStyle = '#121212';
    hCtx.fillStyle = '#121212';
    fn(hCtx);
    hCtx.restore();

    // Rich brushed 24k antique gold foil gradient
    aCtx.save();
    aCtx.scale(sx, sy);
    const goldGrad = aCtx.createLinearGradient(0, 0, 512, 680);
    goldGrad.addColorStop(0, foilLight);
    goldGrad.addColorStop(0.26, foilMid);
    goldGrad.addColorStop(0.48, '#FFF6D6');
    goldGrad.addColorStop(0.7, foilDark);
    goldGrad.addColorStop(0.88, foilMid);
    goldGrad.addColorStop(1, foilLight);
    aCtx.strokeStyle = goldGrad;
    aCtx.fillStyle = goldGrad;
    fn(aCtx);
    aCtx.restore();

    // High relief embossed height
    hCtx.save();
    hCtx.scale(sx, sy);
    hCtx.strokeStyle = '#ffffff';
    hCtx.fillStyle = '#ffffff';
    fn(hCtx);
    hCtx.restore();

    // Polished metallic roughness
    rCtx.save();
    rCtx.scale(sx, sy);
    rCtx.strokeStyle = roughHex;
    rCtx.fillStyle = roughHex;
    fn(rCtx);
    rCtx.restore();

    // High metalness mask strictly on filigree foil
    mCtx.save();
    mCtx.scale(sx, sy);
    mCtx.strokeStyle = metalHex;
    mCtx.fillStyle = metalHex;
    fn(mCtx);
    mCtx.restore();

    // Controlled luminous shimmer in emissive map (keeps foil crisp & never washed out)
    eCtx.save();
    eCtx.scale(sx, sy);
    eCtx.strokeStyle = glowColor;
    eCtx.fillStyle = glowColor;
    eCtx.shadowColor = glowColor;
    eCtx.shadowBlur = glowBlur;
    fn(eCtx);
    eCtx.restore();
  };

  const drawFourStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.closePath();
    ctx.fill();
  };

  // Ornate triple-frame gold leaf border, braided inner rule & beaded pearl filigree
  drawGoldOrnament((ctx) => {
    ctx.lineWidth = 5.6;
    ctx.strokeRect(24, 28, 512 - 48, 680 - 56);
    ctx.lineWidth = 2.1;
    ctx.strokeRect(38, 42, 512 - 76, 680 - 84);
    ctx.lineWidth = 1.3;
    ctx.strokeRect(50, 54, 512 - 100, 680 - 108);

    // Subtle filigree vine arches centered on top/bottom/side borders
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(256, 54, 24, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 626, 24, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Beaded gold dots along inner border channel
    for (let x = 66; x <= 446; x += 16) {
      if (Math.abs(x - 256) < 28) continue;
      ctx.beginPath();
      ctx.arc(x, 48, 1.75, 0, Math.PI * 2);
      ctx.arc(x, 632, 1.75, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = 68; y <= 612; y += 16) {
      if (Math.abs(y - 340) < 26) continue;
      ctx.beginPath();
      ctx.arc(44, y, 1.75, 0, Math.PI * 2);
      ctx.arc(468, y, 1.75, 0, Math.PI * 2);
      ctx.fill();
    }

    // Baroque corner arabesque brackets & botanical scrolls (mirrored all 4 corners)
    const drawCorner = (tx: number, ty: number, fx: number, fy: number) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(fx, fy);
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 0.5);
      ctx.stroke();
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, 39, 0, Math.PI * 0.5);
      ctx.stroke();
      // Spiraling acanthus vine scrolls
      ctx.beginPath();
      ctx.moveTo(56, 6);
      ctx.bezierCurveTo(80, 8, 94, 24, 80, 38);
      ctx.bezierCurveTo(70, 46, 58, 39, 63, 28);
      ctx.bezierCurveTo(66, 22, 74, 24, 72, 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 56);
      ctx.bezierCurveTo(8, 80, 24, 94, 38, 80);
      ctx.bezierCurveTo(46, 70, 39, 58, 28, 63);
      ctx.bezierCurveTo(22, 66, 24, 74, 30, 72);
      ctx.stroke();
      // Diagonal botanical filigree leaf
      ctx.beginPath();
      ctx.moveTo(12, 12);
      ctx.quadraticCurveTo(42, 18, 62, 62);
      ctx.quadraticCurveTo(18, 42, 12, 12);
      ctx.stroke();
      drawFourStar(ctx, 25, 25, 10);
      ctx.restore();
    };
    drawCorner(50, 54, 1, 1);
    drawCorner(462, 54, -1, 1);
    drawCorner(462, 626, -1, -1);
    drawCorner(50, 626, 1, -1);
  });

  // Recessed dark sapphire medallion backdrop for crisp astrolabe contrast
  const medY = isBack ? 340 : 244;
  const medScale = isBack ? 1.0 : 0.78;
  aCtx.save();
  aCtx.scale(sx, sy);
  const medBackdropR = 130 * medScale;
  const medGrad = aCtx.createRadialGradient(256, medY, 10 * medScale, 256, medY, medBackdropR);
  medGrad.addColorStop(0, 'rgba(6, 36, 118, 0.65)');
  medGrad.addColorStop(0.68, 'rgba(3, 12, 46, 0.72)');
  medGrad.addColorStop(1, 'rgba(3, 12, 46, 0)');
  aCtx.fillStyle = medGrad;
  aCtx.beginPath();
  aCtx.arc(256, medY, medBackdropR, 0, Math.PI * 2);
  aCtx.fill();
  aCtx.restore();

  // Central gilded celestial astrolabe ring & compass sunburst
  drawGoldOrnament(
    (ctx) => {
      ctx.translate(256, medY);
      ctx.scale(medScale, medScale);
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, 102, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 86, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 136, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 36 astrolabe degree ticks + 12 radiant golden compass spikes
      const cardOut = isBack ? 166 : 150;
      const minorOut = isBack ? 146 : 138;
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        if (i % 3 === 0) {
          const isCard = i % 9 === 0;
          const rIn = 120;
          const rOut = isCard ? cardOut : minorOut;
          ctx.lineWidth = isCard ? 2.6 : 1.5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
          ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
          ctx.stroke();
          if (isCard) {
            drawFourStar(ctx, Math.cos(ang) * (rOut + 11), Math.sin(ang) * (rOut + 11), 10.5);
          }
        } else {
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 111, Math.sin(ang) * 111, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sacred 8-point star octagon
      ctx.lineWidth = 1.15;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const a = (i / 4) * Math.PI * 2 + (k * Math.PI) / 4;
          const px = Math.cos(a) * 98;
          const py = Math.sin(a) * 98;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Delicate miniature gilded butterfly silhouettes inside upper corners of field
      const drawMiniBfly = (bx: number, by: number, sc: number, rot: number) => {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rot);
        ctx.scale(sc, sc);
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(s * 10, -18, s * 28, -16, s * 24, -2);
          ctx.bezierCurveTo(s * 20, 6, s * 8, 6, 0, 2);
          ctx.bezierCurveTo(s * 14, 6, s * 16, 18, s * 7, 20);
          ctx.bezierCurveTo(s * 2, 20, s * 1, 10, 0, 4);
          ctx.fill();
        }
        ctx.restore();
      };
      drawMiniBfly(-146, -124, 0.84, -0.38);
      drawMiniBfly(146, -124, 0.84, 0.38);
      if (isBack) {
        drawMiniBfly(-128, 142, 0.68, 0.4);
        drawMiniBfly(128, 142, 0.68, -0.4);
      }
    },
    { glowColor: 'rgba(248, 204, 104, 0.15)', glowBlur: 3.5 },
  );

  // Subtle beaded diamond filigree band echoing handcrafted antique binding
  drawGoldOrnament(
    (ctx) => {
      ctx.lineWidth = 1.05;
      for (let i = 0; i < 4; i++) {
        const yPos = 152 + i * 94;
        if (!isBack && yPos > 372) continue;
        drawFourStar(ctx, 74, yPos, 4.2);
        drawFourStar(ctx, 438, yPos, 4.2);
      }
      // Delicate braided micro-dots along inner frame top & bottom
      for (let x = 112; x <= 400; x += 18) {
        ctx.beginPath();
        ctx.arc(x, 68, 1.45, 0, Math.PI * 2);
        ctx.arc(x, 612, 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { glowColor: 'rgba(245, 198, 96, 0.1)', glowBlur: 2 },
  );

  // Refined cyan-and-gold jeweled crescent moon & central aurora star inlay
  drawGoldOrnament(
    (ctx) => {
      ctx.translate(256, medY);
      ctx.scale(medScale, medScale);
      ctx.beginPath();
      ctx.arc(-10, 0, 56, 0.34, Math.PI * 2 - 0.34);
      ctx.arc(16, 0, 44, Math.PI * 2 - 0.48, 0.48, true);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.stroke();
      drawFourStar(ctx, 34, -8, 22);
      drawFourStar(ctx, 18, 32, 9);
      drawFourStar(ctx, 50, 18, 7);
    },
    {
      foilLight: '#DDF8FF',
      foilMid: '#48CBEB',
      foilDark: '#1270C8',
      glowColor: 'rgba(72, 214, 248, 0.34)',
      glowBlur: 5,
      metalHex: '#d4d4d4',
      roughHex: '#262626',
    },
  );

  if (!isBack) {
    // Upper poetic engraved filigree motto (cleanly positioned above the shifted astrolabe)
    drawGoldOrnament(
      (ctx) => {
        ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WHERE EVERY DREAM HAS A STORY', 256, 91);
      },
      { glowColor: 'rgba(255, 224, 146, 0.42)', glowBlur: 4 },
    );

    // Flatten & darken recessed sapphire-obsidian velvet cavity behind the DREAM DIARY nameplate
    // (eliminates pebbled leather grain & cross-hatch clutter beneath the letters)
    aCtx.save();
    aCtx.scale(sx, sy);
    const cavGrad = aCtx.createRadialGradient(256, 488, 24, 256, 488, 210);
    cavGrad.addColorStop(0, 'rgba(6, 20, 62, 0.98)');
    cavGrad.addColorStop(0.7, 'rgba(3, 11, 38, 0.99)');
    cavGrad.addColorStop(1, 'rgba(1, 6, 22, 1.0)');
    aCtx.fillStyle = cavGrad;
    aCtx.fillRect(74, 398, 364, 180);
    aCtx.restore();

    hCtx.save();
    hCtx.scale(sx, sy);
    hCtx.fillStyle = '#242424';
    hCtx.fillRect(74, 398, 364, 180);
    hCtx.restore();

    rCtx.save();
    rCtx.scale(sx, sy);
    rCtx.fillStyle = '#e8e8e8';
    rCtx.fillRect(74, 398, 364, 180);
    rCtx.restore();

    mCtx.save();
    mCtx.scale(sx, sy);
    mCtx.fillStyle = '#050505';
    mCtx.fillRect(74, 398, 364, 180);
    mCtx.restore();

    // Ornate 24k gold outer title cartouche border & side diamond flourishes
    drawGoldOrnament(
      (ctx) => {
        ctx.lineWidth = 3.0;
        ctx.strokeRect(74, 398, 364, 180);
        ctx.lineWidth = 1.25;
        ctx.strokeRect(81, 405, 350, 166);
        // Subtle diamond side endcaps flanking nameplate frame
        drawFourStar(ctx, 61, 488, 7.5);
        drawFourStar(ctx, 451, 488, 7.5);

        // Flourished underline arc beneath nameplate
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(148, 594);
        ctx.quadraticCurveTo(256, 606, 364, 594);
        ctx.stroke();
        drawFourStar(ctx, 256, 600, 5.8);
      },
      {
        foilLight: '#FFF8DE',
        foilMid: '#F5C452',
        foilDark: '#D29A2B',
        glowColor: 'rgba(255, 218, 128, 0.3)',
        glowBlur: 3.5,
      },
    );

    // Base-layer two-line DREAM DIARY foil inside the cover canvas for seamless continuity beneath
    // the ultra-sharp dedicated 3D plaque surface
    drawGoldOrnament(
      (ctx) => {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 50px "Cinzel", "Cormorant Garamond", "Outfit", serif';
        ctx.fillText('DREAM', 256, 456);
        ctx.fillText('DIARY', 256, 522);
      },
      {
        foilLight: '#FFFBE6',
        foilMid: '#F7CC60',
        foilDark: '#DDA435',
        glowColor: 'rgba(255, 222, 136, 0.55)',
        glowBlur: 3,
        roughHex: '#666666',
        metalHex: '#888888',
      },
    );
  }

  // Faceted sapphire-violet gemstone inlays at 4 frame midpoints
  drawGoldOrnament(
    (ctx) => {
      const gems: Array<[number, number]> = [
        [256, 36],
        [256, 644],
        [36, 340],
        [476, 340],
      ];
      for (const [gx, gy] of gems) {
        ctx.beginPath();
        ctx.arc(gx, gy, 6.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      foilLight: '#E0D2FF',
      foilMid: '#8C62E8',
      foilDark: '#4426A8',
      glowColor: 'rgba(156, 112, 245, 0.32)',
      glowBlur: 5,
      roughHex: '#202020',
    },
  );

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const normalMap = heightCanvasToNormalTexture(height, 3.65, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.anisotropy = maxAnisotropy;

  const metalnessMap = new THREE.CanvasTexture(metal);
  metalnessMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissive);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, normalMap, roughnessMap, metalnessMap, emissiveMap };
}

/**
 * Generates a dedicated ultra-sharp 1024×496 PBR texture set exclusively for the flush
 * recessed "DREAM DIARY" embossed metallic-gold nameplate on the front cover (~4× higher
 * texel density than the full board texture). Calibrated vertical champagne-gold shading,
 * satin brushed roughness, and restrained emissive luminance keep every letter razor sharp
 * and high-contrast throughout floating, tilting, hover, and opening animations on PC & mobile.
 */
export function createBookTitlePlaquePBRSet(
  maxAnisotropy: number,
): BookCoverPBRSet {
  const w = 1024;
  const h = 496;

  const albedo = document.createElement('canvas');
  albedo.width = w;
  albedo.height = h;
  const aCtx = albedo.getContext('2d')!;

  const height = document.createElement('canvas');
  height.width = w;
  height.height = h;
  const hCtx = height.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = w;
  rough.height = h;
  const rCtx = rough.getContext('2d')!;

  const metal = document.createElement('canvas');
  metal.width = w;
  metal.height = h;
  const mCtx = metal.getContext('2d')!;

  const emissive = document.createElement('canvas');
  emissive.width = w;
  emissive.height = h;
  const eCtx = emissive.getContext('2d')!;

  // 1. Deep velvety midnight-obsidian sapphire recess (> 11:1 contrast against 24K gold)
  const bgGrad = aCtx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, w * 0.58);
  bgGrad.addColorStop(0, '#081845');
  bgGrad.addColorStop(0.55, '#040D2B');
  bgGrad.addColorStop(1, '#010514');
  aCtx.fillStyle = bgGrad;
  aCtx.fillRect(0, 0, w, h);

  // Subtle recessed inner vignette edge shadow so plaque feels truly carved into leather
  const insetShadow = (x: number, y: number, rw: number, rh: number, x2: number, y2: number, a: number) => {
    const g = aCtx.createLinearGradient(x, y, x2, y2);
    g.addColorStop(0, `rgba(0, 2, 10, ${a})`);
    g.addColorStop(1, 'rgba(0, 2, 10, 0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(x, y, rw, rh);
  };
  insetShadow(0, 0, w, 40, 0, 40, 0.72);
  insetShadow(0, h - 34, w, 34, 0, h - 34, 0.6);
  insetShadow(0, 0, 38, h, 38, 0, 0.65);
  insetShadow(w - 38, 0, 38, h, w - 38, 0, 0.58);

  // Ultra-fine brushed velvet micro-texture (subtle enough to never compete with lettering)
  aCtx.save();
  for (let i = 0; i < 1600; i++) {
    const gx = ((i * 397 + 71) % w);
    const gy = ((i * 229 + 113) % h);
    const alpha = 0.014 + (i % 5) * 0.004;
    aCtx.fillStyle = i % 2 === 0 ? `rgba(120, 175, 255, ${alpha})` : `rgba(0, 0, 8, ${alpha * 1.4})`;
    aCtx.fillRect(gx, gy, 2, 2);
  }
  aCtx.restore();

  // Base height / matte velvet roughness / non-metallic mask / black emissive
  hCtx.fillStyle = '#2c2c2c';
  hCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#eaeaea'; // matte sapphire velvet — eliminates distracting glare behind gold text
  rCtx.fillRect(0, 0, w, h);

  mCtx.fillStyle = '#060606';
  mCtx.fillRect(0, 0, w, h);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  const drawFourStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.closePath();
    ctx.fill();
  };

  // Helper: render crisp per-character tracked uppercase typography with automatic maxWidth fitting
  const computeFontAndWidths = (
    ctx: CanvasRenderingContext2D,
    text: string,
    targetPx: number,
    baseTracking: number,
    maxWidth: number,
  ) => {
    let fontSize = targetPx;
    let tracking = baseTracking;
    const chars = Array.from(text);
    const measureTotal = (fs: number, tr: number) => {
      ctx.font = `800 ${fs}px "Cinzel", "Cormorant Garamond", "Outfit", Georgia, serif`;
      let sum = 0;
      for (let i = 0; i < chars.length; i++) {
        sum += ctx.measureText(chars[i]).width;
        if (i < chars.length - 1) sum += tr;
      }
      return sum;
    };
    let total = measureTotal(fontSize, tracking);
    if (total > maxWidth) {
      const ratio = maxWidth / total;
      fontSize = Math.floor(fontSize * ratio);
      tracking = tracking * ratio;
      total = measureTotal(fontSize, tracking);
    }
    ctx.font = `800 ${fontSize}px "Cinzel", "Cormorant Garamond", "Outfit", Georgia, serif`;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    return { chars, widths, fontSize, tracking, total };
  };

  const drawSpacedLine = (
    ctx: CanvasRenderingContext2D,
    layout: ReturnType<typeof computeFontAndWidths>,
    cx: number,
    cy: number,
    mode: 'fill' | 'stroke',
  ) => {
    ctx.font = `800 ${layout.fontSize}px "Cinzel", "Cormorant Garamond", "Outfit", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let x = cx - layout.total * 0.5;
    for (let i = 0; i < layout.chars.length; i++) {
      if (mode === 'fill') ctx.fillText(layout.chars[i], x, cy);
      else ctx.strokeText(layout.chars[i], x, cy);
      x += layout.widths[i] + layout.tracking;
    }
  };

  // 2. Refined double-hairline engraved gold inner cartouche & notched bevel corners
  const drawFrameOrnament = (ctx: CanvasRenderingContext2D) => {
    const pad = 22;
    const notch = 18;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(pad + notch, pad);
    ctx.lineTo(w - pad - notch, pad);
    ctx.lineTo(w - pad, pad + notch);
    ctx.lineTo(w - pad, h - pad - notch);
    ctx.lineTo(w - pad - notch, h - pad);
    ctx.lineTo(pad + notch, h - pad);
    ctx.lineTo(pad, h - pad - notch);
    ctx.lineTo(pad, pad + notch);
    ctx.closePath();
    ctx.stroke();

    // Inner delicate pinstripe
    const p2 = 34;
    const n2 = 12;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p2 + n2, p2);
    ctx.lineTo(w - p2 - n2, p2);
    ctx.lineTo(w - p2, p2 + n2);
    ctx.lineTo(w - p2, h - p2 - n2);
    ctx.lineTo(w - p2 - n2, h - p2);
    ctx.lineTo(p2 + n2, h - p2);
    ctx.lineTo(p2, h - p2 - n2);
    ctx.lineTo(p2, p2 + n2);
    ctx.closePath();
    ctx.stroke();

    // Subtle tiny corner stars strictly in the outer margin (far clear of lettering)
    drawFourStar(ctx, 56, 56, 7.5);
    drawFourStar(ctx, w - 56, 56, 7.5);
    drawFourStar(ctx, 56, h - 56, 7.5);
    drawFourStar(ctx, w - 56, h - 56, 7.5);
  };

  const frameGrad = aCtx.createLinearGradient(0, 18, 0, h - 18);
  frameGrad.addColorStop(0, '#FFF2BE');
  frameGrad.addColorStop(0.5, '#E9B94A');
  frameGrad.addColorStop(1, '#FFF0B4');

  aCtx.save();
  aCtx.translate(2, 3);
  aCtx.strokeStyle = 'rgba(0, 2, 10, 0.9)';
  aCtx.fillStyle = 'rgba(0, 2, 10, 0.9)';
  drawFrameOrnament(aCtx);
  aCtx.restore();

  aCtx.save();
  aCtx.strokeStyle = frameGrad;
  aCtx.fillStyle = frameGrad;
  drawFrameOrnament(aCtx);
  aCtx.restore();

  hCtx.save();
  hCtx.strokeStyle = '#c8c8c8';
  hCtx.fillStyle = '#c8c8c8';
  drawFrameOrnament(hCtx);
  hCtx.restore();

  rCtx.save();
  rCtx.strokeStyle = '#686868';
  rCtx.fillStyle = '#686868';
  drawFrameOrnament(rCtx);
  rCtx.restore();

  mCtx.save();
  mCtx.strokeStyle = '#909090';
  mCtx.fillStyle = '#909090';
  drawFrameOrnament(mCtx);
  mCtx.restore();

  eCtx.save();
  eCtx.strokeStyle = 'rgba(255, 214, 120, 0.34)';
  eCtx.fillStyle = 'rgba(255, 214, 120, 0.34)';
  drawFrameOrnament(eCtx);
  eCtx.restore();

  // 3. Delicate tapered golden divider rule + micro 4-point star separating DREAM & DIARY
  const divY = 250;
  const drawDivider = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(210, divY);
    ctx.lineTo(w * 0.5 - 24, divY - 1.6);
    ctx.lineTo(w * 0.5 - 16, divY);
    ctx.lineTo(w * 0.5 - 24, divY + 1.6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w - 210, divY);
    ctx.lineTo(w * 0.5 + 24, divY - 1.6);
    ctx.lineTo(w * 0.5 + 16, divY);
    ctx.lineTo(w * 0.5 + 24, divY + 1.6);
    ctx.closePath();
    ctx.fill();

    drawFourStar(ctx, w * 0.5, divY, 10.5);
    ctx.beginPath();
    ctx.arc(196, divY, 2.8, 0, Math.PI * 2);
    ctx.arc(w - 196, divY, 2.8, 0, Math.PI * 2);
    ctx.fill();
  };

  const divGrad = aCtx.createLinearGradient(190, divY, w - 190, divY);
  divGrad.addColorStop(0, 'rgba(245, 200, 96, 0.35)');
  divGrad.addColorStop(0.5, '#FFF6CF');
  divGrad.addColorStop(1, 'rgba(245, 200, 96, 0.35)');
  aCtx.save();
  aCtx.fillStyle = divGrad;
  drawDivider(aCtx);
  aCtx.restore();

  eCtx.save();
  eCtx.fillStyle = 'rgba(130, 232, 255, 0.42)';
  drawFourStar(eCtx, w * 0.5, divY, 10);
  eCtx.fillStyle = 'rgba(255, 218, 128, 0.38)';
  eCtx.fillRect(220, divY - 1, w * 0.5 - 242, 2);
  eCtx.fillRect(w * 0.5 + 22, divY - 1, w * 0.5 - 242, 2);
  eCtx.restore();

  // 4. Sculpted two-line engraved metallic gold lettering: "DREAM" / "DIARY"
  const dreamLayout = computeFontAndWidths(aCtx, 'DREAM', 148, 28, 846);
  const diaryLayout = computeFontAndWidths(aCtx, 'DIARY', 148, 36, 846);
  const lines: Array<{ layout: ReturnType<typeof computeFontAndWidths>; y: number }> = [
    { layout: dreamLayout, y: 152 },
    { layout: diaryLayout, y: 350 },
  ];

  for (const { layout, y } of lines) {
    const halfH = layout.fontSize * 0.48;

    // Pass A: Deep debossed shadow & crisp dark keyline edge for rock-steady contrast at any angle
    aCtx.save();
    aCtx.lineJoin = 'round';
    aCtx.lineCap = 'round';
    aCtx.shadowColor = 'rgba(0, 1, 8, 0.96)';
    aCtx.shadowBlur = 10;
    aCtx.shadowOffsetX = 3;
    aCtx.shadowOffsetY = 6;
    aCtx.fillStyle = 'rgba(0, 2, 12, 0.95)';
    drawSpacedLine(aCtx, layout, w * 0.5, y, 'fill');
    aCtx.restore();

    aCtx.save();
    aCtx.lineJoin = 'round';
    aCtx.strokeStyle = 'rgba(1, 5, 18, 0.94)';
    aCtx.lineWidth = 6.5;
    drawSpacedLine(aCtx, layout, w * 0.5, y, 'stroke');
    aCtx.restore();

    // Pass B: Bright upper-left specular bevel catch-light (gives authentic raised gold-leaf thickness)
    aCtx.save();
    aCtx.fillStyle = '#FFFDF0';
    drawSpacedLine(aCtx, layout, w * 0.5 - 1.4, y - 2.1, 'fill');
    aCtx.restore();

    // Pass C: Even vertical sculpted 24K champagne-gold metallic gradient (zero dark bronze dead zones!)
    const goldGrad = aCtx.createLinearGradient(0, y - halfH, 0, y + halfH);
    goldGrad.addColorStop(0.0, '#FFFCEE');
    goldGrad.addColorStop(0.22, '#FFE89B');
    goldGrad.addColorStop(0.50, '#F5C44E');
    goldGrad.addColorStop(0.76, '#FFE084');
    goldGrad.addColorStop(1.0, '#D49828');
    aCtx.save();
    aCtx.fillStyle = goldGrad;
    drawSpacedLine(aCtx, layout, w * 0.5, y, 'fill');
    aCtx.restore();

    // Pass D: Razor-sharp light champagne edge sheen to preserve thin serif stems on mobile
    aCtx.save();
    aCtx.lineJoin = 'round';
    aCtx.strokeStyle = 'rgba(255, 250, 224, 0.72)';
    aCtx.lineWidth = 1.9;
    drawSpacedLine(aCtx, layout, w * 0.5, y - 0.4, 'stroke');
    aCtx.restore();

    // Smooth embossed pillow height (clean Sobel normal without crunchy noise/shimmer)
    hCtx.save();
    hCtx.lineJoin = 'round';
    hCtx.shadowColor = '#101010';
    hCtx.shadowBlur = 4;
    hCtx.shadowOffsetX = 2;
    hCtx.shadowOffsetY = 3;
    hCtx.fillStyle = '#121212';
    drawSpacedLine(hCtx, layout, w * 0.5, y, 'fill');
    hCtx.restore();

    hCtx.save();
    hCtx.lineJoin = 'round';
    hCtx.strokeStyle = '#9e9e9e';
    hCtx.lineWidth = 5;
    drawSpacedLine(hCtx, layout, w * 0.5, y, 'stroke');
    hCtx.fillStyle = '#f2f2f2';
    drawSpacedLine(hCtx, layout, w * 0.5, y, 'fill');
    hCtx.restore();

    // Satin brushed gold roughness (~0.41 — soft continuous highlight across tilts, never mirror-black)
    rCtx.save();
    rCtx.fillStyle = '#686868';
    drawSpacedLine(rCtx, layout, w * 0.5, y, 'fill');
    rCtx.restore();

    // Balanced metalness mask (preserves warm metallic glint + bright diffuse readability at steep angles)
    mCtx.save();
    mCtx.fillStyle = '#888888';
    drawSpacedLine(mCtx, layout, w * 0.5, y, 'fill');
    mCtx.restore();

    // Controlled luminous warm-gold emissive strictly inside glyphs (below bloom threshold, zero wash)
    const emGrad = eCtx.createLinearGradient(0, y - halfH, 0, y + halfH);
    emGrad.addColorStop(0.0, 'rgba(255, 240, 186, 0.96)');
    emGrad.addColorStop(0.5, 'rgba(255, 214, 118, 0.90)');
    emGrad.addColorStop(1.0, 'rgba(240, 186, 84, 0.86)');
    eCtx.save();
    eCtx.shadowColor = 'rgba(255, 216, 122, 0.55)';
    eCtx.shadowBlur = 4;
    eCtx.fillStyle = emGrad;
    drawSpacedLine(eCtx, layout, w * 0.5, y, 'fill');
    eCtx.restore();
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = maxAnisotropy;

  const normalMap = heightCanvasToNormalTexture(height, 1.75, maxAnisotropy);
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.anisotropy = maxAnisotropy;

  const metalnessMap = new THREE.CanvasTexture(metal);
  metalnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  metalnessMap.magFilter = THREE.LinearFilter;
  metalnessMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissive);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.minFilter = THREE.LinearMipmapLinearFilter;
  emissiveMap.magFilter = THREE.LinearFilter;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, normalMap, roughnessMap, metalnessMap, emissiveMap };
}

/**
 * Generates ornate marbled sapphire-and-gold antique book endpaper texture
 * visible inside the front and back hardcover margins when the book opens.
 */
export function createEndpaperTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#05153d');
  grad.addColorStop(0.5, '#0b225c');
  grad.addColorStop(1, '#091138');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Delicate marbled cyan/violet/gold swirl veins
  for (let s = 0; s < 26; s++) {
    const baseY = (s / 26) * h;
    ctx.strokeStyle =
      s % 4 === 0
        ? 'rgba(255, 214, 118, 0.24)'
        : s % 3 === 0
          ? 'rgba(157, 107, 255, 0.18)'
          : 'rgba(72, 229, 255, 0.14)';
    ctx.lineWidth = s % 4 === 0 ? 1.4 : 2.6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y =
        baseY +
        Math.sin(x * 0.022 + s * 0.7) * 18 +
        Math.cos(x * 0.055 - s * 1.1) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle gold inner turn-in frame border along leather margin
  ctx.strokeStyle = 'rgba(236, 188, 86, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 20, w - 36, h - 40);
  ctx.strokeStyle = 'rgba(255, 228, 152, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 28, w - 52, h - 56);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates realistic stacked-paper fore-edge / head / tail striations tinted
 * with warm antique ivory fibers & gilded gold-leaf edging, deep sheet normal relief,
 * and cover-interface AO.
 */
export function createPageEdgePBRSet(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const col = document.createElement('canvas');
  col.width = w;
  col.height = h;
  const cCtx = col.getContext('2d')!;

  const hgt = document.createElement('canvas');
  hgt.width = w;
  hgt.height = h;
  const hCtx = hgt.getContext('2d')!;

  const cImg = cCtx.createImageData(w, h);
  const hImg = hCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    // Authentic bound quire/signature seams (every ~28px) + crisp individual layered cotton sheets
    const sig = Math.sin((y / 28) * Math.PI * 2);
    const sigGroove = sig < -0.84 ? 0.56 : sig < -0.68 ? 0.8 : 1.0;
    const sheetA = Math.sin(y * 1.95) * 0.5 + 0.5;
    const sheetB = Math.sin(y * 3.9 + 0.7) * 0.5 + 0.5;
    const crispSheet = Math.pow(sheetA * 0.72 + sheetB * 0.28, 1.38);
    const darkGap = y % 4 === 0 ? 0.84 : y % 7 === 0 ? 0.91 : 1.0;
    const rowJitter = hash2(y * 0.83, 3.7);
    const goldBand = hash2(y * 0.31, 9.7) > 0.64 ? 0.72 : 0.22;

    for (let x = 0; x < w; x++) {
      // Natural horizontal cotton deckle micro-variation & gentle age staining along sheets
      const waveY = valueNoise2D(x * 0.03, y * 0.06) * 0.08 - 0.04;
      const fiber = valueNoise2D(x * 0.16, y * 0.95) * 0.14 - 0.07;
      const shade = Math.max(
        0.26,
        (0.5 + crispSheet * 0.38 + rowJitter * 0.14 + fiber + waveY) * sigGroove * darkGap,
      );

      // Warm cream-ivory cotton paper edges with understated antique gold-leaf gilding flecks
      const r = Math.round((234 + goldBand * 18) * shade);
      const g = Math.round((218 + goldBand * 8) * shade);
      const b = Math.round((186 - goldBand * 36) * shade);

      const i = (y * w + x) * 4;
      cImg.data[i] = Math.min(255, Math.max(22, r));
      cImg.data[i + 1] = Math.min(255, Math.max(20, g));
      cImg.data[i + 2] = Math.min(255, Math.max(24, b));
      cImg.data[i + 3] = 255;

      const hv = Math.round(
        Math.max(
          0,
          Math.min(1, (0.16 + crispSheet * 0.68 + rowJitter * 0.14 + fiber) * sigGroove * darkGap),
        ) * 255,
      );
      hImg.data[i] = hv;
      hImg.data[i + 1] = hv;
      hImg.data[i + 2] = hv;
      hImg.data[i + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);

  // Soft deep-sapphire overhang AO shadow near top/bottom leather cover interfaces
  const aoGrad = cCtx.createLinearGradient(0, 0, 0, h);
  aoGrad.addColorStop(0, 'rgba(3, 9, 28, 0.68)');
  aoGrad.addColorStop(0.14, 'rgba(3, 9, 28, 0.12)');
  aoGrad.addColorStop(0.22, 'rgba(3, 9, 28, 0)');
  aoGrad.addColorStop(0.78, 'rgba(3, 9, 28, 0)');
  aoGrad.addColorStop(0.86, 'rgba(3, 9, 28, 0.14)');
  aoGrad.addColorStop(1, 'rgba(3, 9, 28, 0.72)');
  cCtx.fillStyle = aoGrad;
  cCtx.fillRect(0, 0, w, h);

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const normalMap = heightCanvasToNormalTexture(hgt, 3.4, maxAnisotropy);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;

  return { map, normalMap };
}

export interface BookPagePBRSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

type BookSectorKey =
  | 'WRITING'
  | 'EDITING'
  | 'AESTHETIC'
  | 'K-POP'
  | 'ERUDITION'
  | 'ART'
  | 'DRAMAFLIX'
  | 'ANIME'
  | 'PLAYZONE';

interface BookSectorEntry {
  key: BookSectorKey;
  roman: string;
  num: string;
  title: BookSectorKey;
  phrase: string;
  detailNote: string;
  inkColor: string;
  accentColor: string;
  glowColor: string;
}

const BOOK_SECTOR_ENTRIES: BookSectorEntry[] = [
  {
    key: 'WRITING',
    roman: 'I',
    num: '01',
    title: 'WRITING',
    phrase: 'Where silent thoughts turn into ink',
    detailNote: 'Poetry, tales & letters from the heart',
    inkColor: '#0E2D6B',
    accentColor: '#128CB8',
    glowColor: 'rgba(64, 206, 245, 0.24)',
  },
  {
    key: 'EDITING',
    roman: 'II',
    num: '02',
    title: 'EDITING',
    phrase: 'Crafting light, rhythm & vision',
    detailNote: 'Visual frames, tone & creative motion',
    inkColor: '#2E1F72',
    accentColor: '#5B5BE0',
    glowColor: 'rgba(136, 114, 248, 0.24)',
  },
  {
    key: 'AESTHETIC',
    roman: 'III',
    num: '03',
    title: 'AESTHETIC',
    phrase: 'Beauty woven in quiet moments',
    detailNote: 'Botanical moods, grace & serene charm',
    inkColor: '#4A2376',
    accentColor: '#8B4EC7',
    glowColor: 'rgba(174, 120, 242, 0.22)',
  },
  {
    key: 'K-POP',
    roman: 'IV',
    num: '04',
    title: 'K-POP',
    phrase: 'Melodies that move the heart',
    detailNote: 'Harmonies, stage lights & shared fandom',
    inkColor: '#3C1D6E',
    accentColor: '#7B3FCC',
    glowColor: 'rgba(164, 112, 248, 0.24)',
  },
  {
    key: 'ERUDITION',
    roman: 'V',
    num: '05',
    title: 'ERUDITION',
    phrase: 'Wisdom gathered page by page',
    detailNote: 'Curiosity, reflection & bright learning',
    inkColor: '#0C2D66',
    accentColor: '#0E8BB0',
    glowColor: 'rgba(68, 212, 242, 0.24)',
  },
  {
    key: 'ART',
    roman: 'VI',
    num: '06',
    title: 'ART',
    phrase: 'Colors painted from the soul',
    detailNote: 'Brushstrokes, sketches & vivid dreams',
    inkColor: '#0D3868',
    accentColor: '#169C98',
    glowColor: 'rgba(66, 224, 210, 0.22)',
  },
  {
    key: 'DRAMAFLIX',
    roman: 'VII',
    num: '07',
    title: 'DRAMAFLIX',
    phrase: 'Stories living on every screen',
    detailNote: 'Cinema reels, dramas & classic scenes',
    inkColor: '#2C1F68',
    accentColor: '#B58124',
    glowColor: 'rgba(248, 206, 108, 0.26)',
  },
  {
    key: 'ANIME',
    roman: 'VIII',
    num: '08',
    title: 'ANIME',
    phrase: 'Worlds beyond the horizon',
    detailNote: 'Starlit realms, spirit & illustrated lore',
    inkColor: '#2D2174',
    accentColor: '#6D48D4',
    glowColor: 'rgba(154, 116, 250, 0.24)',
  },
  {
    key: 'PLAYZONE',
    roman: 'IX',
    num: '09',
    title: 'PLAYZONE',
    phrase: 'Joy, play & spirited fellowship',
    detailNote: 'Quests, riddles & lighthearted fun',
    inkColor: '#0A2E6C',
    accentColor: '#1294CC',
    glowColor: 'rgba(68, 214, 252, 0.24)',
  },
];

function drawPageFourStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws crisp, distinct, recognizable engraved fantasy book emblems for each
 * of the 9 exact DREAM DIARY sectors inside unit radius space (~r = 26).
 */
function drawEngravedSectorSymbol(
  ctx: CanvasRenderingContext2D,
  key: BookSectorKey,
  cx: number,
  cy: number,
  scale: number,
  primary: string,
  accent: string,
  gold: string,
  emissiveOnly = false,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ink = emissiveOnly ? accent : primary;
  const sec = accent;
  const gld = emissiveOnly ? 'rgba(255, 214, 118, 0.22)' : gold;

  switch (key) {
    case 'WRITING': {
      // Faceted antique inkwell bottle (bottom-left)
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-16, 17);
      ctx.lineTo(-4, 17);
      ctx.lineTo(-2, 7);
      ctx.lineTo(-6, 3);
      ctx.lineTo(-6, -1);
      ctx.lineTo(-14, -1);
      ctx.lineTo(-14, 3);
      ctx.lineTo(-18, 7);
      ctx.closePath();
      ctx.fill();
      // Gold rim collar on inkwell
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-15, -1);
      ctx.lineTo(-5, -1);
      ctx.stroke();
      // Soft cyan glint on glass inkwell
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(-11.5, 9.5, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Detailed feather quill pen sweeping diagonally from bottom-center to top-right
      ctx.fillStyle = sec;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2, 11);
      ctx.bezierCurveTo(-1, -4, 7, -15, 19, -20);
      ctx.bezierCurveTo(18, -9, 14, 1, 7, 5);
      // Natural feather barb notches
      ctx.lineTo(10, 0);
      ctx.lineTo(5, 2);
      ctx.lineTo(4, 7);
      ctx.lineTo(-2, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Central rachis shaft & beveled gold nib
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-8, 18);
      ctx.quadraticCurveTo(3, 2, 17, -18);
      ctx.stroke();

      // Delicate flowing ink flourish line beneath
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-3, 18);
      ctx.bezierCurveTo(4, 14, 10, 21, 18, 16);
      ctx.stroke();
      break;
    }

    case 'EDITING': {
      // Overlapping creative design prism frames with crop marks
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.strokeRect(-17, -13, 22, 18);
      ctx.strokeStyle = sec;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-6, -5, 22, 18);

      // Precision vector pen-tool nib centered diagonally
      ctx.fillStyle = gld;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(7.5, -1);
      ctx.lineTo(3.5, 8);
      ctx.lineTo(-3.5, 8);
      ctx.lineTo(-7.5, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pen nib slit & breathing hole
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, -2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Bezier control handles & glowing nodes
      ctx.strokeStyle = sec;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(14, -14);
      ctx.stroke();
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(-14, -14, 2.3, 0, Math.PI * 2);
      ctx.arc(14, -14, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Tiny spark accents
      ctx.fillStyle = gld;
      drawPageFourStar(ctx, 15, 13, 3.8);
      break;
    }

    case 'AESTHETIC': {
      // Elegant symmetrical celestial lotus / botanical flower ornament
      // Back outer petals
      ctx.fillStyle = sec;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      for (const ang of [-0.95, -0.48, 0.48, 0.95]) {
        ctx.save();
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(-8, -1, -7, -14, 0, -19);
        ctx.bezierCurveTo(7, -14, 8, -1, 0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Prominent center crown petal
      ctx.fillStyle = gld;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-9, -1, -7, -16, 0, -21);
      ctx.bezierCurveTo(7, -16, 9, -1, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate lower spreading leaves & curved base arc
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-19, 10);
      ctx.quadraticCurveTo(-9, 16, 0, 11);
      ctx.quadraticCurveTo(9, 16, 19, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.lineTo(0, 20);
      ctx.stroke();

      // Floating botanical pearl dewdrops & top star
      ctx.fillStyle = gld;
      ctx.beginPath();
      ctx.arc(0, -1, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.arc(-14, -14, 1.8, 0, Math.PI * 2);
      ctx.arc(14, -14, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'K-POP': {
      // Vintage condenser studio microphone (left-center)
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, -18, 12, 18, 6);
      ctx.fill();
      // Horizontal gold grille ribs on mic head
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.3;
      for (const ry of [-13, -9.5, -6]) {
        ctx.beginPath();
        ctx.moveTo(-10.5, ry);
        ctx.lineTo(-1.5, ry);
        ctx.stroke();
      }
      // U-shaped cradle & stand base
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-6, -4, 9.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 5.5);
      ctx.lineTo(-6, 16);
      ctx.moveTo(-13, 16);
      ctx.lineTo(1, 16);
      ctx.stroke();

      // Crisp twin beamed eighth music notes floating right
      ctx.fillStyle = sec;
      ctx.strokeStyle = sec;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(7, 5);
      ctx.lineTo(7, -12);
      ctx.lineTo(18, -16);
      ctx.lineTo(18, 1);
      ctx.stroke();
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(7, -12);
      ctx.lineTo(18, -16);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(4.6, 5.5, 3.6, 2.7, -0.35, 0, Math.PI * 2);
      ctx.ellipse(15.6, 1.5, 3.6, 2.7, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Starlight accent above note
      ctx.fillStyle = gld;
      drawPageFourStar(ctx, 13, 12, 3.5);
      break;
    }

    case 'ERUDITION': {
      // Open illuminated book of knowledge with arched pages & rising starlight
      ctx.strokeStyle = ink;
      ctx.fillStyle = emissiveOnly ? 'rgba(68, 212, 242, 0.12)' : '#FBF4E4';
      ctx.lineWidth = 1.8;
      // Left open page
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(-10, -9, -20, -4);
      ctx.lineTo(-20, 14);
      ctx.quadraticCurveTo(-10, 9, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right open page
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(10, -9, 20, -4);
      ctx.lineTo(20, 14);
      ctx.quadraticCurveTo(10, 9, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fine printed text lines on both pages
      ctx.strokeStyle = sec;
      ctx.lineWidth = 1.15;
      for (const ly of [0, 4.2, 8.4]) {
        ctx.beginPath();
        ctx.moveTo(-16, ly);
        ctx.quadraticCurveTo(-10, ly - 2.2, -3.5, ly);
        ctx.moveTo(3.5, ly);
        ctx.quadraticCurveTo(10, ly - 2.2, 16, ly);
        ctx.stroke();
      }
      // Gold lower cover edge + ribbon
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-21, 16.5);
      ctx.quadraticCurveTo(-10, 12, 0, 17);
      ctx.quadraticCurveTo(10, 12, 21, 16.5);
      ctx.stroke();

      // Radiant knowledge star & delicate wisdom rays rising from spine
      ctx.fillStyle = gld;
      drawPageFourStar(ctx, 0, -14, 6.2);
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.25;
      for (const ang of [-1.1, -0.55, 0.55, 1.1]) {
        ctx.beginPath();
        ctx.moveTo(Math.sin(ang) * 7, -14 - Math.cos(ang) * 4);
        ctx.lineTo(Math.sin(ang) * 12, -14 - Math.cos(ang) * 8);
        ctx.stroke();
      }
      break;
    }

    case 'ART': {
      // Classic sculpted artist palette
      ctx.fillStyle = emissiveOnly ? 'rgba(66, 224, 210, 0.14)' : '#EAD5AC';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.bezierCurveTo(-22, -2, -16, -18, 0, -17);
      ctx.bezierCurveTo(16, -16, 21, -2, 15, 7);
      ctx.bezierCurveTo(11, 13, 3, 6, 1, 11);
      ctx.bezierCurveTo(-1, 17, -9, 17, -14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Thumb hole
      ctx.fillStyle = emissiveOnly ? 'rgba(0,0,0,0)' : '#F5ECD8';
      ctx.beginPath();
      ctx.arc(-8, 9, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 5 vibrant coordinated paint dabs
      const dabs: Array<[number, number, string]> = [
        [-11, -3, '#1044A8'],
        [-6, -10.5, sec],
        [2.5, -11.5, '#7A4EE0'],
        [10, -7, gld],
        [11.5, 1.5, '#C856A8'],
      ];
      for (const [dx, dy, col] of dabs) {
        ctx.fillStyle = emissiveOnly ? sec : col;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine angled wooden paintbrush across lower-right
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(19, -17);
      ctx.lineTo(4, 10);
      ctx.stroke();
      ctx.strokeStyle = gld;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(5.5, 7.5);
      ctx.lineTo(3, 12);
      ctx.stroke();
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.moveTo(3, 12);
      ctx.quadraticCurveTo(-2, 16, 0, 20);
      ctx.quadraticCurveTo(5, 18, 5, 13);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'DRAMAFLIX': {
      // Classic cinema film reel with spoked holes + trailing perforated filmstrip
      ctx.strokeStyle = ink;
      ctx.fillStyle = emissiveOnly ? 'rgba(248, 206, 108, 0.14)' : '#232F64';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(-2, -3, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner gold rim
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-2, -3, 12.6, 0, Math.PI * 2);
      ctx.stroke();

      // 5 bright reel window holes
      ctx.fillStyle = emissiveOnly ? gld : '#F4EBDA';
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.arc(-2 + Math.cos(a) * 7.6, -3 + Math.sin(a) * 7.6, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hub pin
      ctx.fillStyle = gld;
      ctx.beginPath();
      ctx.arc(-2, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Unspooling filmstrip ribbon beneath reel
      ctx.fillStyle = ink;
      ctx.fillRect(-14, 12.5, 32, 6.2);
      ctx.fillStyle = gld;
      for (let fx = -11; fx <= 15; fx += 5.5) {
        ctx.fillRect(fx, 14.3, 2.8, 2.5);
      }
      // Subtle cyan sparkle near reel rim
      ctx.fillStyle = sec;
      drawPageFourStar(ctx, 15, -14, 3.6);
      break;
    }

    case 'ANIME': {
      // Illustrated anime-inspired celestial star emblem with orbiting crescent & sakura sparks
      // Sweeping orbital ring
      ctx.strokeStyle = sec;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 8.2, -0.42, 0.25, Math.PI * 2 - 0.15);
      ctx.stroke();

      // Secondary tilted ring arc
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0.8, Math.PI * 1.85);
      ctx.stroke();

      // Bold radiant 4-point illustrated anime star
      ctx.fillStyle = gld;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -19);
      ctx.quadraticCurveTo(2.5, -2.5, 19, 0);
      ctx.quadraticCurveTo(2.5, 2.5, 0, 19);
      ctx.quadraticCurveTo(-2.5, 2.5, -19, 0);
      ctx.quadraticCurveTo(-2.5, -2.5, 0, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal diamond core
      ctx.fillStyle = sec;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();

      // Tiny twin anime sparkle stars
      ctx.fillStyle = ink;
      drawPageFourStar(ctx, -14, -13, 3.8);
      ctx.fillStyle = sec;
      drawPageFourStar(ctx, 14, 12, 3.4);
      break;
    }

    case 'PLAYZONE': {
      // Ergonomic sculpted gaming controller
      ctx.fillStyle = ink;
      ctx.strokeStyle = gld;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-10, -9);
      ctx.lineTo(10, -9);
      ctx.bezierCurveTo(18, -9, 21, -2, 20, 9);
      ctx.bezierCurveTo(19, 16, 13, 17, 10, 11);
      ctx.lineTo(6.5, 5.5);
      ctx.lineTo(-6.5, 5.5);
      ctx.lineTo(-10, 11);
      ctx.bezierCurveTo(-13, 17, -19, 16, -20, 9);
      ctx.bezierCurveTo(-21, -2, -18, -9, -10, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Left crisp D-pad cross
      ctx.fillStyle = emissiveOnly ? sec : '#F6EEDB';
      ctx.fillRect(-13.6, -2.2, 8.2, 2.6);
      ctx.fillRect(-10.8, -5.0, 2.6, 8.2);

      // Right 4 diamond action buttons
      const btns: Array<[number, number, string]> = [
        [10.2, -5.2, gld],
        [13.6, -1.6, sec],
        [10.2, 2.0, '#A988FF'],
        [6.8, -1.6, '#58DCFF'],
      ];
      for (const [bx, by, bc] of btns) {
        ctx.fillStyle = emissiveOnly ? sec : bc;
        ctx.beginPath();
        ctx.arc(bx, by, 1.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twin center analog dots + glowing top emblem
      ctx.fillStyle = gld;
      ctx.beginPath();
      ctx.arc(0, -4.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = sec;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(-4, 2.2, 2.0, 0, Math.PI * 2);
      ctx.arc(4, 2.2, 2.0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

/**
 * Generates ultra-crisp 1024x1360 illuminated cotton-parchment pages for the
 * DREAM DIARY magical book. Features warm authentic paper grain, laid-paper
 * normal relief, subtle controlled spine glow (zero white blowout), ornate
 * engraved borders, and all 9 exact DREAM DIARY sector emblems & typography.
 *
 * - chapterVariant 0 (Initial spread on open): Complete 9-sector magical Table of Realms
 *     Left:  WRITING, EDITING, AESTHETIC, K-POP
 *     Right: ERUDITION, ART, DRAMAFLIX, ANIME, PLAYZONE
 * - chapterVariant 1: Close-up illuminated plates (I–V)
 * - chapterVariant 2: Close-up illuminated plates (VI–IX + closing seal)
 */
export function createBookPagePBRSet(
  side: 'left' | 'right',
  maxAnisotropy: number,
  seedOffset = 0,
  chapterVariant = 0,
): BookPagePBRSet {
  const w = 1024;
  const h = 1360;
  const albedo = document.createElement('canvas');
  albedo.width = w;
  albedo.height = h;
  const ctx = albedo.getContext('2d')!;

  const em = document.createElement('canvas');
  em.width = w;
  em.height = h;
  const eCtx = em.getContext('2d')!;

  const hgt = document.createElement('canvas');
  hgt.width = 360;
  hgt.height = 480;
  const hCtx = hgt.getContext('2d')!;

  // Organic cotton-rag laid-paper fiber heightmap with subtle horizontal chain lines
  const hImg = hCtx.createImageData(360, 480);
  for (let y = 0; y < 480; y++) {
    const laidLine = Math.sin(y * 1.55) * 0.038;
    for (let x = 0; x < 360; x++) {
      const f =
        valueNoise2D(x * 0.24 + seedOffset, y * 0.24) * 0.56 +
        valueNoise2D(x * 0.68, y * 0.68 + seedOffset) * 0.3 +
        valueNoise2D(x * 0.07 + 9.2, y * 0.07) * 0.14 +
        laidLine;
      const v = Math.round(Math.max(0, Math.min(1, 0.34 + f * 0.36)) * 255);
      const i = (y * 360 + x) * 4;
      hImg.data[i] = v;
      hImg.data[i + 1] = v;
      hImg.data[i + 2] = v;
      hImg.data[i + 3] = 255;
    }
  }
  hCtx.putImageData(hImg, 0, 0);

  // Authentic warm antique ivory-cream cotton parchment gradient (zero cold neon washout)
  const grad =
    side === 'left'
      ? ctx.createLinearGradient(0, 0, w, 0)
      : ctx.createLinearGradient(w, 0, 0, 0);
  grad.addColorStop(0, '#b9934c'); // thin antique gilded fore-edge bevel
  grad.addColorStop(0.015, '#d9c59d');
  grad.addColorStop(0.05, '#eadec4');
  grad.addColorStop(0.28, '#f4ecda');
  grad.addColorStop(0.76, '#f2ead8');
  grad.addColorStop(0.9, '#ddd4c1');
  grad.addColorStop(0.965, '#a4a09e');
  grad.addColorStop(1, '#4f5770'); // natural deep bound spine crease AO
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine organic cotton-rag paper fibers & delicate antique parchment warmth
  for (let i = 0; i < 4800; i++) {
    const px = hash2(i, 1.3 + seedOffset) * w;
    const py = hash2(i, 7.9 + seedOffset) * h;
    const len = 2.0 + hash2(i, 4.2) * 8.5;
    const ang = hash2(i, 6.4 + seedOffset) * Math.PI;
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(255, 252, 242, 0.24)'
        : i % 3 === 1
          ? 'rgba(132, 100, 56, 0.075)'
          : 'rgba(28, 48, 96, 0.042)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Gentle antique edge vignette framing the crisp center text field
  const radVig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    w * 0.28,
    w * 0.5,
    h * 0.5,
    h * 0.66,
  );
  radVig.addColorStop(0, 'rgba(255,255,255,0)');
  radVig.addColorStop(1, 'rgba(136, 108, 68, 0.19)');
  ctx.fillStyle = radVig;
  ctx.fillRect(0, 0, w, h);

  // Understated, refined emissive map: ONLY a delicate ribbon near spine & tiny foil glints
  // Keeps all sector names, handwritten mottos & emblems crystal sharp without blowout!
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  const spineX = side === 'left' ? w : 0;

  const subtleGutter = eCtx.createRadialGradient(
    spineX,
    h * 0.5,
    6,
    spineX,
    h * 0.5,
    240,
  );
  subtleGutter.addColorStop(0, 'rgba(255, 224, 152, 0.26)');
  subtleGutter.addColorStop(0.32, 'rgba(72, 204, 246, 0.16)');
  subtleGutter.addColorStop(0.68, 'rgba(132, 102, 232, 0.07)');
  subtleGutter.addColorStop(1, 'rgba(0, 0, 0, 0)');
  eCtx.fillStyle = subtleGutter;
  eCtx.fillRect(0, 0, w, h);

  // Scale into clean 512 x 680 logical manuscript layout space (2x crisp supersampled)
  ctx.save();
  eCtx.save();
  ctx.scale(w / 512, h / 680);
  eCtx.scale(w / 512, h / 680);

  // Offset slightly away from bound spine gutter so margins stay optically balanced when curved
  const gutterShift = side === 'left' ? -8 : 8;
  const frameL = 34 + gutterShift;
  const frameR = 478 + gutterShift;
  const frameW = frameR - frameL;
  const frameMid = (frameL + frameR) * 0.5;
  const frameT = 30;
  const frameB = 650;
  const frameH = frameB - frameT;

  // Delicate outer gilded double frame + engraved botanical corner scrolls
  ctx.strokeStyle = '#9F711E';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(frameL, frameT, frameW, frameH);
  ctx.strokeStyle = 'rgba(20, 52, 118, 0.52)';
  ctx.lineWidth = 1.05;
  ctx.strokeRect(frameL + 7, frameT + 7, frameW - 14, frameH - 14);

  eCtx.strokeStyle = 'rgba(255, 212, 118, 0.14)';
  eCtx.lineWidth = 1.0;
  eCtx.strokeRect(frameL, frameT, frameW, frameH);

  // Ornate miniature corner L-scrolls & diamond studs
  const drawPageCorner = (x: number, y: number, dx: number, dy: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dx, dy);
    ctx.fillStyle = '#B38227';
    drawPageFourStar(ctx, 0, 0, 5.5);
    ctx.strokeStyle = '#9F711E';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(8, 13);
    ctx.quadraticCurveTo(18, 12, 24, 19);
    ctx.moveTo(13, 8);
    ctx.quadraticCurveTo(12, 18, 19, 24);
    ctx.stroke();
    ctx.fillStyle = 'rgba(18, 140, 184, 0.72)';
    ctx.beginPath();
    ctx.arc(14, 14, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawPageCorner(frameL, frameT, 1, 1);
  drawPageCorner(frameR, frameT, -1, 1);
  drawPageCorner(frameR, frameB, -1, -1);
  drawPageCorner(frameL, frameB, 1, -1);

  // Faint watermark celestial compass halo behind the center of the page
  ctx.save();
  ctx.strokeStyle = 'rgba(159, 113, 30, 0.085)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.arc(frameMid, 345, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(frameMid, 345, 134, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Helper: Draw a subtle flourished horizontal divider rule
  const drawFlourishRule = (y: number, halfSpan: number, col = 'rgba(159, 113, 30, 0.56)') => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(frameMid - halfSpan, y);
    ctx.lineTo(frameMid - 9, y);
    ctx.moveTo(frameMid + 9, y);
    ctx.lineTo(frameMid + halfSpan, y);
    ctx.stroke();
    ctx.fillStyle = '#B8862B';
    drawPageFourStar(ctx, frameMid, y, 4.0);
    ctx.fillStyle = 'rgba(18, 140, 184, 0.75)';
    ctx.beginPath();
    ctx.arc(frameMid - halfSpan, y, 1.5, 0, Math.PI * 2);
    ctx.arc(frameMid + halfSpan, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  };

  // Helper: Compact engraved directory row (for Spread 0 — All 9 sectors at once!)
  const drawDirectoryRow = (
    entry: BookSectorEntry,
    rowY: number,
    rowH: number,
    showBottomRule: boolean,
  ) => {
    const padX = 24;
    const medR = Math.min(34, rowH * 0.365);
    const medX = frameL + padX + medR;
    const medY = rowY + rowH * 0.5;
    const textX = medX + medR + 18;
    const rightEdge = frameR - padX;

    // Soft tinted parchment backing band behind row for quiet editorial polish
    const bandGrad = ctx.createLinearGradient(frameL + 16, medY, frameR - 16, medY);
    bandGrad.addColorStop(0, 'rgba(180, 138, 60, 0.04)');
    bandGrad.addColorStop(0.5, 'rgba(18, 72, 146, 0.045)');
    bandGrad.addColorStop(1, 'rgba(180, 138, 60, 0.03)');
    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.roundRect(frameL + 18, rowY + 6, frameW - 36, rowH - 12, 10);
    ctx.fill();

    // Engraved double-ring gold & ink emblem medallion
    const medBg = ctx.createRadialGradient(medX - 5, medY - 5, 2, medX, medY, medR);
    medBg.addColorStop(0, '#FDF8EC');
    medBg.addColorStop(0.75, '#F0E4CA');
    medBg.addColorStop(1, '#E2D0AB');
    ctx.fillStyle = medBg;
    ctx.beginPath();
    ctx.arc(medX, medY, medR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#A67521';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(medX, medY, medR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = entry.accentColor;
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([2.8, 3.0]);
    ctx.beginPath();
    ctx.arc(medX, medY, medR - 3.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1.0;

    // Faint glowing halo strictly around medallion rim in emissive map
    eCtx.strokeStyle = entry.glowColor;
    eCtx.lineWidth = 1.2;
    eCtx.beginPath();
    eCtx.arc(medX, medY, medR, 0, Math.PI * 2);
    eCtx.stroke();

    // Crisp custom sector vector emblem
    const symScale = medR / 30.5;
    drawEngravedSectorSymbol(
      ctx,
      entry.key,
      medX,
      medY,
      symScale,
      entry.inkColor,
      entry.accentColor,
      '#BD8B2D',
      false,
    );
    drawEngravedSectorSymbol(
      eCtx,
      entry.key,
      medX,
      medY,
      symScale,
      entry.inkColor,
      entry.glowColor,
      'rgba(255, 214, 118, 0.18)',
      true,
    );

    // Small engraved numeral index + leader dot on right side
    ctx.font = '700 10.5px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9C6D1A';
    ctx.fillText(`SECTOR ${entry.num}  ·  ${entry.roman}`, textX, medY - 19);

    // Bold high-contrast engraved uppercase sector name
    ctx.font = '800 22.5px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = entry.inkColor;
    ctx.fillText(entry.title, textX, medY + 1);

    // Delicate right-side folio Roman ornament
    ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(146, 102, 26, 0.85)';
    ctx.fillText(entry.roman, rightEdge - 2, medY + 1);

    // Tiny decorative gold accent star right beside the Roman folio number
    ctx.fillStyle = entry.accentColor;
    ctx.globalAlpha = 0.72;
    drawPageFourStar(ctx, rightEdge - 4, medY - 18, 3.0);
    ctx.globalAlpha = 1.0;

    // Handwritten-style italic poetic motto beneath title
    ctx.font = 'italic 600 14px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(28, 46, 86, 0.86)';
    ctx.fillText(`“${entry.phrase}”`, textX, medY + 21);

    if (showBottomRule) {
      const ruleY = rowY + rowH;
      const rGrad = ctx.createLinearGradient(frameL + 26, ruleY, frameR - 26, ruleY);
      rGrad.addColorStop(0, 'rgba(159, 113, 30, 0)');
      rGrad.addColorStop(0.2, 'rgba(159, 113, 30, 0.42)');
      rGrad.addColorStop(0.5, 'rgba(18, 92, 152, 0.42)');
      rGrad.addColorStop(0.8, 'rgba(159, 113, 30, 0.42)');
      rGrad.addColorStop(1, 'rgba(159, 113, 30, 0)');
      ctx.strokeStyle = rGrad;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(frameL + 26, ruleY);
      ctx.lineTo(frameR - 26, ruleY);
      ctx.stroke();
    }
  };

  // Helper: Large illuminated showcase plaque (for Spreads 1 & 2)
  const drawShowcasePlate = (
    entry: BookSectorEntry,
    boxY: number,
    boxH: number,
  ) => {
    const boxL = frameL + 22;
    const boxW = frameW - 44;
    const cy = boxY + boxH * 0.5;

    ctx.fillStyle = 'rgba(255, 250, 238, 0.55)';
    ctx.strokeStyle = 'rgba(162, 114, 30, 0.62)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(boxL, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(22, 60, 132, 0.24)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.roundRect(boxL + 5, boxY + 5, boxW - 10, boxH - 10, 9);
    ctx.stroke();

    const medR = Math.min(46, boxH * 0.36);
    const medX = boxL + 24 + medR;
    ctx.fillStyle = '#F3E7CE';
    ctx.beginPath();
    ctx.arc(medX, cy, medR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#A67521';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.strokeStyle = entry.accentColor;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3.5, 3.5]);
    ctx.beginPath();
    ctx.arc(medX, cy, medR - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    eCtx.strokeStyle = entry.glowColor;
    eCtx.lineWidth = 1.3;
    eCtx.beginPath();
    eCtx.arc(medX, cy, medR, 0, Math.PI * 2);
    eCtx.stroke();

    const s = medR / 29;
    drawEngravedSectorSymbol(
      ctx,
      entry.key,
      medX,
      cy,
      s,
      entry.inkColor,
      entry.accentColor,
      '#BD8B2D',
      false,
    );
    drawEngravedSectorSymbol(
      eCtx,
      entry.key,
      medX,
      cy,
      s,
      entry.inkColor,
      entry.glowColor,
      'rgba(255, 214, 118, 0.2)',
      true,
    );

    const tx = medX + medR + 20;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '700 11px "Outfit", sans-serif';
    ctx.fillStyle = '#9C6D1A';
    ctx.fillText(`REALM ${entry.roman}  ·  NO. ${entry.num}`, tx, cy - 30);

    ctx.font = '800 26px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = entry.inkColor;
    ctx.fillText(entry.title, tx, cy - 6);

    ctx.strokeStyle = entry.accentColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tx, cy + 10);
    ctx.lineTo(tx + 96, cy + 10);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    ctx.font = 'italic 600 15.5px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#182D5E';
    ctx.fillText(`“${entry.phrase}”`, tx, cy + 25);

    ctx.font = 'italic 500 12.5px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = 'rgba(42, 62, 104, 0.78)';
    ctx.fillText(entry.detailNote, tx, cy + 43);
  };

  // Render exact chapter spread content
  const spread = ((chapterVariant % 3) + 3) % 3;

  if (spread === 0) {
    if (side === 'left') {
      // SPREAD I · LEFT: Ornate Title Header + Sectors 01–04
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  THE MAGICAL DIRECTORY  ~', frameMid, 62);

      ctx.font = '800 28px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0B1F4D';
      ctx.fillText('DREAM DIARY', frameMid, 91);

      ctx.font = 'italic 600 15px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#2A437A';
      ctx.fillText('Index of the Nine Creative Realms', frameMid, 114);
      drawFlourishRule(132, 148);

      const leftSectors = BOOK_SECTOR_ENTRIES.slice(0, 4); // WRITING, EDITING, AESTHETIC, K-POP
      const startY = 148;
      const rowH = 109;
      leftSectors.forEach((entry, i) => {
        drawDirectoryRow(entry, startY + i * rowH, rowH, i < leftSectors.length - 1);
      });

      // Quiet handwritten closing flourish above folio numeral
      ctx.textAlign = 'center';
      ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = 'rgba(112, 78, 26, 0.8)';
      ctx.fillText('“Every soul carries a quiet universe.”', frameMid, 601);
    } else {
      // SPREAD I · RIGHT: Header + Sectors 05–09
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  TABLE OF REALMS  ~', frameMid, 60);

      ctx.font = '700 20px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0D2457';
      ctx.fillText('REALMS OF WONDER', frameMid, 84);
      drawFlourishRule(102, 144);

      const rightSectors = BOOK_SECTOR_ENTRIES.slice(4, 9); // ERUDITION, ART, DRAMAFLIX, ANIME, PLAYZONE
      const startY = 114;
      const rowH = 93.5;
      rightSectors.forEach((entry, i) => {
        drawDirectoryRow(entry, startY + i * rowH, rowH, i < rightSectors.length - 1);
      });

      // Handwritten diary motto footer
      ctx.textAlign = 'center';
      ctx.font = 'italic 600 13.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = 'rgba(112, 78, 26, 0.85)';
      ctx.fillText('“Where every dream has a story.”', frameMid, 601);
    }
  } else if (spread === 1) {
    if (side === 'left') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  ILLUMINATED PLATES · PART I  ~', frameMid, 62);
      ctx.font = '800 21px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0D2457';
      ctx.fillText('ARTS OF EXPRESSION', frameMid, 88);
      drawFlourishRule(108, 140);

      const items = [
        BOOK_SECTOR_ENTRIES[0], // WRITING
        BOOK_SECTOR_ENTRIES[1], // EDITING
        BOOK_SECTOR_ENTRIES[2], // AESTHETIC
      ];
      items.forEach((e, i) => drawShowcasePlate(e, 128 + i * 154, 138));
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  ILLUMINATED PLATES · PART II  ~', frameMid, 62);
      ctx.font = '800 21px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0D2457';
      ctx.fillText('MELODY & CANVAS', frameMid, 88);
      drawFlourishRule(108, 140);

      drawShowcasePlate(BOOK_SECTOR_ENTRIES[3], 136, 150); // K-POP
      drawShowcasePlate(BOOK_SECTOR_ENTRIES[5], 308, 150); // ART

      // Subtle engraved celestial butterfly colophon filling bottom space gracefully
      const cy = 532;
      drawFlourishRule(482, 112);
      ctx.strokeStyle = 'rgba(18, 66, 142, 0.66)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(frameMid, cy);
      ctx.bezierCurveTo(frameMid - 14, cy - 26, frameMid - 44, cy - 22, frameMid - 36, cy - 1);
      ctx.bezierCurveTo(frameMid - 30, cy + 10, frameMid - 12, cy + 8, frameMid, cy + 3);
      ctx.moveTo(frameMid, cy);
      ctx.bezierCurveTo(frameMid + 14, cy - 26, frameMid + 44, cy - 22, frameMid + 36, cy - 1);
      ctx.bezierCurveTo(frameMid + 30, cy + 10, frameMid + 12, cy + 8, frameMid, cy + 3);
      ctx.stroke();
      ctx.fillStyle = '#B8862B';
      drawPageFourStar(ctx, frameMid, cy + 1, 4.2);
      ctx.font = 'italic 600 14px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#2A437A';
      ctx.fillText('“Create freely, respect deeply, inspire gently.”', frameMid, 578);
    }
  } else {
    if (side === 'left') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  ILLUMINATED PLATES · PART III  ~', frameMid, 62);
      ctx.font = '800 21px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0D2457';
      ctx.fillText('WISDOM & CINEMA', frameMid, 88);
      drawFlourishRule(108, 140);

      drawShowcasePlate(BOOK_SECTOR_ENTRIES[4], 148, 162); // ERUDITION
      drawShowcasePlate(BOOK_SECTOR_ENTRIES[6], 338, 162); // DRAMAFLIX

      ctx.font = 'italic 600 14.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#2A437A';
      ctx.fillText('“Stories connect hearts across every distance.”', frameMid, 558);
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 12.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#986B1D';
      ctx.fillText('~  ILLUMINATED PLATES · PART IV  ~', frameMid, 62);
      ctx.font = '800 21px "Outfit", system-ui, sans-serif';
      ctx.fillStyle = '#0D2457';
      ctx.fillText('STARLIGHT & PLAY', frameMid, 88);
      drawFlourishRule(108, 140);

      drawShowcasePlate(BOOK_SECTOR_ENTRIES[7], 136, 150); // ANIME
      drawShowcasePlate(BOOK_SECTOR_ENTRIES[8], 308, 150); // PLAYZONE

      // Authentic embossed closing crest seal for Dream Diary
      const sy = 530;
      drawFlourishRule(480, 112);
      ctx.strokeStyle = '#9F711E';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(frameMid, sy, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#0E2964';
      ctx.beginPath();
      ctx.arc(frameMid, sy, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8BE5E';
      ctx.font = '800 12px "Outfit", sans-serif';
      ctx.fillText('DD', frameMid, sy + 1);
      drawPageFourStar(ctx, frameMid, sy - 13, 3.2);
      drawPageFourStar(ctx, frameMid, sy + 13, 3.2);

      ctx.font = 'italic 600 13.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = '#7A5418';
      ctx.fillText('Official Archive · Dream Diary Community', frameMid, 580);
    }
  }

  // Subtle decorative folio numeral at bottom center
  const romanNums = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const pageIdx = spread * 2 + (side === 'left' ? 0 : 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 700 13px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#8F641D';
  ctx.fillText(`— ${romanNums[pageIdx]} —`, frameMid, 627);

  // Delicate, sparse golden & cyan stardust pinpoints strictly near outer margins (never cluttering text)
  const marginSparkCols = [
    'rgba(182, 134, 42, 0.55)',
    'rgba(18, 140, 184, 0.45)',
    'rgba(112, 74, 198, 0.42)',
  ];
  for (let i = 0; i < 18; i++) {
    const onTopBot = i % 2 === 0;
    const sx = onTopBot
      ? frameL + 22 + hash2(i, 2.2 + seedOffset) * (frameW - 44)
      : i % 4 === 1
        ? frameL + 13
        : frameR - 13;
    const sy = onTopBot
      ? i % 4 === 0
        ? frameT + 14
        : frameB - 14
      : frameT + 44 + hash2(i, 9.4 + seedOffset) * (frameH - 88);
    const sr = 1.0 + hash2(i, 5.5) * 1.4;
    ctx.fillStyle = marginSparkCols[i % marginSparkCols.length];
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();

    eCtx.fillStyle = 'rgba(255, 224, 138, 0.22)';
    eCtx.beginPath();
    eCtx.arc(sx, sy, sr * 1.1, 0, Math.PI * 2);
    eCtx.fill();
  }

  ctx.restore();
  eCtx.restore();

  // Gentle vertical edge AO shading for physical paper roll & depth
  const topBottomAo = ctx.createLinearGradient(0, 0, 0, h);
  topBottomAo.addColorStop(0, 'rgba(24, 20, 14, 0.22)');
  topBottomAo.addColorStop(0.04, 'rgba(24, 20, 14, 0)');
  topBottomAo.addColorStop(0.96, 'rgba(24, 20, 14, 0)');
  topBottomAo.addColorStop(1, 'rgba(24, 20, 14, 0.26)');
  ctx.fillStyle = topBottomAo;
  ctx.fillRect(0, 0, w, h);

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;

  const normalMap = heightCanvasToNormalTexture(hgt, 1.45, maxAnisotropy);

  const emissiveMap = new THREE.CanvasTexture(em);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, normalMap, emissiveMap };
}

export interface ButterflyWingPBRSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Generates an ultra-detailed 768x768 photorealistic PBR butterfly wing pair half
 * (hinged along x = 0): sRGB albedo with overlapping Morpho-style structural micro-scales,
 * Sobel tangent-space normal map with raised chitin veins & fluted membrane cells,
 * calibrated roughness map (velvet matte dark borders vs glossy iridescent scale bands),
 * and vein-masked emissive map so dark anatomical veins always stay razor-sharp.
 */
export function createButterflyWingTexture(
  variant: ButterflyColorVariant,
  maxAnisotropy = 4,
): ButterflyWingPBRSet {
  const size = 768;
  const sc = size / 512;

  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const em = document.createElement('canvas');
  em.width = size;
  em.height = size;
  const eCtx = em.getContext('2d')!;
  eCtx.clearRect(0, 0, size, size);

  const hgt = document.createElement('canvas');
  hgt.width = 512;
  hgt.height = 512;
  const hCtx = hgt.getContext('2d')!;
  hCtx.fillStyle = '#555555';
  hCtx.fillRect(0, 0, 512, 512);

  const rgh = document.createElement('canvas');
  rgh.width = 512;
  rgh.height = 512;
  const rCtx = rgh.getContext('2d')!;
  rCtx.fillStyle = '#484848'; // silky low roughness on iridescent wing membrane
  rCtx.fillRect(0, 0, 512, 512);

  const palettes: Record<
    ButterflyColorVariant,
    {
      core: string;
      inner: string;
      mid: string;
      outer: string;
      rim: string;
      edgeGlow: string;
      glow: string;
      spot: string;
      ocelli: string;
      scaleA: string;
      scaleB: string;
    }
  > = {
    cyan: {
      core: '#F4FFFF',
      inner: '#6AF6FF',
      mid: '#069EF5',
      outer: '#092B88',
      rim: '#030820',
      edgeGlow: '#7AF6FF',
      glow: '#3EE2FF',
      spot: '#F6FDFF',
      ocelli: '#8D6BFF',
      scaleA: 'rgba(136, 250, 255, 0.34)',
      scaleB: 'rgba(18, 120, 255, 0.24)',
    },
    electric: {
      core: '#ECFCFF',
      inner: '#3AC8FF',
      mid: '#085BFF',
      outer: '#0F1B74',
      rim: '#03071E',
      edgeGlow: '#66DCFF',
      glow: '#0FA8FF',
      spot: '#E4FCFF',
      ocelli: '#48E5FF',
      scaleA: 'rgba(92, 224, 255, 0.34)',
      scaleB: 'rgba(116, 98, 255, 0.22)',
    },
    sapphire: {
      core: '#E8F9FF',
      inner: '#42C2FF',
      mid: '#0A4ED6',
      outer: '#0B1A62',
      rim: '#02061A',
      edgeGlow: '#6CE0FF',
      glow: '#24B4FF',
      spot: '#FFF0B8',
      ocelli: '#7B66FF',
      scaleA: 'rgba(104, 224, 255, 0.32)',
      scaleB: 'rgba(255, 224, 146, 0.16)',
    },
    violet: {
      core: '#F6EEFF',
      inner: '#B98EFF',
      mid: '#6E3FF5',
      outer: '#1E1478',
      rim: '#070422',
      edgeGlow: '#D8BAFF',
      glow: '#9264FF',
      spot: '#EAF8FF',
      ocelli: '#48E5FF',
      scaleA: 'rgba(216, 184, 255, 0.34)',
      scaleB: 'rgba(72, 229, 255, 0.22)',
    },
    purple: {
      core: '#F8ECFF',
      inner: '#BF6BFF',
      mid: '#6E24DC',
      outer: '#220B62',
      rim: '#07031E',
      edgeGlow: '#DF9EFF',
      glow: '#A65CFF',
      spot: '#FFECA8',
      ocelli: '#5CE6FF',
      scaleA: 'rgba(224, 158, 255, 0.32)',
      scaleB: 'rgba(100, 180, 255, 0.22)',
    },
    pink: {
      core: '#FFF0FA',
      inner: '#E884E2',
      mid: '#9B3FD6',
      outer: '#2D1270',
      rim: '#0B0424',
      edgeGlow: '#EAB4FF',
      glow: '#C468EE',
      spot: '#E4FCFF',
      ocelli: '#48E5FF',
      scaleA: 'rgba(244, 186, 255, 0.32)',
      scaleB: 'rgba(102, 210, 255, 0.22)',
    },
    aurora: {
      core: '#F0FFFE',
      inner: '#3EF2E4',
      mid: '#1E82FF',
      outer: '#5C28C8',
      rim: '#070524',
      edgeGlow: '#B8B8FF',
      glow: '#4EEAFF',
      spot: '#FFF0B4',
      ocelli: '#B47BFF',
      scaleA: 'rgba(124, 248, 242, 0.34)',
      scaleB: 'rgba(186, 134, 255, 0.28)',
    },
  };
  const pal = palettes[variant];

  // Anatomically scalloped Papilio / Morpho swallowtail forewing
  const traceForewing = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(4, 256);
    c.bezierCurveTo(18, 156, 114, 52, 286, 24);
    c.bezierCurveTo(404, 6, 480, 38, 490, 84);
    // Subtle scalloped outer margin lobes
    c.bezierCurveTo(494, 108, 476, 128, 466, 140);
    c.bezierCurveTo(466, 154, 444, 174, 430, 184);
    c.bezierCurveTo(426, 200, 398, 218, 382, 224);
    c.bezierCurveTo(372, 240, 338, 254, 314, 258);
    c.bezierCurveTo(256, 272, 132, 278, 4, 256);
    c.closePath();
  };

  // Anatomically scalloped swallowtail hindwing with elegant tapered tail lobe
  const traceHindwing = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(6, 260);
    c.bezierCurveTo(136, 250, 294, 264, 332, 316);
    c.bezierCurveTo(346, 336, 334, 358, 322, 366);
    c.bezierCurveTo(324, 386, 302, 404, 282, 408);
    c.bezierCurveTo(276, 424, 252, 436, 232, 434);
    // Slender curved swallowtail extension
    c.bezierCurveTo(222, 456, 218, 482, 208, 498);
    c.bezierCurveTo(196, 502, 190, 468, 180, 442);
    c.bezierCurveTo(156, 452, 128, 446, 108, 428);
    c.bezierCurveTo(84, 432, 58, 412, 46, 386);
    c.bezierCurveTo(22, 368, 12, 324, 6, 260);
    c.closePath();
  };

  const paintWing = (
    c: CanvasRenderingContext2D,
    trace: (t: CanvasRenderingContext2D) => void,
    gx: number,
    gy: number,
    gr: number,
    isEmissive: boolean,
  ) => {
    c.save();
    c.scale(sc, sc);
    trace(c);
    const grad = c.createRadialGradient(18, 260, 10, gx, gy, gr);
    if (isEmissive) {
      grad.addColorStop(0, '#E8FCFF');
      grad.addColorStop(0.26, pal.glow);
      grad.addColorStop(0.62, pal.mid);
      grad.addColorStop(0.84, 'rgba(10,20,70,0.18)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      grad.addColorStop(0, pal.core);
      grad.addColorStop(0.18, pal.inner);
      grad.addColorStop(0.52, pal.mid);
      grad.addColorStop(0.79, pal.outer);
      grad.addColorStop(0.93, pal.rim);
      grad.addColorStop(1, pal.rim);
    }
    c.globalAlpha = isEmissive ? 0.78 : 0.94;
    c.fillStyle = grad;
    c.fill();

    if (!isEmissive) {
      c.clip();

      // Subtle silky radial sheen streaks emanating from thorax hinge (like real Morpho fibers)
      for (let r = 0; r < 64; r++) {
        const ang = -1.15 + (r / 64) * 2.55;
        c.strokeStyle = r % 2 === 0 ? pal.scaleA : pal.scaleB;
        c.lineWidth = 1.6 + hash2(r, 2.7) * 2.4;
        c.beginPath();
        c.moveTo(10, 260);
        c.lineTo(10 + Math.cos(ang) * 520, 260 + Math.sin(ang) * 520);
        c.stroke();
      }

      // Overlapping microscopic iridescent scale rows (curved concentric biological arcs)
      for (let s = 0; s < 1400; s++) {
        const rad = 28 + Math.pow(hash2(s, 1.9), 0.72) * 440;
        const ang = -1.1 + hash2(s, 7.3) * 2.45;
        const sx = 10 + Math.cos(ang) * rad;
        const sy = 260 + Math.sin(ang) * rad;
        const sw = 1.5 + hash2(s, 4.1) * 2.5;
        c.fillStyle =
          s % 7 === 0
            ? 'rgba(255,255,255,0.34)'
            : s % 3 === 0
              ? pal.scaleA
              : pal.scaleB;
        c.beginPath();
        c.ellipse(sx, sy, sw * 1.65, sw * 0.68, ang, 0, Math.PI * 2);
        c.fill();
      }

      // Soft oblique prismatic specular ribbon across the discal field
      const bandGrad = c.createLinearGradient(70, 60, 440, 420);
      bandGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
      bandGrad.addColorStop(0.36, 'rgba(255,255,255,0.04)');
      bandGrad.addColorStop(0.68, 'rgba(136,220,255,0.14)');
      bandGrad.addColorStop(1, 'rgba(182,126,255,0.16)');
      c.fillStyle = bandGrad;
      c.fillRect(0, 0, 512, 512);

      // Velvety wide dark chitin sub-marginal frame (crucial for realistic non-cartoon read!)
      c.strokeStyle = pal.rim;
      c.lineWidth = 28;
      c.globalAlpha = 0.88;
      trace(c);
      c.stroke();

      // Fine crystalline rim edge highlight catching backlight
      c.strokeStyle = pal.edgeGlow;
      c.globalAlpha = 0.72;
      c.lineWidth = 2.8;
      trace(c);
      c.stroke();

      // Delicate furry thoracic scale fringe near wing root (x = 0..46)
      const rootHair = c.createRadialGradient(12, 260, 4, 18, 260, 68);
      rootHair.addColorStop(0, 'rgba(4, 10, 32, 0.72)');
      rootHair.addColorStop(0.45, 'rgba(40, 120, 220, 0.25)');
      rootHair.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 1;
      c.fillStyle = rootHair;
      c.fillRect(0, 180, 100, 160);
    } else {
      // Mask out outer dark chitin margin on emissive so velvet borders stay deeply dark
      c.strokeStyle = '#000000';
      c.lineWidth = 24;
      c.globalAlpha = 0.92;
      trace(c);
      c.stroke();

      // Delicate thin outer backlit rim thread
      c.strokeStyle = pal.edgeGlow;
      c.shadowColor = pal.edgeGlow;
      c.shadowBlur = 10;
      c.globalAlpha = 0.68;
      c.lineWidth = 2.6;
      trace(c);
      c.stroke();
    }
    c.restore();
  };

  paintWing(ctx, traceHindwing, 148, 356, 286, false);
  paintWing(ctx, traceForewing, 222, 166, 422, false);

  paintWing(eCtx, traceHindwing, 148, 356, 268, true);
  paintWing(eCtx, traceForewing, 222, 166, 396, true);

  // Paint roughness contrast: velvet matte border (~0.78) vs glossy iridescent scales (~0.20)
  for (const trace of [traceHindwing, traceForewing]) {
    rCtx.save();
    trace(rCtx);
    rCtx.fillStyle = '#363636';
    rCtx.fill();
    rCtx.strokeStyle = '#c8c8c8'; // matte velvet outer chitin border
    rCtx.lineWidth = 30;
    rCtx.stroke();
    rCtx.restore();

    // Slightly dome the wing interior in the heightmap
    hCtx.save();
    trace(hCtx);
    hCtx.fillStyle = '#787878';
    hCtx.fill();
    hCtx.strokeStyle = '#9c9c9c';
    hCtx.lineWidth = 10;
    hCtx.stroke();
    hCtx.restore();
  }

  // Anatomically accurate branching Lepidoptera venation (discal cell, radial, median, cubital, cross veins)
  const foreVeins: Array<[number, number, number, number, number, number, number]> = [
    // Costa leading-edge structural spar (thickest!)
    [6, 250, 140, 82, 466, 44, 5.2],
    // Subcosta & radial trunk
    [10, 252, 178, 118, 480, 82, 3.6],
    [14, 254, 212, 146, 462, 134, 3.2],
    [14, 256, 228, 174, 434, 178, 3.0],
    [14, 258, 216, 206, 386, 218, 2.8],
    [12, 260, 184, 236, 326, 252, 2.6],
    [10, 262, 132, 258, 246, 268, 2.4],
    // Forking apical radial branches
    [224, 146, 316, 102, 422, 30, 2.2],
    [252, 134, 352, 94, 474, 62, 2.0],
    [248, 178, 340, 148, 456, 152, 2.0],
    [228, 204, 318, 194, 412, 198, 1.9],
    // Discal cell closing cross-veins
    [198, 142, 226, 166, 230, 198, 2.6],
    [230, 198, 218, 220, 192, 234, 2.1],
    [142, 168, 164, 192, 168, 220, 1.6],
    // Delicate sub-marginal connecting veinlets
    [340, 96, 356, 122, 358, 148, 1.4],
    [358, 148, 352, 172, 336, 196, 1.4],
  ];
  const hindVeins: Array<[number, number, number, number, number, number, number]> = [
    [12, 266, 168, 272, 324, 314, 3.2],
    [12, 270, 174, 302, 318, 362, 3.0],
    [10, 276, 154, 338, 278, 404, 2.8],
    [10, 282, 132, 364, 226, 430, 2.7],
    // Strong tail-supporting M3 vein running down the swallowtail
    [10, 286, 118, 378, 206, 492, 3.0],
    [10, 290, 86, 368, 132, 438, 2.4],
    [8, 296, 48, 354, 72, 408, 2.1],
    // Hindwing discal cross-vein
    [128, 282, 156, 312, 136, 354, 2.2],
    [136, 354, 108, 368, 84, 372, 1.7],
  ];

  const drawVeins = (list: typeof foreVeins) => {
    for (const [x0, y0, cx, cy, x1, y1, lw] of list) {
      // Crisp dark chitin vein in albedo
      ctx.save();
      ctx.scale(sc, sc);
      ctx.strokeStyle = 'rgba(3, 8, 28, 0.88)';
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      // Hairline micro-specular glint along top side of vein tube
      ctx.strokeStyle = 'rgba(232, 250, 255, 0.42)';
      ctx.lineWidth = Math.max(0.75, lw * 0.3);
      ctx.beginPath();
      ctx.moveTo(x0, y0 - 1.2);
      ctx.quadraticCurveTo(cx, cy - 1.2, x1, y1 - 1.2);
      ctx.stroke();
      ctx.restore();

      // Carve vein strictly dark inside emissiveMap so veins NEVER blow out under bloom/glow!
      eCtx.save();
      eCtx.scale(sc, sc);
      eCtx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      eCtx.lineWidth = lw * 1.08;
      eCtx.lineCap = 'round';
      eCtx.beginPath();
      eCtx.moveTo(x0, y0);
      eCtx.quadraticCurveTo(cx, cy, x1, y1);
      eCtx.stroke();
      eCtx.restore();

      // Raised tubular ridge in heightmap for authentic 3D normal-mapped lighting across veins!
      hCtx.strokeStyle = '#f4f4f4';
      hCtx.lineWidth = lw * 1.25;
      hCtx.lineCap = 'round';
      hCtx.beginPath();
      hCtx.moveTo(x0, y0);
      hCtx.quadraticCurveTo(cx, cy, x1, y1);
      hCtx.stroke();

      // Slightly higher matte roughness on dark chitin veins
      rCtx.strokeStyle = '#9e9e9e';
      rCtx.lineWidth = lw * 1.1;
      rCtx.lineCap = 'round';
      rCtx.beginPath();
      rCtx.moveTo(x0, y0);
      rCtx.quadraticCurveTo(cx, cy, x1, y1);
      rCtx.stroke();
    }
  };
  drawVeins(foreVeins);
  drawVeins(hindVeins);

  // Subtle biological dark-ringed eyespots (ocelli) along hindwing outer cells
  const ocelliList: Array<[number, number, number]> = [
    [276, 336, 12],
    [252, 378, 14],
    [214, 408, 11],
  ];
  for (const [ox, oy, or] of ocelliList) {
    ctx.save();
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(3, 6, 22, 0.72)';
    ctx.beginPath();
    ctx.arc(ox, oy, or, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.ocelli;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(ox, oy, or * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ox - or * 0.2, oy - or * 0.2, or * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    eCtx.save();
    eCtx.scale(sc, sc);
    eCtx.strokeStyle = pal.ocelli;
    eCtx.lineWidth = 1.6;
    eCtx.beginPath();
    eCtx.arc(ox, oy, or * 0.66, 0, Math.PI * 2);
    eCtx.stroke();
    eCtx.restore();
  }

  // Delicate marginal crescent lunules & bioluminescent pearls
  const spots: Array<[number, number, number]> = [
    [452, 62, 6.2],
    [466, 92, 5.8],
    [448, 126, 5.4],
    [418, 162, 5.0],
    [382, 194, 4.6],
    [340, 222, 4.2],
    [402, 84, 7.2],
    [372, 118, 5.6],
    [310, 326, 5.4],
    [304, 366, 5.8],
    [268, 400, 5.2],
    [224, 424, 4.8],
    [206, 482, 4.2],
    [156, 428, 4.6],
    [106, 412, 4.4],
  ];
  for (const [sx, sy, sr] of spots) {
    for (const target of [ctx, eCtx]) {
      target.save();
      target.scale(sc, sc);
      const g = target.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.9);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.38, pal.spot);
      g.addColorStop(0.7, pal.edgeGlow);
      g.addColorStop(1, 'rgba(72,229,255,0)');
      target.fillStyle = g;
      target.beginPath();
      target.arc(sx, sy, sr * 1.9, 0, Math.PI * 2);
      target.fill();
      target.restore();
    }
    // Glossy specular highlight on pearls
    rCtx.fillStyle = '#181818';
    rCtx.beginPath();
    rCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const normalMap = heightCanvasToNormalTexture(hgt, 2.35, maxAnisotropy);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rgh);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(em);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;
  emissiveMap.needsUpdate = true;

  return { map, normalMap, roughnessMap, emissiveMap };
}

/**
 * Generates a delicate glowing translucent petal texture for floating 3D luminous blossoms.
 */
export function createBlossomPetalTexture(
  tint: 'cyan' | 'pink' | 'lavender' | 'gold',
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const stops = {
    cyan: ['#FFF7D6', '#6EF2FF', '#1278F0'],
    pink: ['#FFF3FA', '#FF8AD6', '#8E34CC'],
    lavender: ['#F8F2FF', '#C49EFF', '#4358E6'],
    gold: ['#FFFFFF', '#FFE08A', '#D68624'],
  }[tint];

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.bezierCurveTo(46, 200, 32, 92, 128, 14);
  ctx.bezierCurveTo(224, 92, 210, 200, 128, 246);
  ctx.closePath();

  const grad = ctx.createLinearGradient(128, 246, 128, 14);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.45, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.globalAlpha = 0.86;
  ctx.fillStyle = grad;
  ctx.fill();

  // Delicate luminous midrib & radiating petal veins
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(128, 244);
  ctx.lineTo(128, 24);
  ctx.stroke();

  ctx.lineWidth = 1.1;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    ctx.beginPath();
    ctx.moveTo(128, 224);
    ctx.quadraticCurveTo(128 + i * 24, 130, 128 + i * 16, 42);
    ctx.stroke();
  }

  // Luminous soft outer edge
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.bezierCurveTo(46, 200, 32, 92, 128, 14);
  ctx.bezierCurveTo(224, 92, 210, 200, 128, 246);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a smooth radial glow sprite with soft Gaussian falloff (zero harsh circle ring).
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.18, 'rgba(220, 248, 255, 0.88)');
  grad.addColorStop(0.45, 'rgba(92, 218, 255, 0.28)');
  grad.addColorStop(0.76, 'rgba(130, 88, 255, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic soft elliptical contact shadow texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  grad.addColorStop(0, 'rgba(1, 4, 16, 0.88)');
  grad.addColorStop(0.42, 'rgba(2, 7, 26, 0.58)');
  grad.addColorStop(0.75, 'rgba(2, 11, 37, 0.16)');
  grad.addColorStop(1, 'rgba(2, 11, 37, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp 1024x1024 prismatic celestial astrolabe ring texture
 * blending cyan, neon violet, magical pink arcs, and sparkling 24k golden cardinal stars.
 */
export function createRuneRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);

  // Outer fine concentric rings (cyan, gold, violet, pink)
  ctx.strokeStyle = 'rgba(116, 238, 255, 0.9)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, 0, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 214, 108, 0.56)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(0, 0, 444, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(176, 122, 255, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 392, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 118, 206, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 366, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine degree ticks & golden-white celestial star nodes
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    if (i % 8 === 0) {
      const isCard = i % 24 === 0;
      ctx.fillStyle = isCard ? '#FFE394' : '#F5FAFF';
      ctx.beginPath();
      ctx.moveTo(436, 0);
      ctx.lineTo(418, isCard ? 9 : 7);
      ctx.lineTo(400, 0);
      ctx.lineTo(418, isCard ? -9 : -7);
      ctx.closePath();
      ctx.fill();

      if (isCard) {
        ctx.strokeStyle = 'rgba(255, 214, 106, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(418, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (i % 2 === 0) {
      ctx.strokeStyle =
        i % 4 === 0 ? 'rgba(84, 234, 255, 0.65)' : 'rgba(255, 136, 214, 0.5)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(404, 0);
      ctx.lineTo(432, 0);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(176, 136, 255, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(411, 0);
      ctx.lineTo(425, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Geometric sacred starlight arcs alternating cyan & gold
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const a1 = (i / 12) * Math.PI * 2;
    const a2 = ((i + 5) / 12) * Math.PI * 2;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(72, 229, 255, 0.24)' : 'rgba(255, 212, 108, 0.2)';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * 392, Math.sin(a1) * 392);
    ctx.lineTo(Math.cos(a2) * 392, Math.sin(a2) * 392);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates carved metallic-stone normal map for the 3D portal ring housing.
 */
export function createCarvedStoneNormalMap(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n =
        valueNoise2D(x * 0.08, y * 0.08) * 0.55 +
        valueNoise2D(x * 0.24, y * 0.24) * 0.3 +
        Math.sin(x * 0.32) * 0.15;
      const v = Math.round(Math.max(0, Math.min(1, n)) * 255);
      const i = (y * w + x) * 4;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = heightCanvasToNormalTexture(canvas, 2.35, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  return tex;
}
