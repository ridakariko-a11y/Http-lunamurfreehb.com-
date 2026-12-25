/**
 * High-resolution photographic typographic sampler for turning any uploaded photo
 * into a razor-sharp, luminous face made of micro "I love you / أحبك" text
 * plus importance-sampled 3D stardust coordinates.
 */

export interface PortraitPoint {
  x: number; // -1 to 1
  y: number; // -1 to 1
  brightness: number; // 0 to 1
}

export interface PortraitSampleData {
  points: PortraitPoint[];
  /** High-resolution pixel-masked micro-text portrait canvas */
  textCanvas: HTMLCanvasElement | null;
}

const MICRO_PHRASES = [
  'I love you',
  'أحبك',
  "je t'aime",
  'te amo',
  'ti amo',
  '사랑해',
  '愛してる',
  'ich liebe dich',
  'eu te amo',
  'seni seviyorum',
  'я люблю тебя',
];

function enhancePortraitTone(lum: number): number {
  // Boost dark-midtones subtly so eyelashes, eyes, smile & rim hair stay crisp
  const clamped = Math.max(0, Math.min(1, lum));
  const lifted = Math.pow(clamped, 0.78);
  // Gentle S-curve for rich studio photographic contrast
  const smooth = lifted * lifted * (3 - 2 * lifted);
  return Math.max(0, Math.min(1, smooth * 1.12));
}

export function loadImagePortraitData(
  imageUrl: string,
  maxPoints: number = 2800
): Promise<PortraitSampleData> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;

        // 1. Sample brightness grid for importance-sampled 3D stardust points
        const gridSize = 180;
        const sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = gridSize;
        sampleCanvas.height = gridSize;
        const sCtx = sampleCanvas.getContext('2d');
        if (!sCtx) {
          resolve({ points: [], textCanvas: null });
          return;
        }
        sCtx.drawImage(img, sx, sy, side, side, 0, 0, gridSize, gridSize);
        const sampleData = sCtx.getImageData(0, 0, gridSize, gridSize).data;

        const candidates: PortraitPoint[] = [];
        for (let y = 0; y < gridSize; y += 2) {
          for (let x = 0; x < gridSize; x += 2) {
            const nx = (x / gridSize) * 2 - 1;
            const ny = (y / gridSize) * 2 - 1;
            const rad = Math.hypot(nx * 1.04, ny * 0.96);
            if (rad > 0.96) continue;

            const idx = (y * gridSize + x) * 4;
            const a = sampleData[idx + 3] / 255;
            const rawLum =
              ((0.299 * sampleData[idx] +
                0.587 * sampleData[idx + 1] +
                0.114 * sampleData[idx + 2]) /
                255) *
              a;
            const vig = Math.max(0, 1 - Math.max(0, rad - 0.68) / 0.28);
            const val = enhancePortraitTone(rawLum) * vig;

            // Keep mostly highlights & crisp silhouette rim points (avoid flooding dark sky)
            if (val > 0.14) {
              // Deterministic pseudo-random jitter so star points feel organic, not grid-locked
              const jx = Math.sin(x * 12.9898 + y * 78.233) * 0.011;
              const jy = Math.cos(x * 39.3468 + y * 11.135) * 0.011;
              const prob = val * val;
              const hash = Math.abs(Math.sin(x * 91.7 + y * 43.3) * 43758.5453) % 1;
              if (hash < prob + 0.12) {
                candidates.push({
                  x: nx + jx,
                  y: ny + jy,
                  brightness: Math.min(1, val),
                });
              }
            }
          }
        }

        const points: PortraitPoint[] = [];
        if (candidates.length > 0) {
          const step = Math.max(1, candidates.length / maxPoints);
          for (let i = 0; i < candidates.length && points.length < maxPoints; i += step) {
            points.push(candidates[Math.floor(i)]);
          }
        }

        // 2. Build pixel-accurate photographic typographic portrait canvas!
        // Every individual glyph is luminance-masked at full 760x760 resolution
        // so eyes, brows, nose, lips, teeth & hair strands appear unmistakably crisp.
        const tSize = 760;
        const textCanvas = document.createElement('canvas');
        textCanvas.width = tSize;
        textCanvas.height = tSize;
        const tCtx = textCanvas.getContext('2d');

        // Prepare crisp greyscale + alpha mask image at tSize
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = tSize;
        maskCanvas.height = tSize;
        const mCtx = maskCanvas.getContext('2d');

        if (tCtx && mCtx) {
          mCtx.drawImage(img, sx, sy, side, side, 0, 0, tSize, tSize);
          const mImg = mCtx.getImageData(0, 0, tSize, tSize);
          const md = mImg.data;

          // Step A: Fill textCanvas with tight glowing micro-phrases in warm-ivory & lilac
          tCtx.clearRect(0, 0, tSize, tSize);
          tCtx.textBaseline = 'middle';
          tCtx.font = '700 8.5px "DM Sans", "IBM Plex Sans Arabic", sans-serif';

          const rowStep = 9;
          let phraseIdx = 0;
          for (let py = 5; py < tSize; py += rowStep) {
            let px = -((py * 17) % 34);
            while (px < tSize + 20) {
              const phrase = MICRO_PHRASES[phraseIdx % MICRO_PHRASES.length];
              phraseIdx += 1;
              // Subtle alternating warm ivory / cool starlight tints across phrases
              tCtx.fillStyle = phraseIdx % 3 === 0 ? '#ffeccc' : phraseIdx % 2 === 0 ? '#ffffff' : '#dfd8ff';
              tCtx.fillText(phrase, px, py);
              px += tCtx.measureText(phrase).width + 4.5;
            }
          }

          // Step B: Multiply every pixel of the micro-text by the high-res enhanced photo luminance!
          const textImg = tCtx.getImageData(0, 0, tSize, tSize);
          const td = textImg.data;

          // Step C: Also build a delicate glowing photographic under-wash (very subtle 18%)
          // so eyes & soft cheek shading stay readable from across the room
          const washCanvas = document.createElement('canvas');
          washCanvas.width = tSize;
          washCanvas.height = tSize;
          const wCtx = washCanvas.getContext('2d');
          const washImg = wCtx ? wCtx.createImageData(tSize, tSize) : null;
          const wd = washImg ? washImg.data : null;

          for (let y = 0; y < tSize; y += 1) {
            const ny = (y / tSize) * 2 - 1;
            for (let x = 0; x < tSize; x += 1) {
              const nx = (x / tSize) * 2 - 1;
              const rad = Math.hypot(nx * 1.02, ny * 0.94);
              const idx = (y * tSize + x) * 4;

              if (rad >= 0.96) {
                td[idx + 3] = 0;
                if (wd) wd[idx + 3] = 0;
                continue;
              }

              const vig = Math.max(0, 1 - Math.max(0, rad - 0.62) / 0.34);
              const smoothVig = vig * vig * (3 - 2 * vig);
              const a = md[idx + 3] / 255;
              const rawLum =
                ((0.299 * md[idx] + 0.587 * md[idx + 1] + 0.114 * md[idx + 2]) / 255) * a;
              const val = enhancePortraitTone(rawLum) * smoothVig;

              // Crisp micro-text brightness modulation
              const textAlpha = td[idx + 3] / 255;
              if (textAlpha > 0 && val > 0.04) {
                const warm = val > 0.62 ? 1 : val / 0.62;
                td[idx] = Math.min(255, Math.round(220 + 35 * warm));
                td[idx + 1] = Math.min(255, Math.round(212 + 40 * warm));
                td[idx + 2] = Math.min(255, Math.round(255 - 10 * warm));
                td[idx + 3] = Math.min(255, Math.round(textAlpha * Math.min(1, val * 1.56) * 255));
              } else {
                td[idx + 3] = 0;
              }

              // Subtle continuous luminance ghost behind text for unmistakable facial likeness
              if (wd && val > 0.06) {
                const warm = val > 0.56 ? 1 : val / 0.56;
                wd[idx] = Math.round(196 + 59 * warm);
                wd[idx + 1] = Math.round(186 + 64 * warm);
                wd[idx + 2] = Math.round(244 + 6 * warm);
                wd[idx + 3] = Math.min(255, Math.round(val * val * 0.32 * 255));
              }
            }
          }

          tCtx.clearRect(0, 0, tSize, tSize);
          if (wCtx && washImg) {
            wCtx.putImageData(washImg, 0, 0);
            tCtx.drawImage(washCanvas, 0, 0);
          }

          // Composite pixel-masked glowing micro-text right on top of subtle under-wash
          const fgCanvas = document.createElement('canvas');
          fgCanvas.width = tSize;
          fgCanvas.height = tSize;
          const fCtx = fgCanvas.getContext('2d');
          if (fCtx) {
            fCtx.putImageData(textImg, 0, 0);
            tCtx.drawImage(fgCanvas, 0, 0);
          }
        }

        resolve({ points, textCanvas });
      } catch {
        resolve({ points: [], textCanvas: null });
      }
    };
    img.onerror = () => resolve({ points: [], textCanvas: null });
    img.src = imageUrl;
  });
}
