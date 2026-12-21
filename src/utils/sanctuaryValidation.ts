// Validation & sanitization helpers kept strictly synchronized with firebase-blueprint.json

export const MEMORY_CONSTRAINTS = {
  titleMin: 2,
  titleMax: 80,
  descriptionMin: 4,
  descriptionMax: 420,
  imageUrlMax: 600,
  authorNameMax: 60,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  imageUrlPattern: /^(https:\/\/|\/assets\/|\/src\/assets\/)[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/,
} as const;

export const WISH_CONSTRAINTS = {
  messageMin: 6,
  messageMax: 160,
  displayNameMin: 1,
  displayNameMax: 28,
  cooldownSeconds: 30,
} as const;

export type AccentTone = 'cyan' | 'amethyst' | 'gold' | 'rose';

/** Strip control chars and normalize excessive whitespace without altering Bengali or Unicode text */
export function sanitizePlainText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Validate safe photograph URL (HTTPS or bundled Dream Diary /assets/ & /src/assets/ paths only) */
export function validateSafeImageUrl(url: string): string | null {
  const cleaned = url.trim();
  if (!cleaned) return 'Please choose or enter a photograph URL.';
  if (cleaned.length > MEMORY_CONSTRAINTS.imageUrlMax) {
    return `Image URL must be under ${MEMORY_CONSTRAINTS.imageUrlMax} characters.`;
  }
  const lower = cleaned.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return 'Only https:// image links or gallery images are allowed.';
  }
  if (!MEMORY_CONSTRAINTS.imageUrlPattern.test(cleaned)) {
    return 'Image URL must start with https:// or use one of the curated Dream Diary photos.';
  }
  return null;
}

/** Compute deterministic SHA-256 hex key (32–64 lowercase hex chars) for duplicate protection */
export async function computeWishKey(rawMessage: string): Promise<string> {
  const normalized = rawMessage
    .toLowerCase()
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[\s\p{P}]+/gu, ' ')
    .trim();

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`dd-wish:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const bytes = Array.from(new Uint8Array(digest));
    return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Deterministic non-crypto fallback for older environments (strictly lowercase hex, 32 chars)
  let h1 = 0xdeadbeef ^ normalized.length;
  let h2 = 0x41c6ce57 ^ normalized.length;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  const part4 = (Math.imul(h1, h2) >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}${part3}${part4}`;
}

export function validateMemoryInput(input: {
  title: string;
  description: string;
  imageUrl: string;
  memoryDate: string;
}): string | null {
  const title = sanitizePlainText(input.title, MEMORY_CONSTRAINTS.titleMax + 1);
  if (title.length < MEMORY_CONSTRAINTS.titleMin) {
    return `Title must be at least ${MEMORY_CONSTRAINTS.titleMin} characters.`;
  }
  if (title.length > MEMORY_CONSTRAINTS.titleMax) {
    return `Title cannot exceed ${MEMORY_CONSTRAINTS.titleMax} characters.`;
  }
  const desc = sanitizePlainText(input.description, MEMORY_CONSTRAINTS.descriptionMax + 1);
  if (desc.length < MEMORY_CONSTRAINTS.descriptionMin) {
    return `Description must be at least ${MEMORY_CONSTRAINTS.descriptionMin} characters.`;
  }
  if (desc.length > MEMORY_CONSTRAINTS.descriptionMax) {
    return `Description cannot exceed ${MEMORY_CONSTRAINTS.descriptionMax} characters.`;
  }
  const urlErr = validateSafeImageUrl(input.imageUrl);
  if (urlErr) return urlErr;
  if (!MEMORY_CONSTRAINTS.datePattern.test(input.memoryDate.trim())) {
    return 'Please select a valid date (YYYY-MM-DD).';
  }
  return null;
}

export function validateWishInput(input: { message: string; displayName: string }): string | null {
  const msg = sanitizePlainText(input.message, WISH_CONSTRAINTS.messageMax + 1);
  if (msg.length < WISH_CONSTRAINTS.messageMin) {
    return `Please write at least ${WISH_CONSTRAINTS.messageMin} characters for your wish.`;
  }
  if (msg.length > WISH_CONSTRAINTS.messageMax) {
    return `Wishes must be under ${WISH_CONSTRAINTS.messageMax} characters.`;
  }
  if (/https?:\/\/|www\./i.test(msg)) {
    return 'Please keep wishes pure and free of external links.';
  }
  if (/(.)\1{9,}/.test(msg)) {
    return 'Please avoid repeating the same character many times.';
  }
  const name = sanitizePlainText(input.displayName, WISH_CONSTRAINTS.displayNameMax + 1);
  if (name.length > WISH_CONSTRAINTS.displayNameMax) {
    return `Display name must be under ${WISH_CONSTRAINTS.displayNameMax} characters.`;
  }
  return null;
}

export function formatMemoryDate(isoDate: string): string {
  const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const CURATED_MEMORY_IMAGES = [
  {
    label: 'Memory Garden Sanctuary',
    url: '/src/assets/images/memory_garden_bg_1797876760305.jpg',
  },
  {
    label: 'Starry Wish Meadow',
    url: '/src/assets/images/wish_tree_bg_1797876761689.jpg',
  },
  {
    label: 'Dream Diary Banner',
    url: '/assets/aistudio/738235814_122107724751364795_1704626831147461506_n_00cdce7a.jpg',
  },
  {
    label: 'Glowing Rulebook',
    url: '/assets/aistudio/4muLd-4qbTk7z3pmBBxNl4VIvA2_Hv3AUYArgLECQuOqcgIWJyge8g9g3OQCpyTo092B763APeHzq0AUFMZOMxvwccJgd4DT5skqpCbzXV7M6uCvPNRUJWciKBCG3sbidCsad4-8v4J63yGFrriWXlIHtYmY-ZgTat2MXsXJxr_MqcdDRZg16wDA86MIQMsW_afdadd07.jpg',
  },
  {
    label: 'Magic Butterflies',
    url: '/assets/aistudio/jpxN0vU9_GcrwUWC-Qnap9CA-oqT6Eb5hXv2lW2uvIaoZ53sn2xGw6u4K1oxtcyJWLEXgwUqHZA1xLr1pE-V70lpvJjcBXNHbz8mA7D9r4On5C2SD7Rhwbm7EnS3AXH-F2ODpBLAIlm8uF75pDXgsQ-eHFg9N6z1SbC3j31mMg0_6e430329.jpg',
  },
  {
    label: 'Starry Portal',
    url: '/assets/aistudio/UVuLPaOsCrKzQGLGTdM_KBbLqJ08FbWoXWoglcGeOeGtOD9qsVXLW1LodkjF3HpYdCA8d3uO9CrF0hsYC7N6MHLisr-lqNa8onvZk6fgsio3nXur4AvuiojmZAhGKUAozMD_CQnCFwE4wAMY1qBVkUi2Vm6R78s7JRzGSx4gmdjTRO4qzaNV4jBovibQ4WKE_0f1df779.jpg',
  },
] as const;
