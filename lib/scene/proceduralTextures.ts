import * as THREE from 'three';

export interface ProceduralTextureSet {
  limestoneMap: THREE.CanvasTexture;
  limestoneBump: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  timberMap: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  insulationMap: THREE.CanvasTexture;
  zincMap: THREE.CanvasTexture;
  zincBump: THREE.CanvasTexture;
  plinthGridMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureSet(
  maxAnisotropy: number,
): ProceduralTextureSet {
  const aniso = Math.min(maxAnisotropy || 1, 8);
  const rand = mulberry32(202604);

  // 1. Cut French Limestone Masonry (Albedo + Bump)
  const stoneColorCanvas = document.createElement('canvas');
  stoneColorCanvas.width = 512;
  stoneColorCanvas.height = 512;
  const scCtx = stoneColorCanvas.getContext('2d')!;

  const stoneBumpCanvas = document.createElement('canvas');
  stoneBumpCanvas.width = 512;
  stoneBumpCanvas.height = 512;
  const sbCtx = stoneBumpCanvas.getContext('2d')!;

  scCtx.fillStyle = '#C9C0B0';
  scCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#505050';
  sbCtx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -(rand() * 48);
    const y = r * rowH;
    while (x < 512) {
      const w = 68 + rand() * 72;
      const shade = Math.floor(204 + (rand() - 0.5) * 26);
      const warm = Math.floor(shade - 10 - rand() * 8);
      const cool = Math.floor(warm - 14 - rand() * 6);
      scCtx.fillStyle = `rgb(${shade}, ${warm}, ${cool})`;
      scCtx.fillRect(x + 2, y + 2, w - 4, rowH - 4);

      // Subtle mineral grain inside each block
      for (let g = 0; g < 18; g++) {
        const gx = x + 3 + rand() * Math.max(4, w - 6);
        const gy = y + 3 + rand() * Math.max(4, rowH - 6);
        const gs = 1 + rand() * 2.5;
        scCtx.fillStyle =
          rand() > 0.5 ? 'rgba(90, 82, 70, 0.14)' : 'rgba(248, 244, 236, 0.18)';
        scCtx.fillRect(gx, gy, gs, gs);
      }

      const bumpVal = Math.floor(175 + (rand() - 0.5) * 45);
      sbCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      sbCtx.fillRect(x + 2, y + 2, w - 4, rowH - 4);
      x += w;
    }
  }

  // 2. Board-formed Architectural Concrete (Albedo + Bump)
  const concCanvas = document.createElement('canvas');
  concCanvas.width = 512;
  concCanvas.height = 512;
  const ccCtx = concCanvas.getContext('2d')!;

  const concBumpCanvas = document.createElement('canvas');
  concBumpCanvas.width = 512;
  concBumpCanvas.height = 512;
  const cbCtx = concBumpCanvas.getContext('2d')!;

  ccCtx.fillStyle = '#D5D8DC';
  ccCtx.fillRect(0, 0, 512, 512);
  cbCtx.fillStyle = '#909090';
  cbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8; i++) {
    const y = i * 64;
    const tone = Math.floor(208 + (rand() - 0.5) * 14);
    ccCtx.fillStyle = `rgb(${tone}, ${tone + 1}, ${tone + 2})`;
    ccCtx.fillRect(0, y, 512, 62);
    ccCtx.fillStyle = 'rgba(110, 116, 124, 0.28)';
    ccCtx.fillRect(0, y + 62, 512, 2);

    cbCtx.fillStyle = '#A8A8A8';
    cbCtx.fillRect(0, y, 512, 62);
    cbCtx.fillStyle = '#555555';
    cbCtx.fillRect(0, y + 62, 512, 2);
  }
  for (let i = 0; i < 900; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const s = 1 + rand() * 2;
    ccCtx.fillStyle =
      rand() > 0.5 ? 'rgba(85, 90, 96, 0.08)' : 'rgba(255, 255, 255, 0.1)';
    ccCtx.fillRect(px, py, s, s);
  }
  // Formwork tie holes
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const hx = 64 + col * 128;
      const hy = 32 + row * 128;
      ccCtx.fillStyle = 'rgba(95, 100, 108, 0.42)';
      ccCtx.beginPath();
      ccCtx.arc(hx, hy, 3.2, 0, Math.PI * 2);
      ccCtx.fill();
    }
  }

  // 3. Douglas Fir Vertical Cladding Timber (Albedo + Bump)
  const timbCanvas = document.createElement('canvas');
  timbCanvas.width = 512;
  timbCanvas.height = 512;
  const tcCtx = timbCanvas.getContext('2d')!;

  const timbBumpCanvas = document.createElement('canvas');
  timbBumpCanvas.width = 512;
  timbBumpCanvas.height = 512;
  const tbCtx = timbBumpCanvas.getContext('2d')!;

  const planks = 16;
  const plankW = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const px = p * plankW;
    const rVal = Math.floor(194 + (rand() - 0.5) * 24);
    const gVal = Math.floor(150 + (rand() - 0.5) * 20);
    const bVal = Math.floor(104 + (rand() - 0.5) * 16);
    tcCtx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;
    tcCtx.fillRect(px + 1, 0, plankW - 2, 512);

    // Shadow groove between cladding boards
    tcCtx.fillStyle = '#5E4630';
    tcCtx.fillRect(px, 0, 2, 512);

    // Subtle vertical wood grain lines
    for (let l = 0; l < 10; l++) {
      const lx = px + 3 + rand() * (plankW - 5);
      tcCtx.fillStyle =
        rand() > 0.5 ? 'rgba(110, 74, 42, 0.14)' : 'rgba(235, 205, 165, 0.12)';
      tcCtx.fillRect(lx, 0, 1.2, 512);
    }

    tbCtx.fillStyle = '#B8B8B8';
    tbCtx.fillRect(px + 2, 0, plankW - 2, 512);
    tbCtx.fillStyle = '#303030';
    tbCtx.fillRect(px, 0, 2, 512);
  }

  // 4. Wood-Fiber Insulation Texture
  const insCanvas = document.createElement('canvas');
  insCanvas.width = 256;
  insCanvas.height = 256;
  const icCtx = insCanvas.getContext('2d')!;
  icCtx.fillStyle = '#9B7B52';
  icCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 4 + rand() * 10;
    const ang = rand() * Math.PI;
    icCtx.strokeStyle =
      rand() > 0.5 ? 'rgba(115, 86, 52, 0.35)' : 'rgba(210, 178, 130, 0.32)';
    icCtx.lineWidth = 1;
    icCtx.beginPath();
    icCtx.moveTo(x, y);
    icCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    icCtx.stroke();
  }

  // 5. Standing-Seam Quartz Zinc Roof (Albedo + Bump)
  const zincCanvas = document.createElement('canvas');
  zincCanvas.width = 512;
  zincCanvas.height = 512;
  const zcCtx = zincCanvas.getContext('2d')!;

  const zincBumpCanvas = document.createElement('canvas');
  zincBumpCanvas.width = 512;
  zincBumpCanvas.height = 512;
  const zbCtx = zincBumpCanvas.getContext('2d')!;

  zcCtx.fillStyle = '#4B525C';
  zcCtx.fillRect(0, 0, 512, 512);
  zbCtx.fillStyle = '#808080';
  zbCtx.fillRect(0, 0, 512, 512);

  const seams = 12;
  const seamW = 512 / seams;
  for (let s = 0; s < seams; s++) {
    const sx = s * seamW;
    const delta = Math.floor((rand() - 0.5) * 10);
    zcCtx.fillStyle = `rgb(${74 + delta}, ${81 + delta}, ${91 + delta})`;
    zcCtx.fillRect(sx + 4, 0, seamW - 4, 512);
    // Standing seam highlight & shadow
    zcCtx.fillStyle = '#6B7482';
    zcCtx.fillRect(sx, 0, 2, 512);
    zcCtx.fillStyle = '#2A2F36';
    zcCtx.fillRect(sx + 2, 0, 2, 512);

    zbCtx.fillStyle = '#E8E8E8';
    zbCtx.fillRect(sx, 0, 3, 512);
    zbCtx.fillStyle = '#404040';
    zbCtx.fillRect(sx + 3, 0, 2, 512);
  }

  // 6. Architectural Site Plinth Grid
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 512;
  gridCanvas.height = 512;
  const gcCtx = gridCanvas.getContext('2d')!;
  gcCtx.fillStyle = '#E4E6E9';
  gcCtx.fillRect(0, 0, 512, 512);

  gcCtx.strokeStyle = 'rgba(100, 110, 124, 0.14)';
  gcCtx.lineWidth = 1;
  for (let i = 0; i <= 16; i++) {
    const pos = i * 32;
    gcCtx.beginPath();
    gcCtx.moveTo(pos, 0);
    gcCtx.lineTo(pos, 512);
    gcCtx.stroke();
    gcCtx.beginPath();
    gcCtx.moveTo(0, pos);
    gcCtx.lineTo(512, pos);
    gcCtx.stroke();
  }
  gcCtx.strokeStyle = 'rgba(72, 82, 96, 0.24)';
  gcCtx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    const pos = i * 128;
    gcCtx.beginPath();
    gcCtx.moveTo(pos, 0);
    gcCtx.lineTo(pos, 512);
    gcCtx.stroke();
    gcCtx.beginPath();
    gcCtx.moveTo(0, pos);
    gcCtx.lineTo(512, pos);
    gcCtx.stroke();
  }

  // 7. Radial Contact Shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
  grad.addColorStop(0, 'rgba(14, 18, 24, 0.45)');
  grad.addColorStop(0.65, 'rgba(14, 18, 24, 0.2)');
  grad.addColorStop(1, 'rgba(14, 18, 24, 0.0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);

  const limestoneMap = finalizeTexture(stoneColorCanvas, true, aniso, 2, 1.5);
  const limestoneBump = finalizeTexture(stoneBumpCanvas, false, aniso, 2, 1.5);
  const concreteMap = finalizeTexture(concCanvas, true, aniso, 2, 2);
  const concreteBump = finalizeTexture(concBumpCanvas, false, aniso, 2, 2);
  const timberMap = finalizeTexture(timbCanvas, true, aniso, 2, 1);
  const timberBump = finalizeTexture(timbBumpCanvas, false, aniso, 2, 1);
  const insulationMap = finalizeTexture(insCanvas, true, aniso, 2, 2);
  const zincMap = finalizeTexture(zincCanvas, true, aniso, 2, 1.5);
  const zincBump = finalizeTexture(zincBumpCanvas, false, aniso, 2, 1.5);
  const plinthGridMap = finalizeTexture(gridCanvas, true, aniso, 3, 2.5);
  const contactShadowMap = finalizeTexture(shadowCanvas, true, aniso, 1, 1);
  contactShadowMap.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    limestoneMap,
    limestoneBump,
    concreteMap,
    concreteBump,
    timberMap,
    timberBump,
    insulationMap,
    zincMap,
    zincBump,
    plinthGridMap,
    contactShadowMap,
    dispose: () => {
      limestoneMap.dispose();
      limestoneBump.dispose();
      concreteMap.dispose();
      concreteBump.dispose();
      timberMap.dispose();
      timberBump.dispose();
      insulationMap.dispose();
      zincMap.dispose();
      zincBump.dispose();
      plinthGridMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
