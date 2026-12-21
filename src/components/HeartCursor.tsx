import { useEffect, useRef, useState } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  kind: 'glint' | 'mote' | 'heart';
  rotation: number;
  vRot: number;
  color: string;
}

function createGlintSprite(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const px = 32;
  c.width = px;
  c.height = px;
  const g = c.getContext('2d')!;
  const half = px * 0.5;
  const size = half - 1;
  const inner = size * 0.22;
  g.translate(half, half);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, -size);
  g.quadraticCurveTo(inner * 0.6, -inner * 0.6, size, 0);
  g.quadraticCurveTo(inner * 0.6, inner * 0.6, 0, size);
  g.quadraticCurveTo(-inner * 0.6, inner * 0.6, -size, 0);
  g.quadraticCurveTo(-inner * 0.6, -inner * 0.6, 0, -size);
  g.closePath();
  g.fill();
  return c;
}

function createHeartSprite(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const px = 44;
  c.width = px;
  c.height = px;
  const g = c.getContext('2d')!;
  const half = px * 0.5;
  const scale = half * 0.88;
  g.translate(half, half * 1.15);
  g.scale(scale, scale);

  const grad = g.createRadialGradient(-0.25, -0.55, 0.08, 0, -0.25, 1.05);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.42, color);
  grad.addColorStop(1, 'rgba(72, 229, 255, 0.65)');

  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 0.38);
  g.bezierCurveTo(-0.56, -0.08, -0.84, -0.74, -0.36, -0.94);
  g.bezierCurveTo(-0.08, -1.04, 0, -0.74, 0, -0.6);
  g.bezierCurveTo(0, -0.74, 0.08, -1.04, 0.36, -0.94);
  g.bezierCurveTo(0.84, -0.74, 0.56, -0.08, 0, 0.38);
  g.closePath();
  g.fill();
  return c;
}

export function HeartCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const canUse = finePointer.matches && !reducedMotion.matches && window.innerWidth >= 768;
      setEnabled(canUse);
      document.documentElement.classList.toggle('has-heart-cursor', canUse);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluate, { passive: true });

    return () => {
      document.documentElement.classList.remove('has-heart-cursor');
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const target = { x: width / 2, y: height / 2 };
    const current = { x: width / 2, y: height / 2 };
    let bankAngle = 0;
    let lastSpawnX = target.x;
    let lastSpawnY = target.y;
    let lastTrailX = target.x;
    let lastTrailY = target.y;
    let isVisibleLocal = false;
    let hoverLocal = false;

    const trail: TrailPoint[] = [];
    const particles: SparkleParticle[] = [];
    const sparkColors = ['#92F0FF', '#FFD87A', '#FFA4DC', '#48E5FF', '#B39DFF', '#F5FAFF'];
    const glintSprites = new Map<string, HTMLCanvasElement>();
    for (const col of sparkColors) {
      glintSprites.set(col, createGlintSprite(col));
    }
    const heartSprites = new Map<string, HTMLCanvasElement>([
      ['#FF9CD6', createHeartSprite('#FF9CD6')],
      ['#6BEBFF', createHeartSprite('#6BEBFF')],
    ]);

    const spawnTrailDust = (x: number, y: number, vxBias: number, vyBias: number) => {
      if (particles.length >= 42) particles.shift();
      const roll = Math.random();
      const isDiamond = roll < 0.24;
      const isGlint = !isDiamond && roll < 0.62;
      particles.push({
        x: x + (Math.random() - 0.5) * 9,
        y: y + (Math.random() - 0.5) * 9,
        vx: vxBias * 0.08 + (Math.random() - 0.5) * 0.44,
        vy: vyBias * 0.08 - (0.2 + Math.random() * 0.48),
        size: isDiamond ? 4.4 + Math.random() * 2.8 : isGlint ? 2.8 + Math.random() * 2.4 : 1.15 + Math.random() * 1.65,
        life: 0,
        maxLife: isDiamond ? 0.68 + Math.random() * 0.26 : isGlint ? 0.52 + Math.random() * 0.28 : 0.42 + Math.random() * 0.3,
        kind: isDiamond || isGlint ? 'glint' : 'mote',
        rotation: isDiamond ? Math.random() * 0.5 : Math.random() * Math.PI,
        vRot: isDiamond ? (Math.random() - 0.5) * 1.4 : (Math.random() - 0.5) * 2.2,
        color: isDiamond
          ? (Math.random() < 0.5 ? '#FFD87A' : '#E8F7FF')
          : sparkColors[Math.floor(Math.random() * sparkColors.length)],
      });
    };

    const spawnClickFlourish = (x: number, y: number) => {
      // Restrained, luminous burst: 2 delicate faceted micro-hearts + 5 tiny starlight glints
      for (let i = 0; i < 2; i++) {
        if (particles.length >= 42) particles.shift();
        const angle = -Math.PI * 0.5 + (i === 0 ? -0.52 : 0.52) + (Math.random() - 0.5) * 0.25;
        const speed = 0.75 + Math.random() * 0.45;
        particles.push({
          x: x + (Math.random() - 0.5) * 5,
          y: y + (Math.random() - 0.5) * 5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.2,
          size: 4.4 + Math.random() * 1.8,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.22,
          kind: 'heart',
          rotation: (Math.random() - 0.5) * 0.4,
          vRot: (Math.random() - 0.5) * 0.9,
          color: i === 0 ? '#FF9CD6' : '#6BEBFF',
        });
      }
      for (let i = 0; i < 6; i++) {
        if (particles.length >= 44) particles.shift();
        const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.45;
        const speed = 0.65 + Math.random() * 0.95;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          size: i % 2 === 0 ? 3.1 + Math.random() * 2.1 : 2.5 + Math.random() * 2.0,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.26,
          kind: 'glint',
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 3.0,
          color: i === 0 || i === 3 ? '#FFD87A' : sparkColors[i % sparkColors.length],
        });
      }
    };

    const isInteractive = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(el.closest('a, button, [role="button"], [data-interactive="true"]'));
    };

    let rafId = 0;
    let lastTs = performance.now();
    let tabHidden = document.hidden;
    let canvasHasContent = false;

    const wakeLoop = () => {
      if (tabHidden || rafId !== 0) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!isVisibleLocal) {
        current.x = target.x;
        current.y = target.y;
        lastSpawnX = target.x;
        lastSpawnY = target.y;
        lastTrailX = target.x;
        lastTrailY = target.y;
        isVisibleLocal = true;
        setVisible(true);
      }
      const nextHover = isInteractive(e.target);
      if (nextHover !== hoverLocal) {
        hoverLocal = nextHover;
        setHovering(nextHover);
      }

      const dx = target.x - lastSpawnX;
      const dy = target.y - lastSpawnY;
      const distSq = dx * dx + dy * dy;
      if (distSq > 360) {
        lastSpawnX = target.x;
        lastSpawnY = target.y;
        spawnTrailDust(target.x, target.y, dx * 0.06, dy * 0.06);
      }
      wakeLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      setPressed(true);
      spawnClickFlourish(e.clientX, e.clientY);
      wakeLoop();
    };

    const onPointerUp = () => setPressed(false);
    const onPointerLeave = () => {
      isVisibleLocal = false;
      setVisible(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const loop = (ts: number) => {
      if (tabHidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      // Frame-rate-independent smooth exponential follow
      const followAlpha = 1 - Math.exp(-dt * 20);
      const prevX = current.x;
      current.x += (target.x - current.x) * followAlpha;
      current.y += (target.y - current.y) * followAlpha;

      // Subtle aerodynamic banking tilt along horizontal velocity
      const velX = (current.x - prevX) / Math.max(dt, 0.008);
      const targetBank = Math.max(-16, Math.min(16, velX * 0.018));
      bankAngle += (targetBank - bankAngle) * (1 - Math.exp(-dt * 12));

      const settled =
        Math.abs(target.x - current.x) < 0.05 &&
        Math.abs(target.y - current.y) < 0.05 &&
        Math.abs(bankAngle) < 0.05;
      if (settled) {
        current.x = target.x;
        current.y = target.y;
        bankAngle = 0;
      }

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }
      if (tiltRef.current) {
        tiltRef.current.style.transform = `rotate(${bankAngle.toFixed(2)}deg)`;
      }

      // Record luminous trail vertex when moving
      if (isVisibleLocal) {
        const dxT = current.x - lastTrailX;
        const dyT = current.y - lastTrailY;
        if (dxT * dxT + dyT * dyT > 12.25) {
          lastTrailX = current.x;
          lastTrailY = current.y;
          trail.push({ x: current.x, y: current.y, age: 0 });
          if (trail.length > 18) trail.shift();
        }
      }

      // Age & prune ribbon points
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += dt;
        if (trail[i].age > 0.28) {
          trail.splice(i, 1);
        }
      }

      if (canvasHasContent || trail.length > 0 || particles.length > 0) {
        ctx.clearRect(0, 0, width, height);
        canvasHasContent = trail.length > 2 || particles.length > 0;
      }

      // Draw gradually fading tapered luminous ribbon trail
      if (trail.length > 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const lifeFrac = Math.max(0, 1 - p1.age / 0.28);
          const posFrac = i / (trail.length - 1);
          const weight = lifeFrac * posFrac;
          if (weight <= 0.02) continue;

          ctx.strokeStyle =
            i % 3 === 0
              ? `rgba(72, 229, 255, ${(weight * 0.27).toFixed(3)})`
              : i % 3 === 1
                ? `rgba(255, 158, 214, ${(weight * 0.25).toFixed(3)})`
                : `rgba(255, 216, 122, ${(weight * 0.2).toFixed(3)})`;
          ctx.lineWidth = 0.7 + weight * 2.5;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Update & draw sparkle dust particles using pre-baked 2x sprite canvases
      const stepScale = dt * 60;
      const drag = Math.pow(0.96, stepScale);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          const lastIdx = particles.length - 1;
          if (i !== lastIdx) particles[i] = particles[lastIdx];
          particles.pop();
          continue;
        }
        p.vx *= drag;
        p.vy = p.vy * drag - 0.008 * stepScale;
        p.x += p.vx * stepScale;
        p.y += p.vy * stepScale;
        p.rotation += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const fadeIn = Math.min(1, progress * 6);
        const fadeOut = Math.pow(1 - progress, 1.5);
        const alpha = fadeIn * fadeOut;

        if (p.kind === 'heart') {
          const sprite = heartSprites.get(p.color) ?? heartSprites.get('#FF9CD6')!;
          const drawScale = p.size * (0.72 + 0.32 * (1 - progress)) * 2.3;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = alpha * 0.78;
          ctx.drawImage(sprite, -drawScale * 0.5, -drawScale * 0.58, drawScale, drawScale);
          ctx.restore();
        } else if (p.kind === 'glint') {
          const sprite = glintSprites.get(p.color);
          const halfSize = p.size * (0.55 + 0.55 * fadeOut);
          if (sprite) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = alpha * 0.85;
            ctx.drawImage(sprite, -halfSize, -halfSize, halfSize * 2, halfSize * 2);
            ctx.restore();
          }
        } else {
          ctx.globalAlpha = alpha * 0.65;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.4, p.size * fadeOut), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (settled && trail.length === 0 && particles.length === 0) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    const onVisibilityChange = () => {
      tabHidden = document.hidden;
      if (!tabHidden && isVisibleLocal) {
        wakeLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[9998] pointer-events-none"
      />
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform transition-opacity duration-200"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <div ref={tiltRef} className="will-change-transform">
          <div
            className={`relative flex items-center justify-center transition-transform duration-200 ease-out ${
              pressed ? 'scale-[0.82]' : hovering ? 'scale-[1.22]' : 'scale-100'
            }`}
          >
            {/* Soft iridescent outer focus ring on interactive hover */}
            <span
              className="absolute rounded-full border transition-all duration-250 ease-out"
              style={{
                width: hovering ? '34px' : '22px',
                height: hovering ? '34px' : '22px',
                borderColor: hovering
                  ? 'rgba(132, 236, 255, 0.58)'
                  : 'rgba(255, 164, 220, 0.0)',
                boxShadow: hovering
                  ? '0 0 14px rgba(72, 229, 255, 0.34), inset 0 0 8px rgba(255, 156, 214, 0.25)'
                  : 'none',
                opacity: hovering ? 1 : 0,
              }}
            />

            {/* Subtle magic wand golden-cyan star halo */}
            <span
              className="absolute w-11 h-11 rounded-full transition-opacity duration-200"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,222,132,0.28) 0%, rgba(255,156,214,0.24) 36%, rgba(72,229,255,0.22) 56%, transparent 74%)',
                opacity: hovering ? 0.98 : 0.72,
              }}
            />
            {/* Tiny wand-tip orbiting diamond star */}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="absolute -top-2.5 -right-2 w-3 h-3 opacity-90 animate-star-twinkle-slow"
            >
              <path
                d="M8 0.5 L9.7 6.3 L15.5 8 L9.7 9.7 L8 15.5 L6.3 9.7 L0.5 8 L6.3 6.3 Z"
                fill="#FFE6A3"
              />
            </svg>

            {/* Sculpted 3D crystal-heart emblem with faceted bevel & specular reflection */}
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              className="relative"
            >
              <defs>
                <radialGradient id="dream-heart-3d" cx="32%" cy="28%" r="76%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="28%" stopColor="#FFB8E3" />
                  <stop offset="68%" stopColor="#65DFFF" />
                  <stop offset="100%" stopColor="#6B78FF" />
                </radialGradient>
                <linearGradient id="dream-heart-rim" x1="15%" y1="8%" x2="88%" y2="92%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.96)" />
                  <stop offset="50%" stopColor="rgba(255,204,234,0.8)" />
                  <stop offset="100%" stopColor="rgba(110,236,255,0.9)" />
                </linearGradient>
                <linearGradient id="dream-heart-depth" x1="50%" y1="35%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                  <stop offset="100%" stopColor="rgba(24,42,126,0.34)" />
                </linearGradient>
              </defs>

              {/* Base sculpted crystal body */}
              <path
                d="M12 20.8C12 20.8 4.1 15.2 2.7 9.8C1.7 6.1 4.5 3.1 8.1 3.4C10 3.6 11.4 4.7 12 6.2C12.6 4.7 14 3.6 15.9 3.4C19.5 3.1 22.3 6.1 21.3 9.8C19.9 15.2 12 20.8 12 20.8Z"
                fill="url(#dream-heart-3d)"
                stroke="url(#dream-heart-rim)"
                strokeWidth="1.05"
                strokeLinejoin="round"
              />

              {/* Lower ambient depth shading for convex volume */}
              <path
                d="M12 20.2C12 20.2 4.8 15 3.4 10.1C6.2 13.8 10.6 16.5 12 17.4C13.8 16.1 17.8 13.4 20.6 10.1C19.2 15 12 20.2 12 20.2Z"
                fill="url(#dream-heart-depth)"
              />

              {/* Subtle glossy specular highlight on upper-left lobe */}
              <path
                d="M5.4 8.3C5.3 6.4 6.8 5.1 8.5 5.2C9.3 5.2 9.9 5.6 10.2 6.2C8.6 6.1 6.8 7.1 5.9 9.1C5.6 8.9 5.4 8.6 5.4 8.3Z"
                fill="rgba(255,255,255,0.82)"
              />
              {/* Tiny secondary caustic glint on right lobe */}
              <ellipse
                cx="16.4"
                cy="6.5"
                rx="1.2"
                ry="0.6"
                transform="rotate(24 16.4 6.5)"
                fill="rgba(225,250,255,0.58)"
              />
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
