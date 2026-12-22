import * as THREE from 'three';

export interface TubLabelConfig {
  title: string;
  subtitle: string;
  flavor: string;
  accentHex: string;
  metricValue: string;
  metricLabel: string;
  lotCode: string;
  servings: string;
}

export function createTubLabelTexture(
  config: TubLabelConfig,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Deep matte obsidian base with subtle horizontal brushed sheen
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0f0f12');
  bg.addColorStop(0.5, '#151519');
  bg.addColorStop(1, '#0b0b0d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Fine matte micro-grain texture
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let i = 0; i < 4200; i++) {
    const gx = Math.random() * width;
    const gy = Math.random() * height;
    ctx.fillRect(gx, gy, 2, 1);
  }

  // Architectural vertical grid hairlines
  ctx.strokeStyle = 'rgba(244,241,234,0.07)';
  ctx.lineWidth = 2;
  for (const x of [140, 560, 1488, 1908]) {
    ctx.beginPath();
    ctx.moveTo(x, 110);
    ctx.lineTo(x, height - 110);
    ctx.stroke();
  }

  // Bold geometric accent stripe across lower waist
  ctx.fillStyle = config.accentHex;
  ctx.fillRect(0, 650, width, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, 668, width, 2);

  // Subtle top hairline
  ctx.fillStyle = 'rgba(244,241,234,0.18)';
  ctx.fillRect(0, 96, width, 3);
  ctx.fillRect(0, height - 96, width, 2);

  // Front face centered at width * 0.5 (CylinderGeometry seam is opposite)
  const cx = width * 0.5;
  ctx.textAlign = 'center';

  // Emblem Box
  ctx.fillStyle = config.accentHex;
  ctx.fillRect(cx - 46, 152, 92, 68);
  ctx.fillStyle = '#0a0a0b';
  ctx.font = '700 42px sans-serif';
  ctx.fillText('IV', cx, 200);

  // Brand Wordmark
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '700 72px sans-serif';
  ctx.fillText('I R O N V E I L', cx, 304);

  // Subtitle
  ctx.fillStyle = config.accentHex;
  ctx.font = '600 28px sans-serif';
  ctx.fillText(config.subtitle.toUpperCase(), cx, 356);

  // Product Hero Name
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '700 104px sans-serif';
  ctx.fillText(config.title.toUpperCase(), cx, 496);

  // Flavor & Servings metadata
  ctx.fillStyle = '#a8adb5';
  ctx.font = '500 32px sans-serif';
  ctx.fillText(`${config.flavor.toUpperCase()}  ·  ${config.servings.toUpperCase()}`, cx, 570);

  // Bottom Macro Strip on Front
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '700 84px sans-serif';
  ctx.fillText(config.metricValue, cx - 220, 792);
  ctx.fillText('0g', cx, 792);
  ctx.fillText('100%', cx + 220, 792);

  ctx.fillStyle = '#a8adb5';
  ctx.font = '600 24px sans-serif';
  ctx.fillText(config.metricLabel.toUpperCase(), cx - 220, 834);
  ctx.fillText('HIDDEN BLENDS', cx, 834);
  ctx.fillText('OPEN LABEL', cx + 220, 834);

  // Rear / side technical specification panel (so spinning 360° reveals rich detail!)
  const drawRearPanel = (rx: number) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '700 34px sans-serif';
    ctx.fillText('OPEN-LABEL SPEC', rx, 220);

    ctx.fillStyle = config.accentHex;
    ctx.fillRect(rx, 240, 220, 4);

    const rows = [
      ['LOT NUMBER', config.lotCode],
      ['VERIFICATION', 'ISO/IEC 17025'],
      ['SCREENING', 'ICP-MS + HPLC'],
      ['BLENDS', 'ZERO / DISCLOSED'],
      ['STANDARD', 'FULL CLINICAL DOSE'],
    ];

    rows.forEach(([k, v], i) => {
      const y = 320 + i * 74;
      ctx.fillStyle = '#7a7f87';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(k, rx, y);
      ctx.fillStyle = '#f4f1ea';
      ctx.font = '700 26px sans-serif';
      ctx.fillText(v, rx, y + 32);
      ctx.fillStyle = 'rgba(244,241,234,0.12)';
      ctx.fillRect(rx, y + 46, 260, 2);
    });
  };

  drawRearPanel(170);
  drawRearPanel(1580);

  // Barcode aesthetic block near bottom rear
  ctx.fillStyle = '#f4f1ea';
  for (let i = 0; i < 28; i++) {
    const bw = i % 3 === 0 ? 4 : i % 2 === 0 ? 2 : 5;
    ctx.fillRect(170 + i * 9, 730, bw, 88);
  }
  ctx.fillStyle = '#a8adb5';
  ctx.font = '500 20px monospace';
  ctx.fillText(config.lotCode, 170, 848);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createKnurlBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#404040';
    ctx.fillRect(0, 0, size, size);

    // Fine vertical machined grip ridges
    const step = 8;
    for (let x = 0; x < size; x += step) {
      const grad = ctx.createLinearGradient(x, 0, x + step, 0);
      grad.addColorStop(0, '#181818');
      grad.addColorStop(0.5, '#f0f0f0');
      grad.addColorStop(1, '#181818');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, step, size);
    }

    // Subtle cross-diamond knurl
    ctx.strokeStyle = 'rgba(20,20,20,0.35)';
    ctx.lineWidth = 2;
    for (let y = -size; y < size * 2; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + size * 0.45);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y - size * 0.45);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createCapTopTexture(accentHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const radial = ctx.createRadialGradient(cx, cy, 12, cx, cy, 250);
    radial.addColorStop(0, '#363940');
    radial.addColorStop(0.55, '#1d1f24');
    radial.addColorStop(0.88, '#2f3239');
    radial.addColorStop(1, '#141518');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, size, size);

    // Brushed concentric rings
    for (let r = 20; r < 248; r += 4) {
      ctx.strokeStyle = r % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Accent outer bevel ring
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 192, 0, Math.PI * 2);
    ctx.stroke();

    // Embossed IV monogram
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '700 120px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IV', cx, cy + 4);

    ctx.fillStyle = '#a8adb5';
    ctx.font = '600 18px sans-serif';
    ctx.fillText('IRONVEIL LABS', cx, cy + 92);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createPlinthTexture(accentHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 512);
    grad.addColorStop(0, '#1e1f24');
    grad.addColorStop(0.55, '#121316');
    grad.addColorStop(1, '#09090b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Engraved concentric rings
    [180, 260, 340, 420, 468].forEach((r, idx) => {
      ctx.strokeStyle = idx === 2 ? accentHex : 'rgba(244,241,234,0.16)';
      ctx.lineWidth = idx === 2 ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Precision degree tick marks around outer dial
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const r0 = major ? 430 : 444;
      const r1 = 462;
      ctx.strokeStyle = major ? 'rgba(244,241,234,0.45)' : 'rgba(244,241,234,0.16)';
      ctx.lineWidth = major ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
      ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0,0,0,0.88)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createPowderTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7e4dc';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 6000; i++) {
      const shade = 205 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgb(${shade},${shade - 2},${shade - 6})`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
