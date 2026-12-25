import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { THEME_PALETTES, type AtmosphereTheme, type FinaleType } from '../types/letter';
import { loadImagePortraitData, type PortraitSampleData } from '../utils/portraitSampler';

export interface FinaleCanvasHandle {
  exportPng: (filename: string) => void;
  toggleForm: () => void;
}

interface FinaleCanvasProps {
  finale: FinaleType;
  theme: AtmosphereTheme;
  recipientName: string;
  photoUrl?: string;
  caption?: string;
  fullViewport?: boolean;
  onFormedChange?: (formed: boolean) => void;
}

const LOVE_WORDS = [
  'I love you',
  'أحبك',
  "Je t'aime",
  'Te amo',
  'Ti amo',
  '사랑해',
  '愛してる',
  'Seni seviyorum',
  'Ich liebe dich',
  'Eu te amo',
  'Я люблю тебя',
  'Σ’ αγαπώ',
  'Ik hou van jou',
  'Jag älskar dig',
  'Kocham Cię',
  'Anh yêu em',
];

function createGlowSprite(
  innerColor: string,
  midColor: string,
  fadeColor: string,
  size: number = 64
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.22, midColor);
  g.addColorStop(0.55, fadeColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function createCrossStarSprite(): HTMLCanvasElement {
  const s = 96;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = s / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half * 0.42);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(220,225,255,0.58)');
  g.addColorStop(0.5, 'rgba(180,195,255,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.save();
  ctx.translate(half, half);
  const drawSpike = (angle: number) => {
    ctx.save();
    ctx.rotate(angle);
    const sg = ctx.createLinearGradient(-half, 0, half, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,252,242,0.88)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-half * 0.92, -0.85, half * 1.84, 1.7);
    ctx.restore();
  };
  drawSpike(0);
  drawSpike(Math.PI / 2);
  ctx.restore();
  return c;
}

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number): number {
  let v = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 4; i += 1) {
    v += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

/**
 * Generates a continuous, silky, photo-realistic 320x320 Hubble-style logarithmic
 * spiral galaxy texture via per-pixel fBM cosmic gas & dust lane synthesis.
 * Zero discrete stamped circles or donut rings!
 */
function createSpiralNebulaTexture(): HTMLCanvasElement {
  const s = 320;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const img = ctx.createImageData(s, s);
  const d = img.data;

  for (let py = 0; py < s; py += 1) {
    const ny = (py / (s - 1)) * 2 - 1;
    for (let px = 0; px < s; px += 1) {
      const nx = (px / (s - 1)) * 2 - 1;
      const r = Math.hypot(nx, ny);
      const idx = (py * s + px) * 4;
      if (r >= 1.0) continue;

      const theta = Math.atan2(ny, nx);

      // Multi-octave organic cosmic turbulence warped along spiral coordinates
      const warp = fbm2D(nx * 3.4 + 4.1, ny * 3.4 + 1.7) * 0.65;
      const fine = fbm2D(nx * 7.8 - 2.3, ny * 7.8 + 5.2);

      // Logarithmic 2-arm grand design + delicate secondary spiral harmonics
      const logR = Math.log(Math.max(0.055, r));
      const spiralPhase = theta - logR * 2.55 + warp * 1.15;
      const mainArm = Math.pow(0.5 + 0.5 * Math.cos(spiralPhase * 2), 2.8);
      const secondaryArm = Math.pow(0.5 + 0.5 * Math.cos(spiralPhase * 2 + Math.PI * 0.55), 3.6) * 0.45;
      const wisps = Math.pow(0.5 + 0.5 * Math.cos(spiralPhase * 4 + fine * 2.2), 2.2) * 0.25;

      // Dark cosmic dust lane running slightly ahead of each luminous arm
      const dustPhase = spiralPhase + 0.42 + (fine - 0.5) * 0.35;
      const dustLane = Math.pow(0.5 + 0.5 * Math.cos(dustPhase * 2), 4.0) * Math.min(1, r * 2.6) * (1 - r);

      // Radial disk & tight realistic galactic nucleus (no blown-out flat white oval!)
      const outerFade = Math.pow(Math.max(0, 1 - r), 1.3);
      const disk = Math.exp(-r * 2.2) * outerFade;
      const bulge = Math.exp(-r * r * 28.0) * 0.68;
      const corePin = Math.exp(-r * r * 145.0) * 0.85;

      // Vivid spiral arms with carved dark cosmic dust lanes
      const armSignal = (mainArm + secondaryArm + wisps) * (0.48 + fine * 0.85);
      const density = Math.max(
        0,
        (disk * 0.34 + armSignal * outerFade * 1.15 + bulge * 0.72) * (1 - dustLane * 0.72)
      );

      // Rich Hubble color ramp: warm honey-gold core -> dusty rose/violet -> sapphire outer arms
      const coreW = Math.min(1, bulge * 1.05 + corePin * 0.9);
      const midW = Math.max(0, Math.min(1, Math.exp(-Math.pow((r - 0.34) / 0.24, 2)) * (0.55 + fine * 0.75)));
      const pinkKnot = Math.max(0, (fine - 0.54) * 2.4) * mainArm * outerFade;
      const outerW = Math.min(1, Math.max(0, (r - 0.14) / 0.58));

      let red = 235 * coreW * 0.82 + 158 * midW * 0.66 + 246 * pinkKnot * 0.68 + 66 * outerW * armSignal * 0.65;
      let grn = 178 * coreW * 0.76 + 106 * midW * 0.52 + 114 * pinkKnot * 0.44 + 138 * outerW * armSignal * 0.78;
      let blu = 110 * coreW * 0.66 + 235 * midW * 0.88 + 208 * pinkKnot * 0.64 + 255 * outerW * armSignal * 1.05;

      const scale = Math.min(0.95, density * 0.92);
      red = Math.min(255, red * scale + corePin * 255);
      grn = Math.min(255, grn * scale + corePin * 234);
      blu = Math.min(255, blu * scale + corePin * 194);

      const alpha = Math.min(255, Math.round(Math.min(0.94, density * 0.88 + corePin * 0.78) * 255));
      d[idx] = Math.round(red);
      d[idx + 1] = Math.round(grn);
      d[idx + 2] = Math.round(blu);
      d[idx + 3] = alpha;
    }
  }

  ctx.putImageData(img, 0, 0);
  return c;
}

function sampleHeartPoint(t: number): { x: number; y: number } {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { x: x / 17, y: y / 17 };
}

function gaussianNoise(seed: number): number {
  const u1 = Math.max(0.0001, Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1);
  const u2 = Math.abs(Math.sin(seed * 78.233) * 43758.5453) % 1;
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

export const FinaleCanvas = forwardRef<FinaleCanvasHandle, FinaleCanvasProps>(
  function FinaleCanvas(
    {
      finale,
      theme,
      recipientName,
      photoUrl,
      caption,
      fullViewport = false,
      onFormedChange,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [formed, setFormed] = useState(false);
    const [portraitData, setPortraitData] = useState<PortraitSampleData>({
      points: [],
      textCanvas: null,
    });

    const formedRef = useRef(false);
    // 3D camera orbital angles: steeper pitch reveals the dramatic grand-design spiral arms!
    const yawRef = useRef(0.28);
    const pitchRef = useRef(0.68);
    const yawVelRef = useRef(0.0018);
    const pitchVelRef = useRef(0);
    const zoomRef = useRef(0.32);
    const targetZoomRef = useRef(1.0);
    const dragRef = useRef<{
      active: boolean;
      lastX: number;
      lastY: number;
      totalMove: number;
      vx: number;
    }>({ active: false, lastX: 0, lastY: 0, totalMove: 0, vx: 0 });

    const palette = THEME_PALETTES[theme];

    useEffect(() => {
      let active = true;
      if (finale === 'galaxy' && photoUrl) {
        void loadImagePortraitData(photoUrl, 2800).then((data) => {
          if (active) setPortraitData(data);
        });
      } else {
        setPortraitData({ points: [], textCanvas: null });
      }
      return () => {
        active = false;
      };
    }, [finale, photoUrl]);

    useEffect(() => {
      formedRef.current = formed;
      onFormedChange?.(formed);
    }, [formed, onFormedChange]);

    useImperativeHandle(ref, () => ({
      exportPng(filename: string) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        link.click();
      },
      toggleForm() {
        setFormed((prev) => !prev);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = canvas.clientWidth;
      let height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      // Sharp pinpoint radial glow sprites + Hubble diffraction spikes
      const spriteWhite = createGlowSprite('rgba(255,255,255,1)', 'rgba(225,232,255,0.52)', 'rgba(180,196,255,0.1)', 48);
      const spriteGold = createGlowSprite('rgba(255,248,224,1)', 'rgba(255,196,112,0.54)', 'rgba(255,168,96,0.1)', 48);
      const spritePink = createGlowSprite('rgba(255,220,242,1)', 'rgba(222,118,214,0.48)', 'rgba(186,92,212,0.09)', 48);
      const spriteBlue = createGlowSprite('rgba(232,244,255,1)', 'rgba(116,174,255,0.52)', 'rgba(72,130,240,0.09)', 48);
      const spriteViolet = createGlowSprite('rgba(238,228,255,1)', 'rgba(154,128,255,0.46)', 'rgba(104,92,230,0.08)', 48);
      const spriteCross = createCrossStarSprite();
      const nebulaTex = createSpiralNebulaTexture();
      const sprites = [spriteWhite, spriteGold, spritePink, spriteBlue, spriteViolet];

      // Deep-space background starfield with crisp twinkling stars & hero Hubble stars
      const bgStars = Array.from({ length: 280 }, (_, i) => ({
        x: (((i * 73.13 + Math.sin(i * 4.1) * 19) % 100) + 100) % 100 / 100,
        y: (((i * 41.77 + Math.cos(i * 3.7) * 17) % 100) + 100) % 100 / 100,
        size: i % 24 === 0 ? 18 + (i % 4) * 6 : 1.6 + (i % 4) * 0.9,
        hero: i % 24 === 0,
        phase: i * 0.71,
        tint: i % 4 === 0 ? spriteGold : i % 3 === 0 ? spriteBlue : spriteWhite,
      }));

      // Distant ambient diagonal Milky Way glow band
      const ambientBands = Array.from({ length: 14 }, (_, i) => {
        const t = i / 13;
        return {
          x: 0.05 + t * 0.92 + Math.sin(i * 2.5) * 0.08,
          y: 0.9 - t * 0.8 + Math.cos(i * 2.1) * 0.08,
          rad: 170 + (i % 3) * 85,
          sprite: i % 3 === 0 ? spriteViolet : i % 2 === 0 ? spriteBlue : spriteGold,
        };
      });

      const hasPortrait = finale === 'galaxy' && portraitData.points.length > 100;

      // TRUE GRAND-DESIGN 3D SPIRAL GALAXY (2,800+ sharp pinpoint stars!)
      const ARM_OFFSETS = [0, Math.PI, Math.PI * 0.52, Math.PI * 1.52];
      const starCount = hasPortrait ? portraitData.points.length : 2800;
      const galaxyStars = Array.from({ length: starCount }, (_, i) => {
        const isMainArm = i % 10 < 7;
        const armIdx = isMainArm ? i % 2 : 2 + (i % 2);
        const rNorm = Math.pow((i * 0.6180339887) % 1, 0.78);
        const radius = 0.04 + rNorm * 1.48;
        const logTwist = Math.log(Math.max(0.055, radius / 1.5)) * 2.55;
        // Tighter scatter so pinpoint stars ride right inside the sweeping spiral nebula arms!
        const scatter = gaussianNoise(i + 1) * (0.14 + rNorm * 0.2);
        const angle = ARM_OFFSETS[armIdx] + logTwist + scatter;
        const heightSpread = gaussianNoise(i + 991) * (0.1 * Math.exp(-radius * 1.45) + 0.015);

        const gx = Math.cos(angle) * radius;
        const gy = heightSpread;
        const gz = Math.sin(angle) * radius;

        let tx = 0;
        let ty = 0;
        let tBright = 0.85;
        if (hasPortrait) {
          const pt = portraitData.points[i];
          tx = pt.x;
          ty = pt.y;
          tBright = pt.brightness;
        } else {
          const hp = sampleHeartPoint((i / starCount) * Math.PI * 2);
          const shell = 0.18 + Math.pow((i * 1.3247) % 1, 0.55) * 0.86;
          tx = hp.x * shell;
          ty = hp.y * shell;
          tBright = 0.55 + shell * 0.45;
        }

        const spriteIdx =
          radius < 0.28
            ? 1 // warm golden core
            : i % 13 === 0 && rNorm < 0.75
            ? 2 // rose-magenta H-II star-forming knots
            : rNorm < 0.55
            ? i % 2 === 0
              ? 0
              : 4
            : i % 3 === 0
            ? 3
            : 0;

        // Sharp pinpoint stars (small crisp cores instead of giant blurry balls!)
        const starSize =
          radius < 0.22
            ? 3.0 + (i % 4) * 1.0
            : i % 28 === 0
            ? 7.5 + (i % 3) * 1.8
            : 2.2 + (i % 4) * 0.9;

        return {
          gx,
          gy,
          gz,
          tx,
          ty,
          tBright,
          size: starSize,
          isBrightKnot: i % 28 === 0,
          sprite: sprites[spriteIdx],
          phase: i * 0.37,
        };
      });

      // 32 CLEANLY SPACED orbiting 3D "I love you" phrases (zero overlapping clutter!)
      const galaxyWords: Array<{
        text: string;
        gx: number;
        gy: number;
        gz: number;
        gold: boolean;
      }> = [];
      const rings = [
        { count: 6, radius: 0.68, yAmp: 0.04, phase: 0.2 },
        { count: 10, radius: 1.04, yAmp: 0.06, phase: 0.55 },
        { count: 12, radius: 1.36, yAmp: 0.07, phase: 0.12 },
      ];
      let wIdx = 0;
      for (const ring of rings) {
        for (let k = 0; k < ring.count; k += 1) {
          const angle = (k / ring.count) * Math.PI * 2 + ring.phase;
          const r = ring.radius + Math.sin(k * 2.7 + wIdx) * 0.07;
          galaxyWords.push({
            text: LOVE_WORDS[wIdx % LOVE_WORDS.length],
            gx: Math.cos(angle) * r,
            gy: Math.sin(k * 1.9 + wIdx) * ring.yAmp,
            gz: Math.sin(angle) * r,
            gold: wIdx % 3 === 0,
          });
          wIdx += 1;
        }
      }

      // Secondary finale particle arrays (Hearts, Constellation, Candles)
      const heartParticles = Array.from({ length: 240 }, (_, i) => {
        const hp = sampleHeartPoint((i / 240) * Math.PI * 2);
        const layer = 0.15 + ((i * 37) % 100) / 115;
        return {
          hx: hp.x * layer,
          hy: hp.y * layer,
          sx: Math.cos(i * 2.13) * 1.1,
          sy: Math.sin(i * 3.71) * 0.95,
          size: 3 + (i % 5) * 1.6,
          hueShift: i % 3,
          phase: i * 0.43,
        };
      });

      const constellationNodes = [
        { x: 0.2, y: 0.38 },
        { x: 0.34, y: 0.24 },
        { x: 0.48, y: 0.34 },
        { x: 0.62, y: 0.21 },
        { x: 0.78, y: 0.34 },
        { x: 0.68, y: 0.52 },
        { x: 0.5, y: 0.6 },
        { x: 0.32, y: 0.5 },
      ];

      const sparks = Array.from({ length: 110 }, (_, i) => ({
        angle: (i / 110) * Math.PI * 2 + Math.sin(i) * 0.2,
        speed: 0.6 + ((i * 17) % 100) / 70,
        originIdx: i % 5,
        size: 1.5 + (i % 3),
      }));

      let rafId = 0;
      const startTime = performance.now();
      let morph = formedRef.current ? 1 : 0;

      const drawHeart = (x: number, y: number, s: number) => {
        ctx.beginPath();
        ctx.moveTo(x, y + s * 0.35);
        ctx.bezierCurveTo(x + s, y - s * 0.3, x + s * 0.6, y - s * 1.05, x, y - s * 0.35);
        ctx.bezierCurveTo(x - s * 0.6, y - s * 1.05, x - s, y - s * 0.3, x, y + s * 0.35);
        ctx.closePath();
        ctx.fill();
      };

      const render = (now: number) => {
        const t = reducedMotion ? 0 : (now - startTime) * 0.001;
        const targetMorph = formedRef.current ? 1 : 0;
        morph += (targetMorph - morph) * (reducedMotion ? 1 : 0.055);
        const easeMorph = morph * morph * (3 - 2 * morph);

        // Smooth cinematic zoom-in from deep space when opening galaxy
        zoomRef.current += (targetZoomRef.current - zoomRef.current) * (reducedMotion ? 1 : 0.036);

        if (!dragRef.current.active && !reducedMotion) {
          yawRef.current += yawVelRef.current * (1 - easeMorph * 0.85);
          pitchRef.current += pitchVelRef.current;
          yawVelRef.current += (0.002 - yawVelRef.current) * 0.02;
          pitchVelRef.current *= 0.92;
        }

        // Deep obsidian cosmos backdrop
        ctx.globalCompositeOperation = 'source-over';
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.44,
          10,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.85
        );
        bg.addColorStop(0, '#0f122d');
        bg.addColorStop(0.42, '#070918');
        bg.addColorStop(1, '#020309');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Subtle distant Milky Way diagonal glow (dims gently behind portrait)
        ctx.globalCompositeOperation = 'lighter';
        for (const n of ambientBands) {
          ctx.globalAlpha = 0.042 * (1 - easeMorph * 0.65);
          ctx.drawImage(n.sprite, n.x * width - n.rad, n.y * height - n.rad, n.rad * 2, n.rad * 2);
        }

        // Twinkling deep background stars & Hubble 4-point cross flares
        for (const s of bgStars) {
          const tw = 0.48 + 0.52 * Math.sin(t * 1.85 + s.phase);
          ctx.globalAlpha = (s.hero ? tw * 0.86 : tw * 0.62) * (1 - easeMorph * 0.28);
          const img = s.hero ? spriteCross : s.tint;
          ctx.drawImage(img, s.x * width - s.size / 2, s.y * height - s.size / 2, s.size, s.size);
        }

        // Shift center higher on fullViewport so portrait + signature clear Share button comfortably!
        const cx = width * 0.5;
        const cy = height * (fullViewport ? 0.41 : 0.44);
        const baseScale = Math.min(width, height) * (fullViewport ? 0.4 : 0.36);

        if (finale === 'galaxy') {
          const cosY = Math.cos(yawRef.current);
          const sinY = Math.sin(yawRef.current);
          const cosP = Math.cos(pitchRef.current);
          const sinP = Math.sin(pitchRef.current);
          const roll = -0.16; // elegant Hubble diagonal galaxy tilt
          const cosR = Math.cos(roll);
          const sinR = Math.sin(roll);
          const fov = 2.85;
          const zoom = zoomRef.current;

          // 1. GRAND-DESIGN SPIRAL NEBULA DISK projected in 3D plane (fades away cleanly on morph!)
          if (easeMorph < 0.96) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(roll);
            ctx.scale(1, Math.max(0.24, Math.abs(Math.sin(pitchRef.current))));
            ctx.rotate(yawRef.current);
            const diskRadius = baseScale * 1.72 * zoom;
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = (1 - easeMorph) * 0.96;
            ctx.drawImage(nebulaTex, -diskRadius, -diskRadius, diskRadius * 2, diskRadius * 2);
            ctx.restore();
          }

          // Subtle soft dark contrast halo directly behind portrait when formed
          if (hasPortrait && easeMorph > 0.15) {
            ctx.globalCompositeOperation = 'source-over';
            const portraitSide = Math.min(width * 0.54, height * (fullViewport ? 0.52 : 0.62));
            const scrim = ctx.createRadialGradient(cx, cy, portraitSide * 0.15, cx, cy, portraitSide * 0.65);
            scrim.addColorStop(0, `rgba(2, 3, 12, ${(easeMorph * 0.72).toFixed(3)})`);
            scrim.addColorStop(0.7, `rgba(2, 3, 12, ${(easeMorph * 0.38).toFixed(3)})`);
            scrim.addColorStop(1, 'rgba(2, 3, 12, 0)');
            ctx.fillStyle = scrim;
            ctx.fillRect(0, 0, width, height);
          }

          // 2. Crisp micro-text photographic face emerging inside deep space!
          const portraitSide = Math.min(width * 0.54, height * (fullViewport ? 0.52 : 0.62));
          if (hasPortrait && portraitData.textCanvas && easeMorph > 0.18) {
            ctx.globalCompositeOperation = 'source-over';
            const faceAlpha = Math.min(1, (easeMorph - 0.18) / 0.56);
            ctx.globalAlpha = faceAlpha;
            ctx.drawImage(
              portraitData.textCanvas,
              cx - portraitSide / 2,
              cy - portraitSide / 2,
              portraitSide,
              portraitSide
            );
          }

          // 3. 2,800+ sharp pinpoint 3D spiral stars -> living stardust around portrait!
          ctx.globalCompositeOperation = 'lighter';
          const pHalf = portraitSide * 0.5;
          for (let i = 0; i < galaxyStars.length; i += 1) {
            const st = galaxyStars[i];

            // Rotate 3D galaxy coordinates around Y (yaw) and X (pitch)
            const x1 = st.gx * cosY - st.gz * sinY;
            const z1 = st.gx * sinY + st.gz * cosY;
            const y2 = st.gy * cosP - z1 * sinP;
            const z2 = st.gy * sinP + z1 * cosP;

            // Apply subtle Hubble diagonal roll
            const rx = x1 * cosR - y2 * sinR;
            const ry = x1 * sinR + y2 * cosR;

            const depth = fov / Math.max(0.55, fov + z2);
            const sx = cx + rx * baseScale * 1.15 * depth * zoom;
            const sy = cy + ry * baseScale * 1.15 * depth * zoom;

            // Portrait target coordinate matching textCanvas EXACTLY
            const tx = cx + st.tx * pHalf;
            const ty = cy + st.ty * pHalf;

            // Graceful cosmic vortex arc while morphing
            const swirl = Math.sin(easeMorph * Math.PI) * 32;
            const swirlAngle = st.phase + easeMorph * 1.65;
            const x = sx + (tx - sx) * easeMorph + Math.cos(swirlAngle) * swirl * (1 - easeMorph * 0.45);
            const y = sy + (ty - sy) * easeMorph + Math.sin(swirlAngle) * swirl * (1 - easeMorph * 0.45);

            // Shrink stars dramatically during portrait reveal so they sparkle WITHOUT obscuring eyes/smile!
            const drawSize =
              st.size * depth * zoom * (1 - easeMorph) +
              (hasPortrait ? 1.5 + st.tBright * 2.1 : 3.8) * easeMorph;

            const tw = 0.78 + 0.22 * Math.sin(t * 2.4 + st.phase);
            const spinAlpha = Math.min(0.95, 0.4 + depth * 0.45);
            const faceStarAlpha = hasPortrait ? 0.14 + st.tBright * 0.28 : 0.72;
            ctx.globalAlpha = Math.min(
              1,
              (spinAlpha * (1 - easeMorph) + faceStarAlpha * easeMorph) * tw
            );
            const spriteToDraw = st.isBrightKnot && easeMorph < 0.35 ? spriteCross : st.sprite;
            ctx.drawImage(spriteToDraw, x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
          }

          // 4. Clean, non-overlapping orbiting 3D "I love you" phrases (fade out quickly when morphing!)
          if (easeMorph < 0.45) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const phraseFade = 1 - easeMorph / 0.45;
            for (let i = 0; i < galaxyWords.length; i += 1) {
              const w = galaxyWords[i];
              const x1 = w.gx * cosY - w.gz * sinY;
              const z1 = w.gx * sinY + w.gz * cosY;
              const y2 = w.gy * cosP - z1 * sinP;
              const z2 = w.gy * sinP + z1 * cosP;
              const rx = x1 * cosR - y2 * sinR;
              const ry = x1 * sinR + y2 * cosR;
              const depth = fov / Math.max(0.55, fov + z2);
              if (depth < 0.72) continue;

              const sx = cx + rx * baseScale * 1.15 * depth * zoom;
              const sy = cy + ry * baseScale * 1.15 * depth * zoom;
              const fs = Math.max(9, Math.round(12.5 * depth * zoom));
              ctx.font = `500 ${fs}px "DM Sans", "IBM Plex Sans Arabic", sans-serif`;
              ctx.globalAlpha = Math.min(0.88, (depth - 0.35) * 1.05) * phraseFade;
              ctx.fillStyle = w.gold ? '#ffe4a3' : '#f0ecff';
              ctx.fillText(w.text, sx, sy);
            }
          }

          // 5. Recipient signature glowing cleanly between portrait bottom and Share button!
          if (easeMorph > 0.38) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = Math.min(1, (easeMorph - 0.38) / 0.5);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `600 ${fullViewport ? 54 : 42}px "Caveat", "Aref Ruqaa", cursive`;
            ctx.shadowColor = 'rgba(244, 201, 107, 0.5)';
            ctx.shadowBlur = 18;
            ctx.fillStyle = '#faf6ee';
            const nameY = Math.min(height - 190, cy + portraitSide * 0.5 + 34);
            ctx.fillText(recipientName, cx, nameY);
            ctx.shadowBlur = 0;
          }

          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        } else if (finale === 'hearts') {
          ctx.globalCompositeOperation = 'source-over';
          const beat = 1 + 0.05 * Math.sin(t * 3.1);
          for (const p of heartParticles) {
            const dx = cx + p.sx * baseScale * 1.3 + Math.sin(t + p.phase) * 14;
            const dy = cy + p.sy * baseScale * 1.1 + Math.cos(t * 0.9 + p.phase) * 14;
            const tx = cx + p.hx * baseScale * 1.05 * beat;
            const ty = cy + p.hy * baseScale * 1.05 * beat - 12;
            ctx.fillStyle =
              p.hueShift === 0
                ? 'rgba(244, 114, 134, 0.9)'
                : p.hueShift === 1
                ? 'rgba(244, 201, 107, 0.86)'
                : 'rgba(255, 224, 232, 0.84)';
            drawHeart(dx + (tx - dx) * morph, dy + (ty - dy) * morph, p.size * (0.9 + morph * 0.35));
          }
          ctx.textAlign = 'center';
          ctx.font = 'bold 48px "Caveat", "Aref Ruqaa", cursive';
          ctx.fillStyle = `rgba(250, 246, 238, ${0.45 + morph * 0.55})`;
          ctx.fillText(recipientName, cx, cy + baseScale * 1.14);
        } else if (finale === 'constellation') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = 'rgba(244, 201, 107, 0.72)';
          ctx.lineWidth = 1.6;
          const prog = Math.max(0.25, morph) * constellationNodes.length;
          ctx.beginPath();
          for (let i = 0; i < constellationNodes.length; i += 1) {
            if (i >= prog) break;
            const a = constellationNodes[i];
            const b = constellationNodes[(i + 1) % constellationNodes.length];
            const seg = Math.min(1, prog - i);
            ctx.moveTo(a.x * width, a.y * height);
            ctx.lineTo(a.x * width + (b.x - a.x) * width * seg, a.y * height + (b.y - a.y) * height * seg);
          }
          ctx.stroke();
          for (let i = 0; i < constellationNodes.length; i += 1) {
            const n = constellationNodes[i];
            const x = n.x * width;
            const y = n.y * height;
            ctx.globalAlpha = 0.9;
            ctx.drawImage(spriteCross, x - 18, y - 18, 36, 36);
          }
          ctx.globalAlpha = 1;
          ctx.textAlign = 'center';
          ctx.font = 'bold 48px "Caveat", "Aref Ruqaa", cursive';
          ctx.fillStyle = '#faf6ee';
          ctx.fillText(recipientName, cx, height * 0.72);
        } else {
          ctx.globalCompositeOperation = 'source-over';
          const baseLineY = height * 0.66;
          const spacing = Math.min(width * 0.14, 72);
          const startX = cx - 2 * spacing;
          ctx.fillStyle = 'rgba(250, 246, 238, 0.18)';
          ctx.fillRect(cx - spacing * 2.8, baseLineY, spacing * 5.6, 4);

          for (let i = 0; i < 5; i += 1) {
            const x = startX + i * spacing;
            const h = 84 + (i === 2 ? 24 : i % 2 === 0 ? 6 : 14);
            const y = baseLineY - h;
            ctx.fillStyle = '#f8f1df';
            ctx.fillRect(x - 10, y, 20, h);
            ctx.strokeStyle = '#3b2e28';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y - 10);
            ctx.stroke();
            if (morph < 0.5) {
              const fl = Math.sin(t * 9 + i * 1.7) * 2.4;
              ctx.drawImage(spriteGold, x - 36, y - 54, 72, 72);
              ctx.fillStyle = '#ffd166';
              ctx.beginPath();
              ctx.ellipse(x + fl * 0.4, y - 22, 6, 14, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = `rgba(240, 236, 255, ${Math.max(0, 0.45 - (morph - 0.5) * 0.3)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(x, y - 10);
              ctx.quadraticCurveTo(x + Math.sin(t * 2 + i) * 14, y - 48, x - Math.cos(t * 1.6 + i) * 12, y - 88);
              ctx.stroke();
            }
          }
          if (morph > 0.15) {
            for (const sp of sparks) {
              const ox = startX + sp.originIdx * spacing;
              const dist = morph * 150 * sp.speed;
              ctx.fillStyle = `rgba(244, 201, 107, ${(1 - morph * 0.55).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(ox + Math.cos(sp.angle) * dist, baseLineY - 108 + Math.sin(sp.angle) * dist - morph * 38, sp.size, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.textAlign = 'center';
            ctx.font = 'bold 48px "Caveat", "Aref Ruqaa", cursive';
            ctx.fillStyle = '#faf6ee';
            ctx.fillText(`Happy birthday, ${recipientName}`, cx, height * 0.25);
          }
        }

        if (caption && !fullViewport) {
          ctx.textAlign = 'center';
          ctx.font = '12px "DM Sans", "IBM Plex Sans Arabic", sans-serif';
          ctx.fillStyle = 'rgba(250, 246, 238, 0.65)';
          ctx.fillText(caption, cx, height - 22);
        }

        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(render);
        }
      };

      rafId = window.requestAnimationFrame(render);
      return () => {
        window.removeEventListener('resize', resize);
        window.cancelAnimationFrame(rafId);
      };
    }, [finale, palette, recipientName, caption, portraitData, fullViewport]);

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, totalMove: 0, vx: 0 };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.totalMove += Math.abs(dx) + Math.abs(dy);
      dragRef.current.vx = dx;

      // Swipe sideways while formed -> bursts face back into spinning 3D galaxy!
      if (formedRef.current && Math.abs(dx) > 12 && dragRef.current.totalMove > 36) {
        setFormed(false);
        yawVelRef.current = dx * 0.0022;
      } else {
        yawRef.current += dx * 0.0075;
        pitchRef.current = Math.max(-0.85, Math.min(1.15, pitchRef.current + dy * 0.0055));
        yawVelRef.current = dx * 0.0012;
        pitchVelRef.current = dy * 0.0008;
      }

      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };

    const handlePointerUp = () => {
      const moved = dragRef.current.totalMove;
      dragRef.current.active = false;
      if (moved < 8) {
        setFormed((prev) => !prev);
      }
    };

    const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
      targetZoomRef.current = Math.max(0.65, Math.min(1.65, targetZoomRef.current - e.deltaY * 0.0008));
    };

    if (fullViewport) {
      return (
        <canvas
          ref={canvasRef}
          data-testid="finale-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          onWheel={handleWheel}
          className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
        />
      );
    }

    return (
      <div className="relative overflow-hidden rounded-[22px] border border-[#faf6ee]/20 bg-[#040612] shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
        <canvas
          ref={canvasRef}
          data-testid="finale-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          onWheel={handleWheel}
          className="block h-[420px] w-full cursor-grab active:cursor-grabbing touch-none sm:h-[520px]"
        />
      </div>
    );
  }
);
