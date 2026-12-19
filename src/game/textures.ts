import * as THREE from 'three';
import { GAME_ASSETS } from './assets';
import {
  AHMED_PHOTO_URL,
  BadgeEmblem,
  BadgeShape,
  BallStyle,
  KitPattern,
  PitchDimensions,
  StadiumTheme,
} from './types';

export interface JerseyKitOptions {
  pattern?: KitPattern;
  badgeShape?: BadgeShape;
  badgeEmblem?: BadgeEmblem;
  badgePrimary?: string;
  badgeAccent?: string;
  badgeText?: string;
  frontText?: string;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 186;
}

export interface GameTextureSet {
  contactShadowTexture: THREE.CanvasTexture;
  pitchNormalMap: THREE.DataTexture;
  pitchRoughnessMap: THREE.CanvasTexture;
  jumbotronTexture: THREE.CanvasTexture;
  ledBoardTexture: THREE.CanvasTexture;
  createBallTexture: (style: BallStyle) => THREE.CanvasTexture;
  createSkyTexture: (theme: StadiumTheme) => THREE.CanvasTexture;
  createStadiumPanoramaTexture: (theme: StadiumTheme) => THREE.CanvasTexture;
  createPitchTexture: (
    dims: PitchDimensions,
    theme: StadiumTheme,
    isOpenWorld?: boolean,
  ) => THREE.CanvasTexture;
  createStreetAsphaltTexture: (
    dims: PitchDimensions,
    theme: StadiumTheme,
  ) => THREE.CanvasTexture;
  createJerseyTexture: (
    primary: string,
    secondary: string,
    number: number,
    isCaptain?: boolean,
    kitOpts?: JerseyKitOptions,
  ) => THREE.CanvasTexture;
  createNameplateTexture: (label: string) => THREE.CanvasTexture;
  createPortalSignTexture: (label: string, accentHex: string) => THREE.CanvasTexture;
  dispose: () => void;
}

export function createGameTextures(maxAnisotropy: number): GameTextureSet {
  const createdTextures: THREE.Texture[] = [];

  const register = <T extends THREE.Texture>(tex: T, isColor = true): T => {
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;
    createdTextures.push(tex);
    return tex;
  };

  // 1. Contact shadow radial gradient
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowTexture = register(
    new THREE.CanvasTexture(shadowCanvas),
    true,
  );

  // 2. Realistic Directional Grass Blade Micro-Normal Map (512x512)
  const nSize = 512;
  const nData = new Uint8Array(nSize * nSize * 4);
  for (let y = 0; y < nSize; y++) {
    for (let x = 0; x < nSize; x++) {
      const idx = (y * nSize + x) * 4;
      const bladeWave = Math.sin(x * 0.72 + Math.sin(y * 0.18) * 1.4) * 26;
      const micro = (Math.random() - 0.5) * 34;
      const nx = Math.max(0, Math.min(255, 128 + bladeWave + micro));
      const ny = Math.max(0, Math.min(255, 128 + Math.cos(y * 0.65) * 18 + (Math.random() - 0.5) * 26));
      nData[idx] = nx;
      nData[idx + 1] = ny;
      nData[idx + 2] = 240;
      nData[idx + 3] = 255;
    }
  }
  const pitchNormalMap = register(
    new THREE.DataTexture(nData, nSize, nSize),
    false,
  );
  pitchNormalMap.wrapS = THREE.RepeatWrapping;
  pitchNormalMap.wrapT = THREE.RepeatWrapping;
  pitchNormalMap.repeat.set(34, 22);

  // 2b. Mowed Turf Sheen Roughness Map (gives realistic stadium floodlight velvet bands)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 256;
  const rCtx = rCanvas.getContext('2d')!;
  const rStripes = 18;
  const rW = rCanvas.width / rStripes;
  for (let i = 0; i < rStripes; i++) {
    rCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#d2d2d2';
    rCtx.fillRect(i * rW, 0, rW + 1, rCanvas.height);
  }
  for (let i = 0; i < 4500; i++) {
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    rCtx.fillRect(Math.random() * 512, Math.random() * 256, 2, 3);
  }
  const pitchRoughnessMap = register(new THREE.CanvasTexture(rCanvas), false);

  // 3. Ball Texture Factory (Real UCL Ball Photos + Classic Vintage 1970 + Pro 2027)
  const createBallTexture = (style: BallStyle): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    if (style === 'ucl_star' || style === 'ucl_bluered') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 256);

      // Draw crisp base star pattern immediately
      const accent = style === 'ucl_star' ? '#f59e0b' : '#2563eb';
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = accent;
        ctx.fillRect(x + 16, 48, 96, 160);
      }

      const tex = register(new THREE.CanvasTexture(canvas), true);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;

      // Load real user-provided Champions League ball photo and wrap circularly across UV
      const ballImg = new Image();
      ballImg.crossOrigin = 'anonymous';
      ballImg.onload = () => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 512, 256);

        // Extract inner square of the ball sphere (avoiding background grass edges)
        const minSide = Math.min(ballImg.width, ballImg.height);
        const cropSize = minSide * 0.64;
        const sx = (ballImg.width - cropSize) / 2;
        const sy = (ballImg.height - cropSize) / 2;

        // Tile 2x1 seamlessly across the sphere longitude
        ctx.drawImage(ballImg, sx, sy, cropSize, cropSize, 0, 0, 256, 256);
        ctx.save();
        ctx.translate(512, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(ballImg, sx, sy, cropSize, cropSize, 0, 0, 256, 256);
        ctx.restore();
        tex.needsUpdate = true;
      };
      ballImg.src =
        style === 'ucl_star'
          ? GAME_ASSETS.balls.ucl_star
          : GAME_ASSETS.balls.ucl_bluered;
      return tex;
    }

    if (style === 'classic_leather') {
      ctx.fillStyle = '#efe6d5';
      ctx.fillRect(0, 0, 512, 256);

      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle =
          i % 2 === 0
            ? 'rgba(101, 67, 33, 0.08)'
            : 'rgba(255, 250, 240, 0.25)';
        ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
      }

      const drawVintagePentagon = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#1c1917';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#78716c';
        ctx.stroke();
      };

      [42, 128, 214].forEach((ry, idx) => {
        const off = idx % 2 === 0 ? 42 : 0;
        for (let x = off; x <= 512; x += 85) {
          drawVintagePentagon(x, ry, 24);
        }
      });

      ctx.strokeStyle = 'rgba(120, 80, 40, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 85);
      ctx.lineTo(512, 85);
      ctx.moveTo(0, 171);
      ctx.lineTo(512, 171);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 256);
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(x + 64, 24);
        ctx.lineTo(x + 104, 98);
        ctx.lineTo(x + 24, 98);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(x + 64, 232);
        ctx.lineTo(x + 104, 158);
        ctx.lineTo(x + 24, 158);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 128);
        ctx.lineTo(x + 128, 128);
        ctx.stroke();
      }
    }

    const tex = register(new THREE.CanvasTexture(canvas), true);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  // 4. Sky Dome Gradient Texture
  const createSkyTexture = (theme: StadiumTheme): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 512);

    if (theme === 'daylight_classic') {
      g.addColorStop(0, '#1d4ed8');
      g.addColorStop(0.45, '#60a5fa');
      g.addColorStop(0.85, '#dbeafe');
      g.addColorStop(1, '#93c5fd');
    } else if (theme === 'grand_dome') {
      g.addColorStop(0, '#1e293b');
      g.addColorStop(0.45, '#475569');
      g.addColorStop(0.82, '#cbd5e1');
      g.addColorStop(1, '#334155');
    } else {
      g.addColorStop(0, '#04080e');
      g.addColorStop(0.55, '#0b1829');
      g.addColorStop(0.88, '#132a3e');
      g.addColorStop(1, '#091118');
    }

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    if (theme === 'night_champions') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let i = 0; i < 160; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.random() * 512,
          Math.random() * 260,
          Math.random() * 1.4,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }

    return register(new THREE.CanvasTexture(canvas), true);
  };

  // 5. Real Stadium Photo Panorama Texture (wrapped smoothly on stadium upper bowl ring)
  const createStadiumPanoramaTexture = (
    theme: StadiumTheme,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = theme === 'daylight_classic' ? '#991b1b' : '#0f172a';
    ctx.fillRect(0, 0, 2048, 512);

    const tex = register(new THREE.CanvasTexture(canvas), true);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;

    const stImg = new Image();
    stImg.crossOrigin = 'anonymous';
    stImg.onload = () => {
      // Tile 4x around the 360 cylinder (mirrored seamlessly)
      const sy = Math.floor(stImg.height * 0.12);
      const sh = Math.floor(stImg.height * 0.65);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        if (i % 2 === 1) {
          ctx.translate((i + 1) * 512, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(stImg, 0, sy, stImg.width, sh, 0, 0, 512, 512);
        } else {
          ctx.drawImage(stImg, 0, sy, stImg.width, sh, i * 512, 0, 512, 512);
        }
        ctx.restore();
      }
      // Subtle atmospheric bottom/top fade so it blends into 3D stands
      const fade = ctx.createLinearGradient(0, 0, 0, 512);
      fade.addColorStop(0, 'rgba(9, 17, 24, 0.55)');
      fade.addColorStop(0.25, 'rgba(0, 0, 0, 0)');
      fade.addColorStop(0.85, 'rgba(0, 0, 0, 0)');
      fade.addColorStop(1, 'rgba(9, 17, 24, 0.75)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 2048, 512);
      tex.needsUpdate = true;
    };
    stImg.src = GAME_ASSETS.stadiums[theme];
    return tex;
  };

  // 6. Jumbotron & LED Board Texture featuring Ahmed Hany + Star Squad Photos
  const jumboCanvas = document.createElement('canvas');
  jumboCanvas.width = 1024;
  jumboCanvas.height = 512;
  const jCtx = jumboCanvas.getContext('2d')!;

  const ledCanvas = document.createElement('canvas');
  ledCanvas.width = 1024;
  ledCanvas.height = 192;
  const lCtx = ledCanvas.getContext('2d')!;

  const loadedPortraits: Record<string, HTMLImageElement> = {};

  const drawClubBanners = () => {
    const bgGrad = jCtx.createLinearGradient(0, 0, 1024, 512);
    bgGrad.addColorStop(0, '#07131a');
    bgGrad.addColorStop(0.5, '#0e2938');
    bgGrad.addColorStop(1, '#07131a');
    jCtx.fillStyle = bgGrad;
    jCtx.fillRect(0, 0, 1024, 512);

    jCtx.fillStyle = 'rgba(16, 185, 129, 0.09)';
    for (let x = -200; x < 1200; x += 90) {
      jCtx.beginPath();
      jCtx.moveTo(x, 0);
      jCtx.lineTo(x + 42, 0);
      jCtx.lineTo(x - 160, 512);
      jCtx.lineTo(x - 202, 512);
      jCtx.closePath();
      jCtx.fill();
    }

    jCtx.strokeStyle = '#f59e0b';
    jCtx.lineWidth = 10;
    jCtx.strokeRect(18, 18, 988, 476);

    const drawPortrait = (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement | undefined,
      cx: number,
      cy: number,
      rad: number,
      ringColor: string,
      fallbackLabel: string,
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 6, 0, Math.PI * 2);
      ctx.fillStyle = ringColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();

      if (img) {
        const aspect = img.width / Math.max(1, img.height);
        const drawW = rad * 2.15;
        const drawH = drawW / aspect;
        ctx.drawImage(img, cx - drawW / 2, cy - rad - 6, drawW, drawH);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.font = `bold ${Math.round(rad * 0.6)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fallbackLabel, cx, cy);
      }
      ctx.restore();
    };

    // Captain Ahmed Hany big portrait on left
    drawPortrait(
      jCtx,
      loadedPortraits.ahmed,
      215,
      256,
      152,
      '#f59e0b',
      'AH',
    );

    // Club typography on right + 4 star teammate mini-portraits underneath!
    jCtx.textAlign = 'left';
    jCtx.fillStyle = '#10b981';
    jCtx.font = 'bold 30px "Chakra Petch", sans-serif';
    jCtx.fillText('LEAGUE FOOTBALL 2027 · ALL-STARS', 415, 112);

    jCtx.fillStyle = '#ffffff';
    jCtx.font = '800 76px "Chakra Petch", sans-serif';
    jCtx.fillText('AHMED HANY FC', 410, 195);

    jCtx.fillStyle = '#f59e0b';
    jCtx.font = 'bold 30px "Cairo", sans-serif';
    jCtx.fillText('AHMED #10 · MESSI · RONALDO · NEYMAR · DEMBÉLÉ', 415, 255);

    // Draw Messi, Ronaldo, Neymar, Dembélé portraits along bottom right
    drawPortrait(jCtx, loadedPortraits.messi, 470, 375, 58, '#38bdf8', 'M30');
    drawPortrait(jCtx, loadedPortraits.ronaldo, 610, 375, 58, '#a855f7', 'CR7');
    drawPortrait(jCtx, loadedPortraits.neymar, 750, 375, 58, '#10b981', 'N11');
    drawPortrait(jCtx, loadedPortraits.dembele, 890, 375, 58, '#ef4444', 'D10');

    // LED Perimeter Board (Pro League / Next-Gen Football / AhmedHanyFC style)
    const ledGrad = lCtx.createLinearGradient(0, 0, 1024, 0);
    ledGrad.addColorStop(0, '#0a0f2c');
    ledGrad.addColorStop(0.5, '#171c4a');
    ledGrad.addColorStop(1, '#0a0f2c');
    lCtx.fillStyle = ledGrad;
    lCtx.fillRect(0, 0, 1024, 192);

    // Diagonal violet/magenta broadcast stripes
    lCtx.fillStyle = '#ec4899';
    for (let sx = 280; sx <= 720; sx += 440) {
      lCtx.beginPath();
      lCtx.moveTo(sx, 0);
      lCtx.lineTo(sx + 26, 0);
      lCtx.lineTo(sx - 18, 192);
      lCtx.lineTo(sx - 44, 192);
      lCtx.closePath();
      lCtx.fill();
    }

    lCtx.fillStyle = '#6366f1';
    lCtx.fillRect(0, 0, 1024, 8);
    lCtx.fillStyle = '#ec4899';
    lCtx.fillRect(0, 184, 1024, 8);

    drawPortrait(lCtx, loadedPortraits.ahmed, 84, 96, 52, '#f59e0b', 'AH');
    drawPortrait(lCtx, loadedPortraits.messi, 194, 96, 42, '#38bdf8', 'LM');
    drawPortrait(lCtx, loadedPortraits.ronaldo, 830, 96, 42, '#a855f7', 'CR');
    drawPortrait(lCtx, loadedPortraits.neymar, 940, 96, 52, '#10b981', 'NJ');

    lCtx.textAlign = 'center';
    lCtx.textBaseline = 'middle';
    lCtx.fillStyle = '#ffffff';
    lCtx.font = '800 44px "Chakra Petch", sans-serif';
    lCtx.fillText('AHMED HANY FC  ·  PRO LEAGUE', 512, 72);
    lCtx.fillStyle = '#a5b4fc';
    lCtx.font = '700 28px "Chakra Petch", sans-serif';
    lCtx.fillText('NEXT-GEN FOOTBALL 2027', 512, 132);
  };

  drawClubBanners();
  const jumbotronTexture = register(new THREE.CanvasTexture(jumboCanvas), true);
  const ledBoardTexture = register(new THREE.CanvasTexture(ledCanvas), true);
  ledBoardTexture.wrapS = THREE.RepeatWrapping;
  ledBoardTexture.wrapT = THREE.ClampToEdgeWrapping;
  ledBoardTexture.repeat.set(3, 1);

  const portraitUrls: [string, string][] = [
    ['ahmed', AHMED_PHOTO_URL],
    ['messi', GAME_ASSETS.players.messi],
    ['ronaldo', GAME_ASSETS.players.ronaldo],
    ['neymar', GAME_ASSETS.players.neymar],
    ['dembele', GAME_ASSETS.players.dembele],
  ];

  portraitUrls.forEach(([key, url]) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedPortraits[key] = img;
      drawClubBanners();
      jumbotronTexture.needsUpdate = true;
      ledBoardTexture.needsUpdate = true;
    };
    img.src = url;
  });

  // 7. Photorealistic Broadcast Turf Texture (Mowed Bands + Grass Grain + Organic Chalk Lines)
  const createPitchTexture = (
    dims: PitchDimensions,
    theme: StadiumTheme,
    isOpenWorld = false,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const c1 =
      theme === 'grand_dome'
        ? '#2c6822'
        : theme === 'daylight_classic'
          ? '#387d2a'
          : '#2b6521';
    const c2 =
      theme === 'grand_dome'
        ? '#397b2c'
        : theme === 'daylight_classic'
          ? '#469234'
          : '#387a2a';

    const stripes = 18;
    const stripeW = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.fillRect(i * stripeW, 0, stripeW + 1, canvas.height);
    }

    // Cross-mow subtle stadium checkerboard sheen
    const crossRows = 12;
    const crossH = canvas.height / crossRows;
    for (let j = 0; j < crossRows; j++) {
      ctx.fillStyle =
        j % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.042)';
      ctx.fillRect(0, j * crossH, canvas.width, crossH);
    }

    // Organic grass blade texture & natural soil mottling (thousands of natural turf strokes)
    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const tone = i % 5;
      ctx.fillStyle =
        tone === 0
          ? 'rgba(134, 239, 172, 0.045)'
          : tone === 1
            ? 'rgba(20, 83, 45, 0.09)'
            : tone === 2
              ? 'rgba(101, 163, 13, 0.04)'
              : 'rgba(0, 0, 0, 0.045)';
      ctx.fillRect(x, y, 1.8, 3.5);
    }

    // Subtle stadium moisture/light vignette
    const turfVignette = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      260,
      canvas.width / 2,
      canvas.height / 2,
      1150,
    );
    turfVignette.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    turfVignette.addColorStop(1, 'rgba(6, 24, 12, 0.2)');
    ctx.fillStyle = turfVignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const padX = 56;
    const padY = 44;
    const w = canvas.width - padX * 2;
    const h = canvas.height - padY * 2;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    if (isOpenWorld) {
      // Open World FIFA Campus: crisp central pitch ring + golden perimeter walkway track
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 8;
      ctx.strokeRect(padX, padY, w, h);

      // Subtle inner practice pitch markings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 6;
      ctx.strokeRect(padX + 180, padY + 95, w - 360, h - 190);
      ctx.beginPath();
      ctx.moveTo(cx, padY + 95);
      ctx.lineTo(cx, padY + h - 95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.17, 0, Math.PI * 2);
      ctx.stroke();

      // Central Club Emblem Ring
      ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = '800 28px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AHFC', cx, cy);

      void dims;
      return register(new THREE.CanvasTexture(canvas), true);
    }

    // Realistic goalkeeper box wear & subtle center-spot scuff
    [padX + 48, padX + w - 48].forEach((gx) => {
      const wear = ctx.createRadialGradient(gx, cy, 12, gx, cy, 108);
      wear.addColorStop(0, 'rgba(118, 94, 46, 0.19)');
      wear.addColorStop(0.55, 'rgba(118, 94, 46, 0.08)');
      wear.addColorStop(1, 'rgba(118, 94, 46, 0)');
      ctx.fillStyle = wear;
      ctx.beginPath();
      ctx.arc(gx, cy, 108, 0, Math.PI * 2);
      ctx.fill();
    });
    const centerWear = ctx.createRadialGradient(cx, cy, 6, cx, cy, 68);
    centerWear.addColorStop(0, 'rgba(115, 95, 50, 0.14)');
    centerWear.addColorStop(1, 'rgba(115, 95, 50, 0)');
    ctx.fillStyle = centerWear;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();

    // Soft chalk halo + crisp white broadcast lines
    const strokeChalk = (drawFn: () => void) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 11;
      drawFn();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
      ctx.lineWidth = 6.5;
      drawFn();
      ctx.restore();
    };

    strokeChalk(() => {
      ctx.strokeRect(padX, padY, w, h);
    });

    strokeChalk(() => {
      ctx.beginPath();
      ctx.moveTo(cx, padY);
      ctx.lineTo(cx, padY + h);
      ctx.stroke();
    });

    const centerRadius = h * 0.19;
    strokeChalk(() => {
      ctx.beginPath();
      ctx.arc(cx, cy, centerRadius, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    const penW = w * 0.16;
    const penH = h * 0.56;
    const goalBoxW = w * 0.065;
    const goalBoxH = h * 0.3;

    strokeChalk(() => {
      ctx.strokeRect(padX, cy - penH / 2, penW, penH);
      ctx.strokeRect(padX, cy - goalBoxH / 2, goalBoxW, goalBoxH);
      ctx.beginPath();
      ctx.arc(padX + penW * 0.72, cy, h * 0.13, -0.68, 0.68);
      ctx.stroke();
    });
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(padX + penW * 0.72, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    strokeChalk(() => {
      ctx.strokeRect(padX + w - penW, cy - penH / 2, penW, penH);
      ctx.strokeRect(padX + w - goalBoxW, cy - goalBoxH / 2, goalBoxW, goalBoxH);
      ctx.beginPath();
      ctx.arc(
        padX + w - penW * 0.72,
        cy,
        h * 0.13,
        Math.PI - 0.68,
        Math.PI + 0.68,
      );
      ctx.stroke();
    });
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(padX + w - penW * 0.72, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    const cornerR = 32;
    strokeChalk(() => {
      ctx.beginPath();
      ctx.arc(padX, padY, cornerR, 0, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(padX + w, padY, cornerR, Math.PI / 2, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(padX + w, padY + h, cornerR, Math.PI, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(padX, padY + h, cornerR, Math.PI * 1.5, Math.PI * 2);
      ctx.stroke();
    });

    void dims;
    return register(new THREE.CanvasTexture(canvas), true);
  };

  // 7b. Street Asphalt Court Texture (Urban Asphalt + Painted Shared-Goal Box & Curb Striping)
  const createStreetAsphaltTexture = (
    dims: PitchDimensions,
    theme: StadiumTheme,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // Urban asphalt tone shifted subtly by stadium time-of-day theme
    const baseHex =
      theme === 'daylight_classic'
        ? '#3b424d'
        : theme === 'grand_dome'
          ? '#2a323e'
          : '#222934';
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Asphalt grain speckle & subtle street wear patches
    for (let i = 0; i < 16000; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const t = i % 4;
      ctx.fillStyle =
        t === 0
          ? 'rgba(255, 255, 255, 0.045)'
          : t === 1
            ? 'rgba(0, 0, 0, 0.14)'
            : t === 2
              ? 'rgba(148, 163, 184, 0.05)'
              : 'rgba(15, 23, 42, 0.12)';
      ctx.fillRect(x, y, 2.2, 2.2);
    }

    // Subtle sunlit / floodlit street vignette
    const vig = ctx.createRadialGradient(
      canvas.width * 0.62,
      canvas.height * 0.5,
      200,
      canvas.width * 0.5,
      canvas.height * 0.5,
      1150,
    );
    vig.addColorStop(0, 'rgba(251, 191, 36, 0.06)');
    vig.addColorStop(1, 'rgba(2, 6, 23, 0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const padX = 56;
    const padY = 44;
    const w = canvas.width - padX * 2;
    const h = canvas.height - padY * 2;
    const cy = canvas.height / 2;

    // Yellow/White painted street court perimeter
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.88)';
    ctx.lineWidth = 8;
    ctx.strokeRect(padX, padY, w, h);

    // Street lane dashed center stripe
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.52)';
    ctx.lineWidth = 6;
    ctx.setLineDash([42, 34]);
    ctx.beginPath();
    ctx.moveTo(padX + 24, cy);
    ctx.lineTo(padX + w * 0.72, cy);
    ctx.stroke();
    ctx.restore();

    // Street start-zone semicircle at -X (mid-street kickoff spot)
    const startX = padX + w * 0.34;
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.86)';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(startX, padY);
    ctx.lineTo(startX, padY + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(startX, cy, h * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(startX, cy, 9, 0, Math.PI * 2);
    ctx.fill();

    // ONLY ONE Shared Penalty Box & Goal Area on the RIGHT (+X) end!
    const penW = w * 0.22;
    const penH = h * 0.58;
    const goalBoxW = w * 0.085;
    const goalBoxH = h * 0.34;
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
    ctx.lineWidth = 7;
    ctx.strokeRect(padX + w - penW, cy - penH / 2, penW, penH);
    ctx.strokeRect(padX + w - goalBoxW, cy - goalBoxH / 2, goalBoxW, goalBoxH);
    ctx.beginPath();
    ctx.arc(
      padX + w - penW * 0.72,
      cy,
      h * 0.14,
      Math.PI - 0.7,
      Math.PI + 0.7,
    );
    ctx.stroke();

    // Painted "STREET CUP" / "AHFC" emblem on asphalt
    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
    ctx.font = '900 66px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STREET GOAL', startX + w * 0.24, cy);

    void dims;
    return register(new THREE.CanvasTexture(canvas), true);
  };

  // 8. Athletic 2027 Pro Jersey Texture (Custom Patterns + Front Crest + Back Number on Lathe UV)
  const createJerseyTexture = (
    primary: string,
    secondary: string,
    number: number,
    isCaptain = false,
    kitOpts?: JerseyKitOptions,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    const isLight = isLightHex(primary);
    const isRef = number === 0;
    const pattern: KitPattern = isRef ? 'solid' : (kitOpts?.pattern ?? 'solid');

    // Base jersey fabric gradient + subtle athletic chest shading
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, primary);
    g.addColorStop(0.55, primary);
    g.addColorStop(1, isLight ? '#cbd5e1' : '#0b1220');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Custom Jersey Pattern Layer
    if (!isRef) {
      ctx.save();
      ctx.fillStyle = secondary;
      if (pattern === 'stripes') {
        for (let sx = 18; sx < 512; sx += 72) {
          ctx.fillRect(sx, 0, 34, 512);
        }
      } else if (pattern === 'hoops') {
        ctx.fillRect(0, 146, 512, 86);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(0, 246, 512, 16);
      } else if (pattern === 'sash') {
        ctx.beginPath();
        ctx.moveTo(148, 0);
        ctx.lineTo(222, 0);
        ctx.lineTo(382, 512);
        ctx.lineTo(308, 512);
        ctx.closePath();
        ctx.fill();
      } else if (pattern === 'split') {
        ctx.fillRect(256, 0, 128, 512);
        ctx.fillRect(0, 0, 128, 512);
      }
      ctx.restore();
    }

    // Subtle breathable mesh micro-grid + vertical fabric ribbing
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.045)' : 'rgba(255, 255, 255, 0.045)';
    for (let x = 0; x < 512; x += 14) {
      ctx.fillRect(x, 0, 3, 512);
    }
    ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.025)' : 'rgba(0, 0, 0, 0.08)';
    for (let y = 32; y < 480; y += 18) {
      ctx.fillRect(0, y, 512, 2);
    }

    // Athletic vertical side trim panels (UV u ~ 0.25 and 0.75)
    ctx.fillStyle = secondary;
    ctx.globalAlpha = isRef ? 0.28 : 0.88;
    ctx.fillRect(114, 0, 22, 512);
    ctx.fillRect(376, 0, 22, 512);
    ctx.globalAlpha = 1;

    // Collar trim & V-neck front detail
    ctx.fillStyle = isRef ? '#475569' : secondary;
    ctx.fillRect(0, 0, 512, 24);
    ctx.beginPath();
    ctx.moveTo(228, 22);
    ctx.lineTo(256, 62);
    ctx.lineTo(284, 22);
    ctx.closePath();
    ctx.fill();

    if (!isRef) {
      const bShape: BadgeShape = kitOpts?.badgeShape ?? 'shield';
      const bPrimary = kitOpts?.badgePrimary ?? (isCaptain ? '#f59e0b' : primary);
      const bAccent = kitOpts?.badgeAccent ?? (isCaptain ? '#fbbf24' : secondary);
      const bText = (kitOpts?.badgeText || (isCaptain ? 'AH' : 'FC')).slice(0, 3).toUpperCase();

      // Draw Customized Club Crest on left chest (x ~ 298, y ~ 138)
      const cx = 298;
      const cy = 138;
      const drawBadgePath = (scale: number) => {
        ctx.beginPath();
        if (bShape === 'circle') {
          ctx.arc(cx, cy, 19 * scale, 0, Math.PI * 2);
        } else if (bShape === 'diamond') {
          ctx.moveTo(cx, cy - 22 * scale);
          ctx.lineTo(cx + 18 * scale, cy);
          ctx.lineTo(cx, cy + 22 * scale);
          ctx.lineTo(cx - 18 * scale, cy);
          ctx.closePath();
        } else if (bShape === 'banner') {
          ctx.moveTo(cx - 16 * scale, cy - 20 * scale);
          ctx.lineTo(cx + 16 * scale, cy - 20 * scale);
          ctx.lineTo(cx + 16 * scale, cy + 12 * scale);
          ctx.lineTo(cx, cy + 22 * scale);
          ctx.lineTo(cx - 16 * scale, cy + 12 * scale);
          ctx.closePath();
        } else {
          ctx.moveTo(cx - 17 * scale, cy - 20 * scale);
          ctx.lineTo(cx + 17 * scale, cy - 20 * scale);
          ctx.lineTo(cx + 17 * scale, cy + 7 * scale);
          ctx.quadraticCurveTo(cx, cy + 24 * scale, cx - 17 * scale, cy + 7 * scale);
          ctx.closePath();
        }
      };

      ctx.fillStyle = bAccent;
      drawBadgePath(1.0);
      ctx.fill();

      ctx.fillStyle = bPrimary;
      drawBadgePath(0.8);
      ctx.fill();

      ctx.fillStyle = isLightHex(bPrimary) ? '#0f172a' : '#ffffff';
      ctx.font = '800 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bText, cx, cy + 1);

      // Kit manufacturer badge on opposite chest
      ctx.fillStyle = isLight ? '#1e293b' : '#f8fafc';
      ctx.fillRect(202, 128, 22, 6);
      ctx.fillRect(206, 137, 16, 4);

      // Front sponsor bar + front mini number
      const frontText = (kitOpts?.frontText?.trim() || (isCaptain ? 'AHMED FC' : 'PRO 27')).toUpperCase();
      const useDarkChestText = isLight || (pattern === 'hoops' && isLightHex(secondary));
      ctx.fillStyle = useDarkChestText
        ? 'rgba(15, 23, 42, 0.9)'
        : 'rgba(255, 255, 255, 0.94)';
      ctx.font = '800 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(frontText, 256, 206, 132);

      ctx.font = '800 22px "Chakra Petch", sans-serif';
      ctx.fillStyle = useDarkChestText ? '#0f172a' : (isCaptain ? '#fbbf24' : secondary);
      ctx.fillText(String(number), 256, 166);

      // High-contrast Back Number on u = 0 / 512 seam
      const backUsesDark = isLight || (pattern === 'hoops' && isLightHex(secondary));
      ctx.fillStyle = backUsesDark ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = backUsesDark
        ? 'rgba(255, 255, 255, 0.92)'
        : 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 9;
      ctx.font = '800 138px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      [0, 512].forEach((bx) => {
        ctx.strokeText(String(number), bx, 196);
        ctx.fillText(String(number), bx, 196);
      });
    } else {
      // Referee front chest pocket accents at x = 256
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.fillRect(212, 125, 30, 36);
      ctx.strokeRect(212, 125, 30, 36);
      ctx.fillRect(270, 125, 30, 36);
      ctx.strokeRect(270, 125, 30, 36);
    }

    if (isCaptain) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 488, 512, 24);
    }

    const tex = register(new THREE.CanvasTexture(canvas), true);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  // 9. Crisp Overhead Player Nameplate Texture
  const createNameplateTexture = (label: string): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 256, 64);
    const text = label.toUpperCase();
    ctx.font = '800 28px "Chakra Petch", sans-serif';
    const textW = Math.min(220, Math.max(90, ctx.measureText(text).width + 30));
    const rx = (256 - textW) / 2;
    const ry = 10;
    const rw = textW;
    const rh = 44;

    ctx.fillStyle = 'rgba(10, 14, 22, 0.86)';
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 8);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 33, 210);

    return register(new THREE.CanvasTexture(canvas), true);
  };

  // 10. Open World 3D Mode Portal Signplate Texture
  const createPortalSignTexture = (
    label: string,
    accentHex: string,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(11, 19, 28, 0.94)';
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 104, 18);
    ctx.fill();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.fillRect(28, 32, 10, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 38px "Cairo", "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 266, 66, 420);

    return register(new THREE.CanvasTexture(canvas), true);
  };

  return {
    contactShadowTexture,
    pitchNormalMap,
    pitchRoughnessMap,
    jumbotronTexture,
    ledBoardTexture,
    createBallTexture,
    createSkyTexture,
    createStadiumPanoramaTexture,
    createPitchTexture,
    createStreetAsphaltTexture,
    createJerseyTexture,
    createNameplateTexture,
    createPortalSignTexture,
    dispose: () => {
      createdTextures.forEach((t) => t.dispose());
    },
  };
}
