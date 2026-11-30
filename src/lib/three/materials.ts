"use client";

import * as THREE from "three";

export interface ArchPbrTextures {
  oakDiffuse: THREE.CanvasTexture;
  oakBump: THREE.CanvasTexture;
  walnutDiffuse: THREE.CanvasTexture;
  calacattaDiffuse: THREE.CanvasTexture;
  neroMarbleDiffuse: THREE.CanvasTexture;
  travertineDiffuse: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  boucleFabric: THREE.CanvasTexture;
  patternedRug: THREE.CanvasTexture;
  creamRug: THREE.CanvasTexture;
  courtyardPaverDiffuse: THREE.CanvasTexture;
  courtyardPaverBump: THREE.CanvasTexture;
  teakDeckDiffuse: THREE.CanvasTexture;
  facadeStoneDiffuse: THREE.CanvasTexture;
  facadeStoneBump: THREE.CanvasTexture;
  curtainWallDiffuse: THREE.CanvasTexture;
  curtainWallEmissive: THREE.CanvasTexture;
  artWarm: THREE.CanvasTexture;
  artHorizon: THREE.CanvasTexture;
  poolCaustics: THREE.CanvasTexture;
}

declare global {
  var __elrArchTextures: ArchPbrTextures | undefined;
}

function seededNoise(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function generateOakTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(101);
  const [diffCanvas, dctx] = makeCanvas(512, 512);
  const [bumpCanvas, bctx] = makeCanvas(512, 512);

  dctx.fillStyle = "#c9a87c";
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#c8c8c8";
  bctx.fillRect(0, 0, 512, 512);

  const plankRows = 8;
  const plankH = 512 / plankRows;

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const offset = (r % 2 === 0 ? 0.35 : 0.72) * 512;
    const joints = [0, offset, 512];
    for (let j = 0; j < joints.length - 1; j++) {
      const x0 = joints[j];
      const w = joints[j + 1] - x0;
      const baseTone = Math.floor((rand() - 0.5) * 18);
      dctx.fillStyle = `rgb(${205 + baseTone}, ${172 + baseTone}, ${130 + Math.floor(baseTone * 0.8)})`;
      dctx.fillRect(x0 + 1, y + 1, w - 2, plankH - 2);

      // Fine wood grain fibers
      for (let g = 0; g < 26; g++) {
        const gy = y + 2 + rand() * (plankH - 4);
        dctx.strokeStyle =
          rand() > 0.4 ? "rgba(135, 95, 52, 0.14)" : "rgba(235, 208, 170, 0.15)";
        dctx.lineWidth = 0.8 + rand() * 1.4;
        dctx.beginPath();
        dctx.moveTo(x0 + 2, gy);
        dctx.bezierCurveTo(
          x0 + w * 0.33,
          gy + (rand() - 0.5) * 3,
          x0 + w * 0.66,
          gy + (rand() - 0.5) * 3,
          x0 + w - 2,
          gy
        );
        dctx.stroke();

        bctx.strokeStyle = "rgba(165, 165, 165, 0.25)";
        bctx.lineWidth = 1;
        bctx.beginPath();
        bctx.moveTo(x0 + 2, gy);
        bctx.lineTo(x0 + w - 2, gy);
        bctx.stroke();
      }
    }
    // Plank bevel seams
    dctx.fillStyle = "rgba(75, 52, 30, 0.42)";
    dctx.fillRect(0, y, 512, 2);
    dctx.fillRect(offset, y, 2, plankH);

    bctx.fillStyle = "#363636";
    bctx.fillRect(0, y, 512, 2);
    bctx.fillRect(offset, y, 2, plankH);
  }

  return [toTexture(diffCanvas, 2, 2, true), toTexture(bumpCanvas, 2, 2, false)];
}

function generateWalnutTexture(): THREE.CanvasTexture {
  const rand = seededNoise(204);
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#7a5332";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = rand() * 512;
    ctx.strokeStyle = rand() > 0.5 ? "rgba(44, 26, 12, 0.24)" : "rgba(148, 106, 68, 0.18)";
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (rand() - 0.5) * 8, 340, y + (rand() - 0.5) * 8, 512, y);
    ctx.stroke();
  }
  return toTexture(c, 1, 1, true);
}

function generateMarbleTexture(dark: boolean): THREE.CanvasTexture {
  const rand = seededNoise(dark ? 309 : 312);
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = dark ? "#191c22" : "#f3ede4";
  ctx.fillRect(0, 0, 512, 512);

  // Clouding
  for (let i = 0; i < 40; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 35 + rand() * 100;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, dark ? "rgba(55,62,74,0.18)" : "rgba(218,205,186,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Organic mineral veins
  for (let v = 0; v < 22; v++) {
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.strokeStyle = dark
      ? rand() > 0.35
        ? "rgba(225, 228, 234, 0.42)"
        : "rgba(217, 185, 124, 0.26)"
      : "rgba(164, 148, 128, 0.28)";
    ctx.lineWidth = 0.6 + rand() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let step = 0; step < 12; step++) {
      x += (rand() - 0.3) * 58;
      y += (rand() - 0.4) * 55;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return toTexture(c, 2, 2, true);
}

function generateTravertineTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(410);
  const [dc, dctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);

  dctx.fillStyle = "#e4d8c7";
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#dcdcdc";
  bctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const step = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let col = 0; col < tiles; col++) {
      const shade = Math.floor((rand() - 0.5) * 10);
      dctx.fillStyle = `rgb(${232 + shade}, ${220 + shade}, ${202 + shade})`;
      dctx.fillRect(col * step + 2, r * step + 2, step - 4, step - 4);
      // subtle linear stone bedding
      for (let k = 0; k < 10; k++) {
        const y = r * step + rand() * step;
        dctx.fillStyle = "rgba(175, 155, 128, 0.14)";
        dctx.fillRect(col * step + 3, y, step - 6, 1.5);
      }
    }
    dctx.fillStyle = "rgba(148, 134, 114, 0.45)";
    dctx.fillRect(0, r * step, 512, 2);
    dctx.fillRect(r * step, 0, 2, 512);

    bctx.fillStyle = "#525252";
    bctx.fillRect(0, r * step, 512, 2);
    bctx.fillRect(r * step, 0, 2, 512);
  }
  return [toTexture(dc, 2, 2, true), toTexture(bc, 2, 2, false)];
}

function generateBoucleAndRugs(): [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(505);
  // Boucle upholstery weave
  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = "#efe8dc";
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    bctx.fillStyle = rand() > 0.5 ? "rgba(255,252,246,0.55)" : "rgba(195,180,158,0.28)";
    bctx.fillRect(x, y, 2, 2);
  }

  // Geometric Dark Diamond Architectural Rug (matching reference photo 1)
  const [prc, prctx] = makeCanvas(512, 512);
  prctx.fillStyle = "#2b2f38";
  prctx.fillRect(0, 0, 512, 512);
  prctx.strokeStyle = "#dfd7ca";
  prctx.lineWidth = 4;
  const cell = 64;
  for (let y = -cell; y <= 512 + cell; y += cell) {
    for (let x = -cell; x <= 512 + cell; x += cell) {
      prctx.beginPath();
      prctx.moveTo(x, y - cell * 0.45);
      prctx.lineTo(x + cell * 0.45, y);
      prctx.lineTo(x, y + cell * 0.45);
      prctx.lineTo(x - cell * 0.45, y);
      prctx.closePath();
      prctx.stroke();
    }
  }

  // Soft Textured Cream Living Rug (matching reference photo 2)
  const [crc, crctx] = makeCanvas(512, 512);
  crctx.fillStyle = "#ded5c8";
  crctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 6) {
    crctx.fillStyle = y % 12 === 0 ? "rgba(255,252,248,0.3)" : "rgba(182,168,148,0.18)";
    crctx.fillRect(0, y, 512, 3);
  }
  crctx.strokeStyle = "rgba(130, 118, 102, 0.25)";
  crctx.lineWidth = 10;
  crctx.strokeRect(18, 18, 476, 476);

  return [
    toTexture(bc, 3, 3, true),
    toTexture(prc, 1, 1, true),
    toTexture(crc, 1, 1, true),
  ];
}

function generateCourtyardPavers(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(612);
  const [dc, dctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);

  dctx.fillStyle = "#626770";
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#4a4a4a";
  bctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isBorder = r === 0 || c === 0;
      const tone = isBorder ? 132 : 98 + Math.floor(rand() * 24);
      dctx.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 6})`;
      dctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      bctx.fillStyle = "#c8c8c8";
      bctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
      // speckled granite grain
      for (let s = 0; s < 16; s++) {
        dctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(20,24,30,0.18)";
        dctx.fillRect(c * cw + 3 + rand() * (cw - 6), r * ch + 3 + rand() * (ch - 6), 2, 2);
      }
    }
  }
  return [toTexture(dc, 3, 3, true), toTexture(bc, 3, 3, false)];
}

function generateTeakDeck(): THREE.CanvasTexture {
  const rand = seededNoise(701);
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#9c744e";
  ctx.fillRect(0, 0, 512, 512);
  const slats = 12;
  const h = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const shade = Math.floor((rand() - 0.5) * 14);
    ctx.fillStyle = `rgb(${162 + shade}, ${122 + shade}, ${82 + shade})`;
    ctx.fillRect(0, i * h + 2, 512, h - 3);
    ctx.fillStyle = "#3f2c1b";
    ctx.fillRect(0, i * h, 512, 2);
  }
  return toTexture(c, 2, 2, true);
}

function generateFacadeStone(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(802);
  const [dc, dctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  dctx.fillStyle = "#ece6dd";
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "#5a5a5a";
  bctx.fillRect(0, 0, 512, 512);

  const courses = 12;
  const ch = 512 / courses;
  for (let r = 0; r < courses; r++) {
    const y = r * ch;
    const cols = 4;
    const cw = 512 / cols;
    const shift = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + shift;
      const v = Math.floor((rand() - 0.5) * 14);
      dctx.fillStyle = `rgb(${232 + v}, ${226 + v}, ${216 + v})`;
      dctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      bctx.fillStyle = "#c4c4c4";
      bctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    }
  }
  return [toTexture(dc, 2, 2, true), toTexture(bc, 2, 2, false)];
}

function generateCurtainWall(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const rand = seededNoise(903);
  const [dc, dctx] = makeCanvas(512, 256);
  const [ec, ectx] = makeCanvas(512, 256);

  dctx.fillStyle = "#17253d";
  dctx.fillRect(0, 0, 512, 256);
  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, 512, 256);

  const cols = 12;
  const rows = 2;
  const cw = 512 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 3;
      const y = r * ch + 4;
      const w = cw - 6;
      const h = ch - 8;
      const lit = rand() > 0.42;

      const grad = dctx.createLinearGradient(x, y, x, y + h);
      if (lit) {
        grad.addColorStop(0, "#ffd89c");
        grad.addColorStop(0.55, "#c5985b");
        grad.addColorStop(1, "#39485e");
      } else {
        grad.addColorStop(0, "#243b5e");
        grad.addColorStop(0.5, "#152339");
        grad.addColorStop(1, "#0d1626");
      }
      dctx.fillStyle = grad;
      dctx.fillRect(x, y, w, h);

      if (lit) {
        const egrad = ectx.createLinearGradient(x, y, x, y + h);
        egrad.addColorStop(0, "#ffcf82");
        egrad.addColorStop(0.65, "#9c6d32");
        egrad.addColorStop(1, "#1a130b");
        ectx.fillStyle = egrad;
        ectx.fillRect(x, y, w, h);
      }
    }
  }
  return [toTexture(dc, 1, 1, true), toTexture(ec, 1, 1, true)];
}

function generateArtworkAndWater(): [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture] {
  // Warm Gold Abstract Art
  const [ac1, actx1] = makeCanvas(256, 256);
  const g1 = actx1.createLinearGradient(0, 0, 256, 256);
  g1.addColorStop(0, "#efe8dc");
  g1.addColorStop(0.5, "#b78e59");
  g1.addColorStop(1, "#292f3b");
  actx1.fillStyle = g1;
  actx1.fillRect(0, 0, 256, 256);
  actx1.fillStyle = "rgba(255,245,220,0.45)";
  actx1.beginPath();
  actx1.arc(140, 110, 62, 0, Math.PI * 2);
  actx1.fill();

  // Moody Horizon Mountain Art (matches reference bedroom & dining art)
  const [ac2, actx2] = makeCanvas(256, 160);
  const g2 = actx2.createLinearGradient(0, 0, 0, 160);
  g2.addColorStop(0, "#d7dce4");
  g2.addColorStop(0.55, "#8793a4");
  g2.addColorStop(0.65, "#333945");
  g2.addColorStop(1, "#1e222a");
  actx2.fillStyle = g2;
  actx2.fillRect(0, 0, 256, 160);
  actx2.fillStyle = "#262b34";
  actx2.beginPath();
  actx2.moveTo(0, 130);
  actx2.lineTo(75, 72);
  actx2.lineTo(145, 110);
  actx2.lineTo(210, 64);
  actx2.lineTo(256, 115);
  actx2.lineTo(256, 160);
  actx2.lineTo(0, 160);
  actx2.fill();

  // Pool Caustic Water Texture
  const rand = seededNoise(999);
  const [wc, wctx] = makeCanvas(256, 256);
  wctx.fillStyle = "#1c809e";
  wctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 10 + rand() * 26;
    const rg = wctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, "rgba(130, 232, 248, 0.42)");
    rg.addColorStop(1, "rgba(28, 128, 158, 0)");
    wctx.fillStyle = rg;
    wctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  return [
    toTexture(ac1, 1, 1, true),
    toTexture(ac2, 1, 1, true),
    toTexture(wc, 2, 1, true),
  ];
}

export function getArchPbrTextures(): ArchPbrTextures | null {
  if (typeof document === "undefined") return null;
  if (globalThis.__elrArchTextures) return globalThis.__elrArchTextures;

  const [oakDiffuse, oakBump] = generateOakTextures();
  const walnutDiffuse = generateWalnutTexture();
  const calacattaDiffuse = generateMarbleTexture(false);
  const neroMarbleDiffuse = generateMarbleTexture(true);
  const [travertineDiffuse, travertineBump] = generateTravertineTextures();
  const [boucleFabric, patternedRug, creamRug] = generateBoucleAndRugs();
  const [courtyardPaverDiffuse, courtyardPaverBump] = generateCourtyardPavers();
  const teakDeckDiffuse = generateTeakDeck();
  const [facadeStoneDiffuse, facadeStoneBump] = generateFacadeStone();
  const [curtainWallDiffuse, curtainWallEmissive] = generateCurtainWall();
  const [artWarm, artHorizon, poolCaustics] = generateArtworkAndWater();

  globalThis.__elrArchTextures = {
    oakDiffuse,
    oakBump,
    walnutDiffuse,
    calacattaDiffuse,
    neroMarbleDiffuse,
    travertineDiffuse,
    travertineBump,
    boucleFabric,
    patternedRug,
    creamRug,
    courtyardPaverDiffuse,
    courtyardPaverBump,
    teakDeckDiffuse,
    facadeStoneDiffuse,
    facadeStoneBump,
    curtainWallDiffuse,
    curtainWallEmissive,
    artWarm,
    artHorizon,
    poolCaustics,
  };

  return globalThis.__elrArchTextures;
}
