import * as THREE from 'three';

export interface ProceduralTextures {
  sandwich: THREE.CanvasTexture;
  oakTamba: THREE.CanvasTexture;
  frostedBand: THREE.CanvasTexture;
  oakFloor: THREE.CanvasTexture;
  grayTile: THREE.CanvasTexture;
  lightTile: THREE.CanvasTexture;
  screenUI: THREE.CanvasTexture;
  vcGridUI: THREE.CanvasTexture;
  presentationUI: THREE.CanvasTexture;
  carpetTile: THREE.CanvasTexture;
  chevronWood: THREE.CanvasTexture;
  terrazzoLight: THREE.CanvasTexture;
  hdCafeBrand: THREE.CanvasTexture;
  wovenRug: THREE.CanvasTexture;
  galleryArt1: THREE.CanvasTexture;
  galleryArt2: THREE.CanvasTexture;
  concreteFormwork: THREE.CanvasTexture;
  travertineVein: THREE.CanvasTexture;
  herringboneParquet: THREE.CanvasTexture;
  brushedTitanium: THREE.CanvasTexture;
  smartKioskUI: THREE.CanvasTexture;
  smartKioskPortraitUI: THREE.CanvasTexture;
  whiteboardDiagram: THREE.CanvasTexture;
  cafeMenuBoard: THREE.CanvasTexture;
  biophilicWallTex: THREE.CanvasTexture;
  samsungIdentityTex: THREE.CanvasTexture;
  teakDeck: THREE.CanvasTexture;
  ashPlank: THREE.CanvasTexture;
  limewashPlaster: THREE.CanvasTexture;
  loftBrick: THREE.CanvasTexture;
  microCement: THREE.CanvasTexture;
  verdeMarble: THREE.CanvasTexture;
  porcelainTile: THREE.CanvasTexture;
  carpetTwoTone: THREE.CanvasTexture;
  graniteHoned: THREE.CanvasTexture;
  softCellFabric: THREE.CanvasTexture;
  artificialTurf: THREE.CanvasTexture;
  hairlineSteel: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  }
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates all 100% procedural architectural surface and screen textures.
 * Fixes the original broken comment / missing c1 canvas / omitted screenUI bugs.
 */
export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 4));

  // 1. Sandwich panel texture (industrial vertical micro-ribbed composite panel)
  const c1 = document.createElement('canvas');
  c1.width = 256;
  c1.height = 256;
  const g1 = c1.getContext('2d')!;
  g1.fillStyle = '#e6ebe0';
  g1.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    g1.fillStyle = 'rgba(100, 116, 139, 0.16)';
    g1.fillRect(x, 0, 2, 256);
    g1.fillStyle = 'rgba(255, 255, 255, 0.35)';
    g1.fillRect(x + 2, 0, 2, 256);
  }
  g1.fillStyle = 'rgba(71, 85, 105, 0.12)';
  g1.fillRect(0, 126, 256, 3);
  const sandwich = finalizeTexture(c1, anisotropy, 8, 1);

  // 2. Oak Tamba-board vertical architectural slats (After mode feature walls)
  const c2 = document.createElement('canvas');
  c2.width = 256;
  c2.height = 256;
  const g2 = c2.getContext('2d')!;
  g2.fillStyle = '#1c1917';
  g2.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    const gr = g2.createLinearGradient(x, 0, x + 12, 0);
    gr.addColorStop(0, '#9e6d42');
    gr.addColorStop(0.5, '#cc9a6b');
    gr.addColorStop(1, '#855832');
    g2.fillStyle = gr;
    g2.fillRect(x + 2, 0, 11, 256);
  }
  const oakTamba = finalizeTexture(c2, anisotropy, 5, 1);

  // 3. Frosted gradient architectural glass band (FL+0.90m ~ 1.70m etched privacy gradient)
  const c3 = document.createElement('canvas');
  c3.width = 64;
  c3.height = 256;
  const g3 = c3.getContext('2d')!;
  const gr3 = g3.createLinearGradient(0, 0, 0, 256);
  gr3.addColorStop(0.0, 'rgba(224,242,254,0.0)');
  gr3.addColorStop(0.14, 'rgba(224,242,254,0.10)');
  gr3.addColorStop(0.26, 'rgba(255,255,255,0.78)');
  gr3.addColorStop(0.5, 'rgba(255,255,255,0.78)');
  gr3.addColorStop(0.74, 'rgba(255,255,255,0.78)');
  gr3.addColorStop(0.86, 'rgba(224,242,254,0.10)');
  gr3.addColorStop(1.0, 'rgba(224,242,254,0.0)');
  g3.fillStyle = gr3;
  g3.fillRect(0, 0, 64, 256);
  // Subtle sandblasted horizontal micro-etching texture within the center privacy band
  for (let y = 52; y < 204; y += 3) {
    g3.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(210,228,242,0.08)';
    g3.fillRect(0, y, 64, 1);
  }
  const frostedBand = finalizeTexture(c3, anisotropy, 1, 1);

  // 4. Staggered Scandinavian wide-plank European oak flooring (fine woodgrain + bevel plank joints)
  const c4 = document.createElement('canvas');
  c4.width = 512;
  c4.height = 512;
  const g4 = c4.getContext('2d')!;
  const oakTones = ['#cfa97e', '#c59c70', '#d5b288', '#be9568', '#cca57a'];
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y0 = row * plankH;
    const offset = (row % 2) * 180 + ((row * 73) % 90);
    for (let seg = -1; seg <= 2; seg++) {
      const x0 = seg * 256 + (offset % 256) - 256;
      const tone = oakTones[(row * 3 + seg + 10) % oakTones.length];
      g4.fillStyle = tone;
      g4.fillRect(x0, y0, 256, plankH);
      // Fine natural woodgrain fibers
      for (let f = 0; f < 16; f++) {
        g4.fillStyle = f % 2 === 0 ? 'rgba(92,62,34,0.065)' : 'rgba(255,244,228,0.08)';
        g4.fillRect(x0, y0 + ((f * 7 + row * 3) % plankH), 256, 2);
      }
      // Subtle plank bevel border
      g4.strokeStyle = 'rgba(78,52,28,0.28)';
      g4.lineWidth = 1.5;
      g4.strokeRect(x0 + 0.5, y0 + 0.5, 255, plankH - 1);
    }
  }
  const oakFloor = finalizeTexture(c4, anisotropy, 3, 12);

  // 5. Dark grey vinyl tile (Before mode existing floor)
  const c5 = document.createElement('canvas');
  c5.width = 128;
  c5.height = 128;
  const g5 = c5.getContext('2d')!;
  g5.fillStyle = '#6b7280';
  g5.fillRect(0, 0, 128, 128);
  g5.fillStyle = '#64748b';
  g5.fillRect(0, 0, 64, 64);
  g5.fillRect(64, 64, 64, 64);
  g5.strokeStyle = 'rgba(30,41,59,0.28)';
  g5.lineWidth = 2;
  g5.strokeRect(0, 0, 64, 64);
  g5.strokeRect(64, 64, 64, 64);
  const grayTile = finalizeTexture(c5, anisotropy, 18, 42);

  // 6. Large-format architectural limestone porcelain slab floor (soft mineral clouding + hairline grout)
  const c6 = document.createElement('canvas');
  c6.width = 256;
  c6.height = 256;
  const g6 = c6.getContext('2d')!;
  g6.fillStyle = '#eaedf0';
  g6.fillRect(0, 0, 256, 256);
  // Subtle limestone mineral cloud patches & delicate veining
  for (let i = 0; i < 180; i++) {
    const cx = (i * 83) % 256;
    const cy = (i * 149 + Math.floor(i / 6) * 29) % 256;
    const rw = 16 + (i % 34);
    const rh = 10 + (i % 20);
    g6.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(148,163,184,0.08)';
    g6.fillRect(cx, cy, rw, rh);
  }
  g6.strokeStyle = 'rgba(148,163,184,0.24)';
  g6.lineWidth = 1.2;
  g6.strokeRect(0.5, 0.5, 127, 127);
  g6.strokeRect(128.5, 0.5, 127, 127);
  g6.strokeRect(0.5, 128.5, 127, 127);
  g6.strokeRect(128.5, 128.5, 127, 127);
  const lightTile = finalizeTexture(c6, anisotropy, 12, 28);

  // 7. Monitor screen UI texture (crisp modern workstation IDE / CAD / dashboard interface)
  const c7 = document.createElement('canvas');
  c7.width = 256;
  c7.height = 160;
  const g7 = c7.getContext('2d')!;
  g7.fillStyle = '#0b1120';
  g7.fillRect(0, 0, 256, 160);
  // Top window header
  g7.fillStyle = '#1e293b';
  g7.fillRect(0, 0, 256, 18);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((dotCol, idx) => {
    g7.fillStyle = dotCol;
    g7.beginPath();
    g7.arc(10 + idx * 9, 9, 2.5, 0, Math.PI * 2);
    g7.fill();
  });
  // Left sidebar
  g7.fillStyle = '#111827';
  g7.fillRect(0, 18, 44, 130);
  for (let i = 0; i < 6; i++) {
    g7.fillStyle = i === 1 ? '#38bdf8' : '#334155';
    g7.fillRect(8, 28 + i * 16, 28, 7);
  }
  // Main center CAD / Analytics viewport
  g7.fillStyle = '#f8fafc';
  g7.fillRect(50, 24, 128, 86);
  g7.fillStyle = '#0284c7';
  g7.fillRect(56, 30, 56, 8);
  g7.fillStyle = '#e2e8f0';
  g7.fillRect(56, 44, 116, 26);
  // Mini chart bars
  ['#38bdf8', '#10b981', '#6366f1', '#0ea5e9', '#14b8a6'].forEach((bc, bi) => {
    const bh = 14 + ((bi * 9) % 24);
    g7.fillStyle = bc;
    g7.fillRect(60 + bi * 22, 102 - bh, 14, bh);
  });
  // Right inspector / chat panel
  g7.fillStyle = '#1e293b';
  g7.fillRect(184, 24, 66, 118);
  for (let r = 0; r < 7; r++) {
    g7.fillStyle = r % 2 === 0 ? '#475569' : '#334155';
    g7.fillRect(190, 32 + r * 14, 54 - (r % 3) * 10, 6);
  }
  // Bottom status bar & dock
  g7.fillStyle = '#1e293b';
  g7.fillRect(50, 116, 128, 26);
  g7.fillStyle = '#38bdf8';
  g7.fillRect(56, 124, 48, 8);
  g7.fillStyle = '#10b981';
  g7.fillRect(112, 124, 58, 8);
  const screenUI = finalizeTexture(c7, anisotropy, 1, 1);

  // 8. Woven carpet tile texture (상생·동반 담당실)
  const c8 = document.createElement('canvas');
  c8.width = 128;
  c8.height = 128;
  const g8 = c8.getContext('2d')!;
  g8.fillStyle = '#5c6672';
  g8.fillRect(0, 0, 128, 128);
  g8.strokeStyle = 'rgba(15,23,42,0.22)';
  g8.lineWidth = 1.5;
  for (let i = 0; i < 128; i += 8) {
    g8.beginPath();
    g8.moveTo(i, 0);
    g8.lineTo(i, 128);
    g8.stroke();
  }
  g8.strokeStyle = 'rgba(241,245,249,0.08)';
  g8.strokeRect(1, 1, 62, 62);
  g8.strokeRect(65, 65, 62, 62);
  const carpetTile = finalizeTexture(c8, anisotropy, 8, 6);

  // 9. Diagonal Chevron Oak Wood Slat Feature Wall (matches user's HD Cafe reference photos!)
  const c9 = document.createElement('canvas');
  c9.width = 512;
  c9.height = 512;
  const g9 = c9.getContext('2d')!;
  g9.fillStyle = '#f5f5f4';
  g9.fillRect(0, 0, 512, 512);
  // Left bay (0..256): diagonal slats leaning / ; Right bay (256..512): diagonal slats leaning \
  g9.lineWidth = 10;
  g9.strokeStyle = '#a47e5c';
  for (let d = -512; d <= 512; d += 26) {
    g9.save();
    g9.beginPath();
    g9.rect(4, 4, 248, 504);
    g9.clip();
    g9.beginPath();
    g9.moveTo(0, d + 256);
    g9.lineTo(256, d);
    g9.stroke();
    g9.restore();

    g9.save();
    g9.beginPath();
    g9.rect(260, 4, 248, 504);
    g9.clip();
    g9.beginPath();
    g9.moveTo(256, d);
    g9.lineTo(512, d + 256);
    g9.stroke();
    g9.restore();
  }
  // Vertical oak framing mullions between chevron bays
  g9.fillStyle = '#8b6544';
  g9.fillRect(0, 0, 6, 512);
  g9.fillRect(253, 0, 6, 512);
  g9.fillRect(506, 0, 6, 512);
  g9.fillRect(0, 0, 512, 6);
  g9.fillRect(0, 506, 512, 6);
  const chevronWood = finalizeTexture(c9, anisotropy, 3, 1);

  // 10. Authentic Venetian Architectural Terrazzo (creamy pearl matrix + polygonal quartz/amber/slate chips)
  const c10 = document.createElement('canvas');
  c10.width = 256;
  c10.height = 256;
  const g10 = c10.getContext('2d')!;
  g10.fillStyle = '#e6e3dd';
  g10.fillRect(0, 0, 256, 256);
  const flecks = ['#faf9f6', '#c5b8a5', '#8b7e70', '#64748b', '#b89468', '#d6d1c7', '#475569'];
  for (let i = 0; i < 360; i++) {
    const fx = (i * 73) % 256;
    const fy = (i * 137 + Math.floor(i / 7) * 19) % 256;
    const s = 1.8 + (i % 4) * 1.1;
    g10.fillStyle = flecks[i % flecks.length];
    g10.beginPath();
    g10.moveTo(fx, fy);
    g10.lineTo(fx + s, fy + (i % 3) * 0.6);
    g10.lineTo(fx + s * 0.7, fy + s);
    g10.lineTo(fx - s * 0.2, fy + s * 0.8);
    g10.closePath();
    g10.fill();
  }
  g10.strokeStyle = 'rgba(148,163,184,0.18)';
  g10.lineWidth = 1;
  g10.strokeRect(0.5, 0.5, 127, 127);
  g10.strokeRect(128.5, 0.5, 127, 127);
  g10.strokeRect(0.5, 128.5, 127, 127);
  g10.strokeRect(128.5, 128.5, 127, 127);
  const terrazzoLight = finalizeTexture(c10, anisotropy, 6, 6);

  // 11. HD Hyundai Cafe Brand Wall Signboard ("building a comfortable tomorrow" + Navy HD bar)
  const c11 = document.createElement('canvas');
  c11.width = 640;
  c11.height = 400;
  const g11 = c11.getContext('2d')!;
  g11.fillStyle = '#f1f5f9';
  g11.fillRect(0, 0, 640, 400);
  // Subtle wood frame border
  g11.strokeStyle = '#9e7652';
  g11.lineWidth = 12;
  g11.strokeRect(6, 6, 628, 388);
  // Deep navy bottom brand strip
  g11.fillStyle = '#1e2f63';
  g11.fillRect(12, 326, 616, 62);
  // Green triangle accent + HD HYUNDAI SAMHO wordmark
  g11.fillStyle = '#22c55e';
  g11.beginPath();
  g11.moveTo(155, 344);
  g11.lineTo(175, 357);
  g11.lineTo(155, 370);
  g11.closePath();
  g11.fill();
  g11.fillStyle = '#ffffff';
  g11.font = '700 24px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g11.textAlign = 'left';
  g11.fillText('HD HYUNDAI SAMHO · 동반성장 · 상생협력', 186, 365);

  // 3D-style vibrant slogan lettering
  g11.textAlign = 'center';
  g11.font = '800 50px "Plus Jakarta Sans", sans-serif';
  g11.fillStyle = '#2563eb';
  g11.fillText('building a', 320, 126);
  g11.fillStyle = '#65d618';
  g11.fillText('comfortable', 320, 184);
  g11.fillStyle = '#2563eb';
  g11.fillText('tomorrow', 320, 240);
  // Iconic blue curved underline smile
  g11.strokeStyle = '#2563eb';
  g11.lineWidth = 10;
  g11.lineCap = 'round';
  g11.beginPath();
  g11.moveTo(178, 258);
  g11.quadraticCurveTo(320, 286, 462, 258);
  g11.stroke();
  const hdCafeBrand = finalizeTexture(c11, anisotropy, 1, 1);

  // 12. Video Conference 4-Grid UI Texture (for Telepresence / VC Studio OLEDs)
  const c12 = document.createElement('canvas');
  c12.width = 512;
  c12.height = 288;
  const g12 = c12.getContext('2d')!;
  g12.fillStyle = '#090f1d';
  g12.fillRect(0, 0, 512, 288);
  // Top bar
  g12.fillStyle = '#1e293b';
  g12.fillRect(0, 0, 512, 28);
  g12.fillStyle = '#10b981';
  g12.beginPath();
  g12.arc(18, 14, 5, 0, Math.PI * 2);
  g12.fill();
  g12.fillStyle = '#e2e8f0';
  g12.font = '700 13px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g12.fillText('HD HYUNDAI SAMHO · LIVE COLLABORATION', 32, 18);
  // 2x2 Participant Tiles
  const tiles = [
    { x: 14, y: 38, label: '본사 · 동반성장실', bg: '#1e3a5f', accent: '#38bdf8' },
    { x: 262, y: 38, label: '협력사 대표단 (A)', bg: '#1e3a4c', accent: '#34d399' },
    { x: 14, y: 150, label: '상생협력 현장팀', bg: '#273449', accent: '#a78bfa' },
    { x: 262, y: 150, label: '안전·품질 협의체', bg: '#292e42', accent: '#fbbf24' },
  ];
  tiles.forEach((t, tIdx) => {
    g12.fillStyle = t.bg;
    g12.fillRect(t.x, t.y, 236, 102);
    // Subtle office interior window bokeh in video tile background
    g12.fillStyle = 'rgba(255,255,255,0.06)';
    g12.fillRect(t.x + 12, t.y + 10, 42, 62);
    g12.fillRect(t.x + 182, t.y + 10, 42, 62);

    g12.strokeStyle = tIdx === 0 ? '#facc15' : t.accent;
    g12.lineWidth = tIdx === 0 ? 3 : 1.8;
    g12.strokeRect(t.x, t.y, 236, 102);

    // Stylized silhouette head + suit collar + tie/scarf
    g12.fillStyle = 'rgba(226,232,240,0.34)';
    g12.beginPath();
    g12.arc(t.x + 118, t.y + 38, 17, 0, Math.PI * 2);
    g12.fill();
    g12.beginPath();
    g12.ellipse(t.x + 118, t.y + 82, 36, 22, 0, Math.PI, Math.PI * 2);
    g12.fill();
    g12.fillStyle = t.accent;
    g12.beginPath();
    g12.moveTo(t.x + 112, t.y + 62);
    g12.lineTo(t.x + 124, t.y + 62);
    g12.lineTo(t.x + 118, t.y + 76);
    g12.closePath();
    g12.fill();

    // Mic mute / active speaker icon badge
    g12.fillStyle = tIdx === 0 ? '#10b981' : 'rgba(15,23,42,0.8)';
    g12.fillRect(t.x + 208, t.y + 8, 20, 14);
    g12.fillStyle = '#ffffff';
    g12.font = '700 9px "Plus Jakarta Sans", sans-serif';
    g12.fillText(tIdx === 0 ? 'LIVE' : 'HD', t.x + 210, t.y + 18);

    // Bottom nameplate
    g12.fillStyle = 'rgba(9,15,29,0.78)';
    g12.fillRect(t.x + 6, t.y + 76, 134, 20);
    g12.fillStyle = '#f8fafc';
    g12.font = '600 11px "Noto Sans KR", sans-serif';
    g12.fillText(t.label, t.x + 12, t.y + 90);
  });
  // Bottom control bar
  g12.fillStyle = '#0f172a';
  g12.fillRect(0, 258, 512, 30);
  ['#334155', '#334155', '#10b981', '#ef4444'].forEach((c, idx) => {
    g12.fillStyle = c;
    g12.fillRect(184 + idx * 38, 265, 28, 16);
  });
  const vcGridUI = finalizeTexture(c12, anisotropy, 1, 1);

  // 13. Conference Presentation Dashboard UI Texture (for Grand Hall & Meeting Room OLEDs)
  const c13 = document.createElement('canvas');
  c13.width = 512;
  c13.height = 288;
  const g13 = c13.getContext('2d')!;
  g13.fillStyle = '#0c1527';
  g13.fillRect(0, 0, 512, 288);
  g13.fillStyle = '#1e3a8a';
  g13.fillRect(0, 0, 512, 46);
  g13.fillStyle = '#22c55e';
  g13.fillRect(0, 42, 512, 4);
  g13.fillStyle = '#ffffff';
  g13.font = '700 18px "Noto Sans KR", "Plus Jakarta Sans", sans-serif';
  g13.fillText('HD현대삼호 동반성장 · 상생협력 정기 협의회', 20, 29);
  // Left chart panel with subtle horizontal grid + trend line
  g13.fillStyle = '#162036';
  g13.fillRect(20, 62, 290, 206);
  g13.strokeStyle = 'rgba(148,163,184,0.16)';
  g13.lineWidth = 1;
  [104, 144, 184, 224].forEach((gy) => {
    g13.beginPath();
    g13.moveTo(32, gy);
    g13.lineTo(298, gy);
    g13.stroke();
  });
  const barColors = ['#38bdf8', '#10b981', '#38bdf8', '#10b981', '#6366f1', '#22c55e'];
  const barHeights = [72, 108, 94, 134, 122, 152];
  barHeights.forEach((bh, i) => {
    g13.fillStyle = barColors[i];
    g13.fillRect(42 + i * 42, 240 - bh, 26, bh);
  });
  // Overlaid glowing trend curve
  g13.strokeStyle = '#fbbf24';
  g13.lineWidth = 2.5;
  g13.beginPath();
  barHeights.forEach((bh, i) => {
    const px = 55 + i * 42;
    const py = 232 - bh;
    if (i === 0) g13.moveTo(px, py);
    else g13.lineTo(px, py);
  });
  g13.stroke();
  // Right KPI cards
  const kpis = [
    { y: 62, title: '협력사 상생 지수', val: '96.4%', color: '#34d399' },
    { y: 134, title: '안전·품질 협업 과제', val: '42 건', color: '#38bdf8' },
    { y: 206, title: '공동 근로복지 지원', val: '100%', color: '#fbbf24' },
  ];
  kpis.forEach((k) => {
    g13.fillStyle = '#162036';
    g13.fillRect(326, k.y, 166, 60);
    g13.fillStyle = k.color;
    g13.fillRect(326, k.y, 4, 60);
    g13.fillStyle = '#94a3b8';
    g13.font = '600 11px "Noto Sans KR", sans-serif';
    g13.fillText(k.title, 338, k.y + 22);
    g13.fillStyle = k.color;
    g13.font = '700 22px "Plus Jakarta Sans", sans-serif';
    g13.fillText(k.val, 338, k.y + 49);
  });
  const presentationUI = finalizeTexture(c13, anisotropy, 1, 1);

  // 14. Tailored Woven Wool Executive Area Rug (oatmeal-greige weave + charcoal double border)
  const c14 = document.createElement('canvas');
  c14.width = 256;
  c14.height = 256;
  const g14 = c14.getContext('2d')!;
  g14.fillStyle = '#ddd7ce';
  g14.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    g14.fillStyle = y % 8 === 0 ? 'rgba(92,84,74,0.09)' : 'rgba(255,255,255,0.14)';
    g14.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    g14.fillStyle = 'rgba(65,58,50,0.06)';
    g14.fillRect(x, 0, 2, 256);
  }
  g14.strokeStyle = '#3b4252';
  g14.lineWidth = 10;
  g14.strokeRect(10, 10, 236, 236);
  g14.strokeStyle = '#b99b6b';
  g14.lineWidth = 2;
  g14.strokeRect(20, 20, 216, 216);
  const wovenRug = finalizeTexture(c14, anisotropy, 1, 1);

  // 15. Architectural Gallery Art 1 (Warm Ochre Arch + Deep Slate Minimalist Composition)
  // 15. Architectural Gallery Art 1 (Gallery Constructivism · Warm Linen, Ochre Arch & Gold Leaf)
  const c15 = document.createElement('canvas');
  c15.width = 512;
  c15.height = 340;
  const g15 = c15.getContext('2d')!;
  // Crisp gallery passe-partout outer mat
  g15.fillStyle = '#faf7f2';
  g15.fillRect(0, 0, 512, 340);
  // Inner warm raw-linen canvas field
  g15.fillStyle = '#f2ece1';
  g15.fillRect(24, 22, 464, 296);
  // Fine cross-woven linen texture
  for (let y = 22; y < 318; y += 3) {
    g15.fillStyle = y % 6 === 0 ? 'rgba(130,112,90,0.05)' : 'rgba(255,255,255,0.08)';
    g15.fillRect(24, y, 464, 1);
  }
  for (let x = 24; x < 488; x += 4) {
    g15.fillStyle = 'rgba(120,104,84,0.035)';
    g15.fillRect(x, 22, 1, 296);
  }
  // Soft warm sienna background wash
  const wash15 = g15.createRadialGradient(190, 175, 20, 190, 175, 190);
  wash15.addColorStop(0, 'rgba(196,144,96,0.22)');
  wash15.addColorStop(1, 'rgba(196,144,96,0)');
  g15.fillStyle = wash15;
  g15.fillRect(24, 22, 464, 296);
  // Terracotta-ochre architectural arch with subtle edge shadow
  g15.fillStyle = 'rgba(42,32,24,0.12)';
  g15.beginPath();
  g15.arc(190, 204, 102, Math.PI, 0);
  g15.lineTo(292, 296);
  g15.lineTo(88, 296);
  g15.closePath();
  g15.fill();
  const archGrad = g15.createLinearGradient(82, 100, 286, 292);
  archGrad.addColorStop(0, '#c88e5a');
  archGrad.addColorStop(1, '#9e6638');
  g15.fillStyle = archGrad;
  g15.beginPath();
  g15.arc(184, 198, 100, Math.PI, 0);
  g15.lineTo(284, 292);
  g15.lineTo(84, 292);
  g15.closePath();
  g15.fill();
  // Deep architectural charcoal-navy monolith
  const monoGrad = g15.createLinearGradient(242, 62, 412, 292);
  monoGrad.addColorStop(0, '#24344a');
  monoGrad.addColorStop(1, '#141e2c');
  g15.fillStyle = monoGrad;
  g15.fillRect(244, 62, 166, 230);
  // Subtle geometric architectural gold-leaf framing lines
  g15.strokeStyle = 'rgba(218,186,126,0.55)';
  g15.lineWidth = 1.5;
  g15.strokeRect(262, 82, 130, 190);
  // Brushed champagne-gold sun disc
  const sunGrad15 = g15.createRadialGradient(372, 118, 6, 378, 124, 40);
  sunGrad15.addColorStop(0, '#f3dca4');
  sunGrad15.addColorStop(0.65, '#cfa866');
  sunGrad15.addColorStop(1, '#a98245');
  g15.fillStyle = sunGrad15;
  g15.beginPath();
  g15.arc(378, 124, 38, 0, Math.PI * 2);
  g15.fill();
  // Crisp minimalist horizon line & inner mat hairline border
  g15.strokeStyle = '#f8f4ec';
  g15.lineWidth = 3;
  g15.beginPath();
  g15.moveTo(56, 234);
  g15.lineTo(456, 234);
  g15.stroke();
  g15.strokeStyle = 'rgba(130,115,98,0.32)';
  g15.lineWidth = 1.5;
  g15.strokeRect(24, 22, 464, 296);
  const galleryArt1 = finalizeTexture(c15, anisotropy, 1, 1);

  // 16. Architectural Gallery Art 2 (Maritime Horizon · HD Hyundai Samho Heritage Abstraction)
  const c16 = document.createElement('canvas');
  c16.width = 512;
  c16.height = 340;
  const g16 = c16.getContext('2d')!;
  // Crisp gallery passe-partout outer mat
  g16.fillStyle = '#faf8f5';
  g16.fillRect(0, 0, 512, 340);
  // Atmospheric dawn sky inside canvas field
  const skyGrad = g16.createLinearGradient(0, 22, 0, 196);
  skyGrad.addColorStop(0, '#edf3fa');
  skyGrad.addColorStop(0.6, '#dde7f3');
  skyGrad.addColorStop(1, '#f3e7d8');
  g16.fillStyle = skyGrad;
  g16.fillRect(24, 22, 464, 296);
  // Luminous champagne sunrise halo + sun disc
  const halo16 = g16.createRadialGradient(362, 108, 14, 362, 108, 108);
  halo16.addColorStop(0, 'rgba(232,192,126,0.45)');
  halo16.addColorStop(1, 'rgba(232,192,126,0)');
  g16.fillStyle = halo16;
  g16.fillRect(24, 22, 464, 296);
  const sunGrad16 = g16.createRadialGradient(358, 104, 5, 362, 108, 42);
  sunGrad16.addColorStop(0, '#f7e4b4');
  sunGrad16.addColorStop(1, '#c99f5c');
  g16.fillStyle = sunGrad16;
  g16.beginPath();
  g16.arc(362, 108, 40, 0, Math.PI * 2);
  g16.fill();
  // Layered deep-marine wave bands clipped neatly to inner canvas
  g16.save();
  g16.beginPath();
  g16.rect(24, 22, 464, 296);
  g16.clip();
  const waves = [
    { y: 174, color: '#3b6196', crest: 'rgba(220,235,255,0.28)' },
    { y: 204, color: '#264675', crest: 'rgba(186,214,248,0.22)' },
    { y: 238, color: '#173054', crest: 'rgba(218,186,126,0.2)' },
    { y: 274, color: '#0e1f38', crest: 'rgba(255,255,255,0.12)' },
  ];
  waves.forEach((w, idx) => {
    g16.fillStyle = w.color;
    g16.beginPath();
    g16.moveTo(24, w.y);
    g16.quadraticCurveTo(165, w.y - 18 + idx * 6, 300, w.y + 10);
    g16.quadraticCurveTo(410, w.y + 24, 488, w.y - 8);
    g16.lineTo(488, 318);
    g16.lineTo(24, 318);
    g16.closePath();
    g16.fill();
    g16.strokeStyle = w.crest;
    g16.lineWidth = 2;
    g16.stroke();
  });
  // Shimmering gold solar reflections across deep water
  for (let r = 0; r < 9; r++) {
    const ry = 186 + r * 14;
    const rw = Math.max(18, 76 - r * 5);
    g16.fillStyle = `rgba(235, 202, 140, ${0.34 - r * 0.03})`;
    g16.fillRect(362 - rw / 2 + (r % 2 === 0 ? -4 : 5), ry, rw, 3);
  }
  // Sleek minimalist horizon & abstract vessel bow geometry
  g16.strokeStyle = 'rgba(255,255,255,0.72)';
  g16.lineWidth = 2.2;
  g16.beginPath();
  g16.moveTo(52, 174);
  g16.lineTo(460, 174);
  g16.stroke();
  g16.restore();
  g16.strokeStyle = 'rgba(100,116,139,0.28)';
  g16.lineWidth = 1.5;
  g16.strokeRect(24, 22, 464, 296);
  const galleryArt2 = finalizeTexture(c16, anisotropy, 1, 1);

  // 17. Precision Architectural Exposed Concrete (David Chipperfield / Amorepacific 1200x2400mm modules + symmetric cone holes)
  const c17 = document.createElement('canvas');
  c17.width = 512;
  c17.height = 512;
  const g17 = c17.getContext('2d')!;
  g17.fillStyle = '#D6D3CC';
  g17.fillRect(0, 0, 512, 512);
  // Subtle silky-matte poured concrete mineral mottling (fast batched clouds)
  g17.fillStyle = 'rgba(255,252,246,0.032)';
  for (let i = 0; i < 160; i++) {
    const rx = (i * 97 + (i % 7) * 19) % 512;
    const ry = (i * 193 + Math.floor(i / 11) * 29) % 512;
    const rad = 14 + (i % 26);
    g17.beginPath();
    g17.arc(rx, ry, rad, 0, Math.PI * 2);
    g17.fill();
  }
  g17.fillStyle = 'rgba(92,88,82,0.028)';
  for (let i = 0; i < 160; i++) {
    const rx = (i * 131 + (i % 9) * 17) % 512;
    const ry = (i * 227 + Math.floor(i / 7) * 31) % 512;
    const rad = 14 + (i % 26);
    g17.beginPath();
    g17.arc(rx, ry, rad, 0, Math.PI * 2);
    g17.fill();
  }
  // 1200x2400mm rectangular architectural formwork module seams (2px shadow)
  g17.strokeStyle = 'rgba(86,82,76,0.34)';
  g17.lineWidth = 2;
  g17.strokeRect(1, 1, 254, 510);
  g17.strokeRect(257, 1, 254, 510);
  // Subtle horizontal mid-lift formwork hairline for crisp alignment
  g17.strokeStyle = 'rgba(86,82,76,0.16)';
  g17.lineWidth = 1;
  g17.beginPath();
  g17.moveTo(0, 256);
  g17.lineTo(512, 256);
  g17.stroke();
  // Symmetric circular form-tie cone holes (radius 3px shadow + 1px highlight) inside each panel
  const panelXs = [0, 256];
  const coneOffsetsX = [46, 210];
  const coneYs = [58, 198, 314, 454];
  panelXs.forEach((px) => {
    coneOffsetsX.forEach((ox) => {
      coneYs.forEach((cy) => {
        const cx = px + ox;
        g17.fillStyle = 'rgba(72,68,62,0.52)';
        g17.beginPath();
        g17.arc(cx, cy, 3, 0, Math.PI * 2);
        g17.fill();
        g17.fillStyle = 'rgba(255,253,248,0.42)';
        g17.beginPath();
        g17.arc(cx + 0.8, cy + 0.8, 1, 0, Math.PI * 2);
        g17.fill();
      });
    });
  });
  const concreteFormwork = finalizeTexture(c17, anisotropy, 6, 1.5);

  // 18. Italian Warm Veined Roman Travertine Stone (512px Boutique Hotel Columns, Arches & Marble Counters)
  const c18 = document.createElement('canvas');
  c18.width = 512;
  c18.height = 512;
  const g18 = c18.getContext('2d')!;
  const travBase = g18.createLinearGradient(0, 0, 0, 512);
  travBase.addColorStop(0, '#eae2d5');
  travBase.addColorStop(0.5, '#e4d9c8');
  travBase.addColorStop(1, '#ebe3d6');
  g18.fillStyle = travBase;
  g18.fillRect(0, 0, 512, 512);
  // Undulating natural sedimentary strata ribbons
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.08) * 0.5 + 0.5;
    const bandAlpha = y % 12 === 0 ? 0.16 + wave * 0.1 : 0.06 + wave * 0.07;
    g18.strokeStyle =
      y % 15 === 0
        ? `rgba(146, 122, 95, ${bandAlpha})`
        : y % 9 === 0
        ? `rgba(176, 152, 124, ${bandAlpha * 0.85})`
        : `rgba(255, 252, 246, ${bandAlpha * 0.9})`;
    g18.lineWidth = y % 18 === 0 ? 3.2 : 1.6;
    g18.beginPath();
    g18.moveTo(0, y);
    g18.bezierCurveTo(170, y + Math.sin(y * 0.05) * 7, 340, y - Math.cos(y * 0.04) * 7, 512, y);
    g18.stroke();
  }
  // Fine mineral pores & elongated calcite flecks characteristic of honed Roman travertine
  for (let i = 0; i < 420; i++) {
    const px = (i * 79 + (i % 7) * 19) % 512;
    const py = (i * 113) % 512;
    const pw = 5 + (i % 18);
    g18.fillStyle = i % 3 === 0 ? 'rgba(124,104,82,0.18)' : 'rgba(255,250,240,0.22)';
    g18.fillRect(px, py, pw, 1.5);
  }
  // Subtle cut-stone architectural block joint
  g18.strokeStyle = 'rgba(126,108,88,0.14)';
  g18.lineWidth = 1.2;
  g18.beginPath();
  g18.moveTo(0, 256);
  g18.lineTo(512, 256);
  g18.stroke();
  const travertineVein = finalizeTexture(c18, anisotropy, 2, 2);

  // 19. Smoked-Oak French Herringbone Architectural Parquet Floor (512px Boutique Lounge Edition)
  const c19 = document.createElement('canvas');
  c19.width = 512;
  c19.height = 512;
  const g19 = c19.getContext('2d')!;
  g19.fillStyle = '#9c7550';
  g19.fillRect(0, 0, 512, 512);
  const plankColors = ['#b68e66', '#a37b56', '#ae855e', '#926b49', '#bc956e', '#9c7450'];
  const colW = 64;
  const rowH = 32;
  for (let row = -1; row < 18; row++) {
    for (let col = 0; col < 8; col++) {
      const px = col * colW;
      const py = row * rowH;
      const baseHex = plankColors[(Math.abs(row) * 3 + col * 5) % plankColors.length];
      g19.fillStyle = baseHex;
      g19.beginPath();
      if (col % 2 === 0) {
        g19.moveTo(px, py);
        g19.lineTo(px + colW, py + 24);
        g19.lineTo(px + colW, py + 24 + rowH);
        g19.lineTo(px, py + rowH);
      } else {
        g19.moveTo(px, py + 24);
        g19.lineTo(px + colW, py);
        g19.lineTo(px + colW, py + rowH);
        g19.lineTo(px, py + 24 + rowH);
      }
      g19.closePath();
      g19.fill();

      // Subtle directional oak wood-grain streaks inside each chevron plank
      g19.save();
      g19.clip();
      const slope = col % 2 === 0 ? 24 : -24;
      for (let s = 4; s < rowH; s += 5) {
        g19.strokeStyle =
          s % 10 === 4 ? 'rgba(66,42,22,0.14)' : 'rgba(255,232,202,0.09)';
        g19.lineWidth = 1;
        g19.beginPath();
        g19.moveTo(px, py + (col % 2 === 0 ? s : 24 + s));
        g19.lineTo(px + colW, py + (col % 2 === 0 ? s + slope : s));
        g19.stroke();
      }
      g19.restore();

      // Micro-beveled V-groove edge shadow & satin catchlight
      g19.strokeStyle = 'rgba(46,29,15,0.28)';
      g19.lineWidth = 1.4;
      g19.stroke();
    }
  }
  const herringboneParquet = finalizeTexture(c19, anisotropy, 12, 26);

  // 20. Samsung R&D Brushed Anodized Titanium-Silver Architectural Cladding (512px)
  const c20 = document.createElement('canvas');
  c20.width = 512;
  c20.height = 512;
  const g20 = c20.getContext('2d')!;
  const grad20 = g20.createLinearGradient(0, 0, 512, 512);
  grad20.addColorStop(0, '#cfd8e4');
  grad20.addColorStop(0.35, '#e7eef6');
  grad20.addColorStop(0.68, '#d4dde8');
  grad20.addColorStop(1, '#c2cedc');
  g20.fillStyle = grad20;
  g20.fillRect(0, 0, 512, 512);
  // Fine horizontal micro-brushed titanium striations
  for (let y = 0; y < 512; y += 2) {
    const shade = (y * 17) % 11;
    g20.fillStyle =
      shade < 5 ? 'rgba(255,255,255,0.16)' : 'rgba(71,85,105,0.055)';
    g20.fillRect(0, y, 512, 1);
  }
  // Precision architectural aluminum-cassette shadow joints + specular top bevel
  g20.strokeStyle = 'rgba(42,56,74,0.28)';
  g20.lineWidth = 2.5;
  g20.strokeRect(2, 2, 508, 252);
  g20.strokeRect(2, 258, 508, 252);
  g20.strokeStyle = 'rgba(255,255,255,0.45)';
  g20.lineWidth = 1.2;
  g20.beginPath();
  g20.moveTo(4, 260);
  g20.lineTo(508, 260);
  g20.stroke();
  const brushedTitanium = finalizeTexture(c20, anisotropy, 3, 2);

  // 21. Samsung R&D Smart Wayfinding & Pod Media Interface (Landscape 512x320)
  const c21 = document.createElement('canvas');
  c21.width = 512;
  c21.height = 320;
  const g21 = c21.getContext('2d')!;
  const bg21 = g21.createLinearGradient(0, 0, 512, 320);
  bg21.addColorStop(0, '#09152b');
  bg21.addColorStop(1, '#102854');
  g21.fillStyle = bg21;
  g21.fillRect(0, 0, 512, 320);
  g21.strokeStyle = 'rgba(56,189,248,0.1)';
  g21.lineWidth = 1;
  for (let gx = 0; gx < 512; gx += 32) {
    g21.beginPath();
    g21.moveTo(gx, 0);
    g21.lineTo(gx, 320);
    g21.stroke();
  }
  for (let gy = 0; gy < 320; gy += 32) {
    g21.beginPath();
    g21.moveTo(0, gy);
    g21.lineTo(512, gy);
    g21.stroke();
  }
  g21.fillStyle = '#1428a0';
  g21.fillRect(24, 20, 94, 22);
  g21.fillStyle = '#ffffff';
  g21.font = '800 11px "Plus Jakarta Sans", sans-serif';
  g21.fillText('HD SAMHO', 34, 35);
  g21.fillStyle = '#ffffff';
  g21.font = '700 20px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g21.fillText('SMART CAMPUS DIRECTORY', 130, 38);
  g21.fillStyle = '#93c5fd';
  g21.font = '500 13px "Noto Sans KR", sans-serif';
  g21.fillText('동반성장부 · 상생협력부 · 회의실 실시간 예약 현황', 24, 68);
  g21.strokeStyle = '#38bdf8';
  g21.lineWidth = 2;
  g21.strokeRect(26, 92, 286, 198);
  g21.fillStyle = 'rgba(56,189,248,0.18)';
  g21.fillRect(36, 104, 92, 74);
  g21.fillRect(136, 104, 166, 74);
  g21.fillStyle = 'rgba(16,185,129,0.22)';
  g21.fillRect(36, 198, 118, 78);
  g21.fillRect(164, 198, 138, 78);
  [
    { y: 94, label: '대회의실 (화상회의)', status: '예약 가능 · 4K VC', col: '#10b981' },
    { y: 162, label: '중회의실 (14석)', status: '회의 진행 중', col: '#f59e0b' },
    { y: 230, label: '2F 카페 라운지', status: '쾌적 · 22℃', col: '#38bdf8' },
  ].forEach((row) => {
    g21.fillStyle = 'rgba(15,23,42,0.82)';
    g21.fillRect(328, row.y, 160, 56);
    g21.fillStyle = row.col;
    g21.fillRect(328, row.y, 4, 56);
    g21.fillStyle = '#f8fafc';
    g21.font = '700 12px "Noto Sans KR", sans-serif';
    g21.fillText(row.label, 340, row.y + 23);
    g21.fillStyle = row.col;
    g21.font = '600 11px "Noto Sans KR", sans-serif';
    g21.fillText(row.status, 340, row.y + 42);
  });
  const smartKioskUI = finalizeTexture(c21, anisotropy, 1, 1);

  // 21B. Samsung R&D Vertical Standing Wayfinding Kiosk 4K Portrait UI (512x954 matching 0.58m x 1.08m)
  const c21p = document.createElement('canvas');
  c21p.width = 512;
  c21p.height = 954;
  const g21p = c21p.getContext('2d')!;
  const bg21p = g21p.createLinearGradient(0, 0, 0, 954);
  bg21p.addColorStop(0, '#f8fafc');
  bg21p.addColorStop(0.32, '#f1f5f9');
  bg21p.addColorStop(1, '#e6eef8');
  g21p.fillStyle = bg21p;
  g21p.fillRect(0, 0, 512, 954);

  // Top Royal Blue Header Bar
  g21p.fillStyle = '#1428a0';
  g21p.fillRect(0, 0, 512, 118);
  g21p.fillStyle = '#ffffff';
  g21p.font = '800 17px "Plus Jakarta Sans", sans-serif';
  g21p.fillText('HD SAMHO  ·  SMART OFFICE', 28, 42);
  g21p.fillStyle = '#bfdbfe';
  g21p.font = '600 14px "Plus Jakarta Sans", sans-serif';
  g21p.textAlign = 'right';
  g21p.fillText('22℃  ·  PM2.5 좋음', 484, 42);
  g21p.textAlign = 'left';
  g21p.fillStyle = '#ffffff';
  g21p.font = '700 28px "Noto Sans KR", sans-serif';
  g21p.fillText('스마트 오피스 층별 안내', 28, 86);
  g21p.fillStyle = '#dbeafe';
  g21p.font = '500 15px "Noto Sans KR", sans-serif';
  g21p.fillText('동반성장부  ·  상생협력부  |  HD현대삼호', 28, 108);

  // Schematic Clean Floorplan Zone Map Card
  g21p.fillStyle = '#ffffff';
  g21p.fillRect(24, 142, 464, 412);
  g21p.strokeStyle = '#cbd5e1';
  g21p.lineWidth = 2;
  g21p.strokeRect(24, 142, 464, 412);

  g21p.fillStyle = '#0f172a';
  g21p.font = '700 17px "Noto Sans KR", sans-serif';
  g21p.fillText('FLOOR ZONE MAP  (1F · 2F)', 42, 174);
  g21p.fillStyle = '#1428a0';
  g21p.fillRect(42, 184, 86, 3);

  // Left Wing (-X) Zones
  const leftZones = [
    { y: 204, h: 52, title: '협의회·복지통합실', bg: '#eff6ff', bd: '#93c5fd' },
    { y: 264, h: 66, title: '대회의실 (화상 VC)', bg: '#eef2ff', bd: '#818cf8' },
    { y: 338, h: 52, title: '중 · 소회의실', bg: '#ecfeff', bd: '#38bdf8' },
    { y: 398, h: 82, title: '상생협력부 오픈오피스', bg: '#f1f5f9', bd: '#94a3b8' },
    { y: 488, h: 48, title: '2F 공용 캐비닛실', bg: '#f8fafc', bd: '#cbd5e1' },
  ];
  leftZones.forEach((z) => {
    g21p.fillStyle = z.bg;
    g21p.fillRect(42, z.y, 176, z.h);
    g21p.strokeStyle = z.bd;
    g21p.lineWidth = 2;
    g21p.strokeRect(42, z.y, 176, z.h);
    g21p.fillStyle = '#0f172a';
    g21p.font = '700 14px "Noto Sans KR", sans-serif';
    g21p.textAlign = 'center';
    g21p.fillText(z.title, 130, z.y + z.h / 2 + 5);
  });

  // Central Corridor Spine + YOU ARE HERE Marker
  g21p.fillStyle = '#e2e8f0';
  g21p.fillRect(230, 204, 52, 332);
  g21p.fillStyle = '#1428a0';
  g21p.beginPath();
  g21p.arc(256, 238, 12, 0, Math.PI * 2);
  g21p.fill();
  g21p.fillStyle = '#ffffff';
  g21p.beginPath();
  g21p.arc(256, 238, 5, 0, Math.PI * 2);
  g21p.fill();
  g21p.fillStyle = '#1428a0';
  g21p.font = '800 11px "Plus Jakarta Sans", sans-serif';
  g21p.fillText('HERE', 256, 266);

  // Right Wing (+X) Zones
  const rightZones = [
    { y: 204, h: 52, title: '출입증 발급실', bg: '#eff6ff', bd: '#93c5fd' },
    { y: 264, h: 52, title: '화합실 (외부회의)', bg: '#f5f3ff', bd: '#a78bfa' },
    { y: 324, h: 72, title: '2F 복층 카페 라운지', bg: '#fefce8', bd: '#eab308' },
    { y: 404, h: 76, title: '동반성장부 오픈오피스', bg: '#f1f5f9', bd: '#94a3b8' },
    { y: 488, h: 48, title: '상생·동반 담당실', bg: '#eef2ff', bd: '#6366f1' },
  ];
  rightZones.forEach((z) => {
    g21p.fillStyle = z.bg;
    g21p.fillRect(294, z.y, 176, z.h);
    g21p.strokeStyle = z.bd;
    g21p.lineWidth = 2;
    g21p.strokeRect(294, z.y, 176, z.h);
    g21p.fillStyle = '#0f172a';
    g21p.font = '700 14px "Noto Sans KR", sans-serif';
    g21p.fillText(z.title, 382, z.y + z.h / 2 + 5);
  });
  g21p.textAlign = 'left';

  // Live Status Cards Section
  g21p.fillStyle = '#0f172a';
  g21p.font = '700 17px "Noto Sans KR", sans-serif';
  g21p.fillText('실시간 공간 · 공조 현황', 28, 588);

  [
    {
      y: 604,
      title: '대회의실 · 중회의실',
      sub: '4K 화상회의 시스템 대기 완료',
      badge: '예약 가능',
      col: '#059669',
      badgeBg: '#d1fae5',
    },
    {
      y: 690,
      title: '2F 카페 · 크리에이티브 룸',
      sub: '에스프레소 바 · 오픈 좌석 여유',
      badge: '이용 가능',
      col: '#0284c7',
      badgeBg: '#e0f2fe',
    },
    {
      y: 776,
      title: '보안 게이트 · 공기질 청정',
      sub: '초미세먼지 8㎍/㎥ · 환기 가동 중',
      badge: '쾌적 22℃',
      col: '#1428a0',
      badgeBg: '#dbeafe',
    },
  ].forEach((card) => {
    g21p.fillStyle = '#ffffff';
    g21p.fillRect(24, card.y, 464, 72);
    g21p.strokeStyle = '#cbd5e1';
    g21p.lineWidth = 1.5;
    g21p.strokeRect(24, card.y, 464, 72);
    g21p.fillStyle = card.col;
    g21p.fillRect(24, card.y, 7, 72);
    g21p.fillStyle = '#0f172a';
    g21p.font = '700 18px "Noto Sans KR", sans-serif';
    g21p.fillText(card.title, 46, card.y + 30);
    g21p.fillStyle = '#475569';
    g21p.font = '500 14px "Noto Sans KR", sans-serif';
    g21p.fillText(card.sub, 46, card.y + 54);
    g21p.fillStyle = card.badgeBg;
    g21p.fillRect(368, card.y + 18, 104, 36);
    g21p.fillStyle = card.col;
    g21p.font = '700 14px "Noto Sans KR", sans-serif';
    g21p.textAlign = 'center';
    g21p.fillText(card.badge, 420, card.y + 41);
    g21p.textAlign = 'left';
  });

  // Bottom NFC Prompt Footer
  g21p.fillStyle = '#0f172a';
  g21p.fillRect(24, 872, 464, 56);
  g21p.fillStyle = '#38bdf8';
  g21p.beginPath();
  g21p.arc(58, 900, 12, 0, Math.PI * 2);
  g21p.fill();
  g21p.fillStyle = '#f8fafc';
  g21p.font = '600 16px "Noto Sans KR", sans-serif';
  g21p.fillText('하단 리더기에 사원증 NFC 태그 → 회의실 즉시 예약', 84, 906);

  const smartKioskPortraitUI = finalizeTexture(c21p, anisotropy, 1, 1);

  // 22. Handwritten Dry-Erase Whiteboard Architecture & Sprint Diagram
  const c22 = document.createElement('canvas');
  c22.width = 512;
  c22.height = 320;
  const g22 = c22.getContext('2d')!;
  g22.fillStyle = '#fbfcfe';
  g22.fillRect(0, 0, 512, 320);
  // Subtle light dot-grid
  g22.fillStyle = 'rgba(148,163,184,0.28)';
  for (let gx = 20; gx < 500; gx += 24) {
    for (let gy = 20; gy < 305; gy += 24) {
      g22.fillRect(gx, gy, 2, 2);
    }
  }
  // Header + underline
  g22.fillStyle = '#1e293b';
  g22.font = '700 18px "Noto Sans KR", sans-serif';
  g22.fillText('2026 상생협력 · 스마트 오피스 혁신 로드맵', 26, 38);
  g22.strokeStyle = '#2563eb';
  g22.lineWidth = 3;
  g22.beginPath();
  g22.moveTo(26, 48);
  g22.lineTo(356, 48);
  g22.stroke();
  // Hand-drawn process boxes & connecting arrows
  const nodes = [
    { x: 34, y: 78, w: 112, h: 64, col: '#2563eb', title: '1. 현장 소통' },
    { x: 196, y: 78, w: 112, h: 64, col: '#0d9488', title: '2. 공정 협업' },
    { x: 358, y: 78, w: 112, h: 64, col: '#d97706', title: '3. 동반 성장' },
  ];
  nodes.forEach((n, idx) => {
    g22.strokeStyle = n.col;
    g22.lineWidth = 2.6;
    g22.strokeRect(n.x, n.y, n.w, n.h);
    g22.fillStyle = n.col;
    g22.font = '700 13px "Noto Sans KR", sans-serif';
    g22.fillText(n.title, n.x + 12, n.y + 26);
    g22.fillStyle = '#475569';
    g22.font = '500 11px "Noto Sans KR", sans-serif';
    g22.fillText('• KPI 목표 달성', n.x + 12, n.y + 48);
    if (idx < 2) {
      g22.strokeStyle = '#334155';
      g22.lineWidth = 2.2;
      g22.beginPath();
      g22.moveTo(n.x + n.w + 6, n.y + 32);
      g22.lineTo(n.x + n.w + 42, n.y + 32);
      g22.stroke();
    }
  });
  // Sticky-note sketches + timeline graph at bottom
  [
    { x: 36, y: 174, bg: '#fef08a', txt: '품질개선' },
    { x: 108, y: 182, bg: '#bae6fd', txt: '안전점검' },
    { x: 180, y: 172, bg: '#bbf7d0', txt: '복지지원' },
  ].forEach((s) => {
    g22.fillStyle = s.bg;
    g22.fillRect(s.x, s.y, 58, 56);
    g22.fillStyle = '#1e293b';
    g22.font = '600 10px "Noto Sans KR", sans-serif';
    g22.fillText(s.txt, s.x + 8, s.y + 32);
  });
  g22.strokeStyle = '#dc2626';
  g22.lineWidth = 2.5;
  g22.beginPath();
  g22.moveTo(276, 266);
  g22.quadraticCurveTo(340, 212, 396, 224);
  g22.quadraticCurveTo(440, 232, 476, 174);
  g22.stroke();
  const whiteboardDiagram = finalizeTexture(c22, anisotropy, 1, 1);

  // 23. Specialty Barista Cafe Menu Board (Espresso Matte Chalk/Slate Typography)
  const c23 = document.createElement('canvas');
  c23.width = 512;
  c23.height = 256;
  const g23 = c23.getContext('2d')!;
  g23.fillStyle = '#1b1917';
  g23.fillRect(0, 0, 512, 256);
  g23.strokeStyle = '#c9a66b';
  g23.lineWidth = 4;
  g23.strokeRect(10, 10, 492, 236);
  g23.fillStyle = '#f3d49b';
  g23.font = '700 20px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g23.fillText('SAMHO LOUNGE CAFE  ·  MENU', 28, 44);
  g23.fillStyle = 'rgba(201,166,107,0.45)';
  g23.fillRect(28, 56, 456, 2);
  const menuCols = [
    {
      x: 28,
      title: 'ESPRESSO BAR',
      items: [
        ['아메리카노 Americano', 'H / I'],
        ['카페라떼 Cafe Latte', 'H / I'],
        ['바닐라 빈 라떼', 'H / I'],
        ['콜드브루 Reserve', 'ICE'],
      ],
    },
    {
      x: 274,
      title: 'SIGNATURE & BAKERY',
      items: [
        ['핸드드립 싱글오리진', 'DRIP'],
        ['유기농 말차 라떼', 'H / I'],
        ['프렌치 버터 크루아상', 'FRESH'],
        ['베리 타르트 & 휘낭시에', 'DAILY'],
      ],
    },
  ];
  menuCols.forEach((col) => {
    g23.fillStyle = '#93c5fd';
    g23.font = '700 12px "Plus Jakarta Sans", sans-serif';
    g23.fillText(col.title, col.x, 82);
    col.items.forEach(([name, tag], idx) => {
      const y = 112 + idx * 32;
      g23.fillStyle = '#f8fafc';
      g23.font = '500 13px "Noto Sans KR", sans-serif';
      g23.fillText(name, col.x, y);
      g23.fillStyle = '#c9a66b';
      g23.font = '700 11px "Plus Jakarta Sans", sans-serif';
      g23.fillText(tag, col.x + 178, y);
    });
  });
  const cafeMenuBoard = finalizeTexture(c23, anisotropy, 1, 1);

  // 24. Architectural Preserved Moss & Fern Vertical Garden Wall Texture (Naver 1784 Biophilic Realism)
  const c24 = document.createElement('canvas');
  c24.width = 512;
  c24.height = 512;
  const g24 = c24.getContext('2d')!;
  g24.fillStyle = '#18281d';
  g24.fillRect(0, 0, 512, 512);

  // Fine organic preserved moss fibers & micro-variation patches (batched by color)
  const mossHexes = ['#1e3a26', '#274d31', '#2f5e39', '#3d6b43', '#162c1d', '#497349'];
  g24.globalAlpha = 0.62;
  for (let c = 0; c < mossHexes.length; c++) {
    g24.fillStyle = mossHexes[c];
    for (let k = 0; k < 180; k++) {
      const i = k * mossHexes.length + c;
      const mx = (i * 197 + (i % 19) * 31) % 512;
      const my = (i * 313 + Math.floor(i / 13) * 23) % 512;
      const mw = 8 + (i % 14);
      const mh = 4 + (i % 8);
      g24.fillRect(mx, my, mw, mh);
    }
  }
  g24.globalAlpha = 1;

  // Delicate botanical fern & eucalyptus frond silhouettes layered naturally across preserved wall
  for (let f = 0; f < 44; f++) {
    const fx = ((f * 97 + 40) % 470) + 20;
    const fy = ((f * 139 + 30) % 460) + 26;
    const angle = ((f * 47) % 100) / 100 - 0.5;
    g24.save();
    g24.translate(fx, fy);
    g24.rotate(angle);
    g24.strokeStyle = f % 2 === 0 ? '#4f7f4e' : '#35633f';
    g24.lineWidth = 2;
    g24.beginPath();
    g24.moveTo(0, 26);
    g24.lineTo(0, -26);
    g24.stroke();
    for (let leaf = -20; leaf <= 20; leaf += 8) {
      const span = 12 - Math.abs(leaf) * 0.36;
      g24.fillStyle = f % 3 === 0 ? '#5c8d58' : '#3d6e47';
      g24.beginPath();
      g24.ellipse(-span * 0.65, leaf, span * 0.6, 2.4, -0.35, 0, Math.PI * 2);
      g24.fill();
      g24.beginPath();
      g24.ellipse(span * 0.65, leaf, span * 0.6, 2.4, 0.35, 0, Math.PI * 2);
      g24.fill();
    }
    g24.restore();
  }
  // Subtle vertical cassette shadow seams matching real modular living-wall grids
  g24.strokeStyle = 'rgba(10, 18, 12, 0.35)';
  g24.lineWidth = 2;
  [170, 341].forEach((sx) => {
    g24.beginPath();
    g24.moveTo(sx, 0);
    g24.lineTo(sx, 512);
    g24.stroke();
  });
  const biophilicWallTex = finalizeTexture(c24, anisotropy, 1, 1);

  // 25. Samsung R&D Minimalist Corporate Identity Architectural Feature Panel (512x320)
  const c25 = document.createElement('canvas');
  c25.width = 512;
  c25.height = 320;
  const g25 = c25.getContext('2d')!;
  // Crisp matte architectural pearl-white background
  g25.fillStyle = '#f8fafc';
  g25.fillRect(0, 0, 512, 320);
  // Minimal brushed-silver outer border
  g25.strokeStyle = '#cbd5e1';
  g25.lineWidth = 4;
  g25.strokeRect(10, 10, 492, 300);
  // Subtle clean architectural grid lines
  g25.strokeStyle = 'rgba(20, 40, 160, 0.06)';
  g25.lineWidth = 1;
  for (let gx = 48; gx < 480; gx += 48) {
    g25.beginPath();
    g25.moveTo(gx, 24);
    g25.lineTo(gx, 296);
    g25.stroke();
  }
  // Signature Royal Blue (#1428A0) minimalist architectural geometric accent badge (no external brand logos)
  g25.fillStyle = '#1428a0';
  g25.fillRect(48, 72, 220, 48);
  g25.fillStyle = '#ffffff';
  g25.font = '800 17px "Plus Jakarta Sans", sans-serif';
  g25.textAlign = 'center';
  g25.textBaseline = 'middle';
  g25.fillText('HD HYUNDAI SAMHO', 158, 96);

  // Clean bilingual corporate R&D typography
  g25.textAlign = 'left';
  g25.fillStyle = '#0f172a';
  g25.font = '700 24px "Noto Sans KR", "Plus Jakarta Sans", sans-serif';
  g25.fillText('동반성장부  ·  상생협력부', 48, 166);
  g25.fillStyle = '#475569';
  g25.font = '600 15px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g25.fillText('SMART R&D WORKSPACE  ·  WIN-WIN PARTNERSHIP', 48, 198);

  // Minimal hairline Royal Blue horizon rule + geometric specs
  g25.fillStyle = '#1428a0';
  g25.fillRect(48, 228, 416, 2);
  g25.fillStyle = '#64748b';
  g25.font = '600 11px "Plus Jakarta Sans", sans-serif';
  g25.fillText('PRECISION  ·  OPEN COLLABORATION  ·  SUSTAINABLE VALUE', 48, 254);

  const samsungIdentityTex = finalizeTexture(c25, anisotropy, 1, 1);

  // 26. Maritime Burma Teak Ship-Deck Planking (Plan 6 · Ocean Bridge)
  const c26 = document.createElement('canvas');
  c26.width = 512;
  c26.height = 512;
  const g26 = c26.getContext('2d')!;
  g26.fillStyle = '#9c6637';
  g26.fillRect(0, 0, 512, 512);
  const teakTones = ['#a86f3c', '#966032', '#b37945', '#8c582c', '#a26b39', '#ab7340'];
  for (let col = 0; col < 8; col++) {
    const px = col * 64;
    const baseTone = teakTones[col % teakTones.length];
    const plankGrad = g26.createLinearGradient(px, 0, px + 59, 0);
    plankGrad.addColorStop(0, baseTone);
    plankGrad.addColorStop(0.5, '#b87e49');
    plankGrad.addColorStop(1, baseTone);
    g26.fillStyle = plankGrad;
    g26.fillRect(px, 0, 59, 512);
    // Fine longitudinal teak heartwood grain & cathedral streaks
    for (let s = 2; s < 57; s += 3) {
      g26.fillStyle = s % 6 === 2 ? 'rgba(58,31,10,0.18)' : 'rgba(255,224,182,0.11)';
      g26.fillRect(px + s, 0, 1.3, 512);
    }
    // Satin bevel highlight along plank edge
    g26.fillStyle = 'rgba(255,236,205,0.22)';
    g26.fillRect(px + 1, 0, 1.2, 512);
    // Black EPDM marine caulking seam
    g26.fillStyle = '#1b130d';
    g26.fillRect(px + 59, 0, 5, 512);
    // Staggered butt joint + twin countersunk teak/brass dowel plugs
    const jointY = ((col * 173 + 64) % 420) + 44;
    g26.fillRect(px, jointY, 59, 3.5);
    [px + 14, px + 44].forEach((dx) => {
      [jointY - 10, jointY + 13].forEach((dy) => {
        g26.fillStyle = '#73441d';
        g26.beginPath();
        g26.arc(dx, dy, 2.6, 0, Math.PI * 2);
        g26.fill();
        g26.strokeStyle = 'rgba(212,173,106,0.45)';
        g26.lineWidth = 0.8;
        g26.stroke();
      });
    });
  }
  const teakDeck = finalizeTexture(c26, anisotropy, 9, 20);

  // 27. Japandi Pale Ash Wide-Plank Timber (Plan 7 · Japandi Zen)
  const c27 = document.createElement('canvas');
  c27.width = 512;
  c27.height = 512;
  const g27 = c27.getContext('2d')!;
  g27.fillStyle = '#dfd1bc';
  g27.fillRect(0, 0, 512, 512);
  const ashTones = ['#e5d8c5', '#dbccb6', '#eadecd', '#d5c5ae'];
  for (let col = 0; col < 8; col++) {
    const px = col * 64;
    g27.fillStyle = ashTones[col % ashTones.length];
    g27.fillRect(px, 0, 62.5, 512);
    // Quarter-sawn pale ash organic grain waves
    for (let s = 3; s < 60; s += 4) {
      g27.fillStyle = s % 8 === 3 ? 'rgba(128,106,80,0.12)' : 'rgba(255,251,244,0.16)';
      g27.fillRect(px + s, 0, 1.4, 512);
    }
    // Delicate V-groove micro-bevel seam
    g27.fillStyle = 'rgba(125,104,80,0.26)';
    g27.fillRect(px + 62.5, 0, 1.5, 512);
    const jointY = ((col * 157 + 72) % 420) + 44;
    g27.fillRect(px, jointY, 62.5, 1.5);
  }
  const ashPlank = finalizeTexture(c27, anisotropy, 9, 20);

  // 28. Warm Sand Limewash Mineral Plaster & Shikkui Trowel Finish (Plan 7 · Japandi Walls)
  const c28 = document.createElement('canvas');
  c28.width = 512;
  c28.height = 512;
  const g28 = c28.getContext('2d')!;
  g28.fillStyle = '#eee6d8';
  g28.fillRect(0, 0, 512, 512);
  g28.fillStyle = 'rgba(255,252,246,0.09)';
  for (let i = 0; i < 140; i++) {
    const rx = (i * 89 + (i % 13) * 17) % 512;
    const ry = (i * 151 + (i % 7) * 29) % 512;
    g28.beginPath();
    g28.arc(rx, ry, 20 + (i % 34), 0, Math.PI * 2);
    g28.fill();
  }
  g28.fillStyle = 'rgba(190,173,148,0.07)';
  for (let i = 0; i < 140; i++) {
    const rx = (i * 127 + (i % 11) * 19) % 512;
    const ry = (i * 197 + (i % 5) * 31) % 512;
    g28.beginPath();
    g28.arc(rx, ry, 20 + (i % 34), 0, Math.PI * 2);
    g28.fill();
  }
  // Subtle artisanal plaster trowel arcs
  g28.strokeStyle = 'rgba(176,158,132,0.09)';
  g28.lineWidth = 1.4;
  for (let t = 0; t < 36; t++) {
    const tx = (t * 73) % 480;
    const ty = (t * 119) % 480;
    g28.beginPath();
    g28.arc(tx, ty, 28 + (t % 18), 0.2, 1.35);
    g28.stroke();
  }
  const limewashPlaster = finalizeTexture(c28, anisotropy, 6, 1.6);

  // 29. Seongsu & Soho Architectural Washed Terracotta Loft Brick (Plan 8)
  // Exact 8-column (64px) x 16-course (32px) running-bond tile on 512x512 = 100% seamless wrap.
  // Physical scale: 1 tile = 1.68m wide (8 bricks x 21cm) x 1.20m high (16 courses x 7.5cm).
  const c29 = document.createElement('canvas');
  c29.width = 512;
  c29.height = 512;
  const g29 = c29.getContext('2d')!;
  g29.fillStyle = '#c5bbb0'; // Recessed lime-sand mortar bed
  g29.fillRect(0, 0, 512, 512);
  // Fine sand-grain texture inside mortar joints (batched)
  g29.fillStyle = 'rgba(90,80,70,0.12)';
  for (let m = 0; m < 220; m++) {
    g29.fillRect((m * 194) % 512, (m * 326) % 512, 2, 2);
  }
  g29.fillStyle = 'rgba(255,250,244,0.14)';
  for (let m = 0; m < 220; m++) {
    g29.fillRect((m * 194 + 97) % 512, (m * 326 + 163) % 512, 2, 2);
  }
  const brickColors = [
    '#9d5e46',
    '#8c513b',
    '#aa6a50',
    '#7c4633',
    '#955942',
    '#b1745a',
    '#683b2c', // occasional kiln-fired clinker brick
    '#a3634a',
  ];
  const stepX = 64; // 512 / 8 = 64px exact
  const stepY = 32; // 512 / 16 = 32px exact
  const mortarW = 6;
  const mortarH = 6;
  const brickW = stepX - mortarW; // 58px
  const brickH = stepY - mortarH; // 26px
  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * (stepX / 2); // 0 or 32px
    const py = row * stepY + mortarH / 2;
    for (let col = -1; col <= 8; col++) {
      const px = col * stepX + offset + mortarW / 2;
      // Wrap col index mod 8 so left/right edges at x=0 and x=512 have identical brick color
      const wrappedCol = ((col % 8) + 8) % 8;
      const tone = brickColors[(row * 5 + wrappedCol * 3 + (row % 3)) % brickColors.length];

      // Recessed mortar drop-shadow along top & left of brick
      g29.fillStyle = 'rgba(38, 22, 14, 0.32)';
      g29.fillRect(px - 1, py - 1, brickW + 2, brickH + 2);

      // Main kiln brick face
      g29.fillStyle = tone;
      g29.fillRect(px, py, brickW, brickH);

      // Subtle weathered clay mottling & Soho limewash patina inside each brick
      const patina = (row * 7 + wrappedCol * 11) % 5;
      g29.fillStyle =
        patina === 0
          ? 'rgba(248, 238, 226, 0.18)'
          : patina === 1
          ? 'rgba(42, 20, 12, 0.16)'
          : 'rgba(255, 235, 218, 0.08)';
      g29.fillRect(px + 3, py + 3, brickW - 6, brickH - 6);

      // Creased clay firing striations
      g29.fillStyle = 'rgba(52, 24, 14, 0.15)';
      g29.fillRect(px + 5, py + 11, brickW - 10, 2);
      g29.fillStyle = 'rgba(255, 242, 228, 0.16)';
      g29.fillRect(px + 1, py + 1, brickW - 2, 2);
    }
  }
  const loftBrick = finalizeTexture(c29, anisotropy, 1, 1);
  loftBrick.wrapS = THREE.RepeatWrapping;
  loftBrick.wrapT = THREE.RepeatWrapping;

  // 30. Urban Honed Micro-Cement Flooring (Plan 8 · Loft Studio)
  const c30 = document.createElement('canvas');
  c30.width = 512;
  c30.height = 512;
  const g30 = c30.getContext('2d')!;
  g30.fillStyle = '#5a5752';
  g30.fillRect(0, 0, 512, 512);
  g30.fillStyle = 'rgba(255,250,242,0.05)';
  for (let i = 0; i < 150; i++) {
    const rx = (i * 103) % 512;
    const ry = (i * 179 + (i % 11) * 19) % 512;
    g30.beginPath();
    g30.arc(rx, ry, 14 + (i % 28), 0, Math.PI * 2);
    g30.fill();
  }
  g30.fillStyle = 'rgba(26,24,22,0.065)';
  for (let i = 0; i < 150; i++) {
    const rx = (i * 149 + 37) % 512;
    const ry = (i * 211 + (i % 7) * 23) % 512;
    g30.beginPath();
    g30.arc(rx, ry, 14 + (i % 28), 0, Math.PI * 2);
    g30.fill();
  }
  // Precision architectural control-joint grid + subtle brass-oxidized saw-cut bevels
  g30.strokeStyle = 'rgba(28,26,23,0.28)';
  g30.lineWidth = 1.6;
  g30.strokeRect(1, 1, 254, 254);
  g30.strokeRect(257, 1, 254, 254);
  g30.strokeRect(1, 257, 254, 254);
  g30.strokeRect(257, 257, 254, 254);
  const microCement = finalizeTexture(c30, anisotropy, 9, 20);

  // 31. Italian Verde Alpi Deep Emerald Breccia Marble
  const c31 = document.createElement('canvas');
  c31.width = 256;
  c31.height = 256;
  const g31 = c31.getContext('2d')!;
  const verdeGrad = g31.createLinearGradient(0, 0, 256, 256);
  verdeGrad.addColorStop(0, '#0f3025');
  verdeGrad.addColorStop(0.45, '#133a2d');
  verdeGrad.addColorStop(0.75, '#0c281f');
  verdeGrad.addColorStop(1, '#113428');
  g31.fillStyle = verdeGrad;
  g31.fillRect(0, 0, 256, 256);
  g31.fillStyle = 'rgba(6, 20, 15, 0.22)';
  for (let i = 0; i < 60; i++) {
    g31.beginPath();
    g31.arc((i * 89) % 256, (i * 137) % 256, 8 + (i % 20), 0, Math.PI * 2);
    g31.fill();
  }
  g31.fillStyle = 'rgba(34, 92, 70, 0.16)';
  for (let i = 0; i < 60; i++) {
    g31.beginPath();
    g31.arc((i * 73 + 29) % 256, (i * 113 + 17) % 256, 8 + (i % 20), 0, Math.PI * 2);
    g31.fill();
  }
  // Dramatic diagonally branching white & champagne-gold calcite marble veins
  for (let v = 0; v < 22; v++) {
    const startX = ((v * 67) % 620) - 60;
    const startY = (v % 2 === 0 ? 0 : (v * 43) % 256);
    const isGoldVein = v % 4 === 0;
    g31.strokeStyle = isGoldVein
      ? 'rgba(226, 190, 116, 0.48)'
      : v % 2 === 0
      ? 'rgba(242, 248, 244, 0.52)'
      : 'rgba(168, 212, 192, 0.28)';
    g31.lineWidth = isGoldVein ? 1.6 : v % 3 === 0 ? 2.4 : 1.1;
    g31.beginPath();
    let vx = startX;
    let vy = startY;
    g31.moveTo(vx, vy);
    for (let seg = 0; seg < 10; seg++) {
      vx += 24 + ((v * 13 + seg * 17) % 34);
      vy += 28 + ((v * 19 + seg * 11) % 38) - 10;
      g31.quadraticCurveTo(
        vx - 12 + Math.sin(v + seg) * 10,
        vy - 10 + Math.cos(v * 2 + seg) * 10,
        vx,
        vy
      );
    }
    g31.stroke();
  }
  // Subtle cut-slab architectural joint bevel with fine satin-gold inlay seam
  g31.strokeStyle = 'rgba(214, 178, 104, 0.28)';
  g31.lineWidth = 1.4;
  g31.strokeRect(1, 1, 254, 254);
  g31.strokeRect(257, 1, 254, 254);
  g31.strokeRect(1, 257, 254, 254);
  g31.strokeRect(257, 257, 254, 254);
  const verdeMarble = finalizeTexture(c31, anisotropy, 4, 4);

  // 32. Gangnam Prime Tower Large-Format 600x1200mm Porcelain Lobby Tile (repeat: 12, 28)
  const c32 = document.createElement('canvas');
  c32.width = 512;
  c32.height = 512;
  const g32 = c32.getContext('2d')!;
  g32.fillStyle = '#E8E4DE';
  g32.fillRect(0, 0, 512, 512);
  // 4 cols (128px) x 2 rows (256px) -> exact 600x1200mm (1:2) rectangular slab proportion
  const pCols = 4;
  const pRows = 2;
  const pw = 512 / pCols;
  const ph = 512 / pRows;
  for (let row = 0; row < pRows; row++) {
    for (let col = 0; col < pCols; col++) {
      const tx = col * pw;
      const ty = row * ph;
      // Subtle per-tile warm limestone variation
      const delta = ((row * 3 + col * 5) % 4) - 1.5;
      g32.fillStyle = delta > 0 ? 'rgba(255,252,248,0.08)' : 'rgba(130,122,110,0.05)';
      g32.fillRect(tx, ty, pw, ph);
      // Warm-stone vein clouds (opacity 0.06~0.10) clipped to tile
      g32.save();
      g32.beginPath();
      g32.rect(tx, ty, pw, ph);
      g32.clip();
      for (let v = 0; v < 24; v++) {
        const vx = tx + ((v * 53 + col * 37) % pw);
        const vy = ty + ((v * 89 + row * 61) % ph);
        const vr = 14 + (v % 22);
        const alpha = 0.06 + ((v % 5) * 0.01);
        const vg = g32.createRadialGradient(vx, vy, 2, vx, vy, vr);
        vg.addColorStop(0, v % 2 === 0 ? `rgba(255,253,249,${alpha})` : `rgba(176,168,156,${alpha})`);
        vg.addColorStop(1, 'rgba(232,228,222,0)');
        g32.fillStyle = vg;
        g32.beginPath();
        g32.arc(vx, vy, vr, 0, Math.PI * 2);
        g32.fill();
      }
      g32.restore();
    }
  }
  // Crisp 1.5px #CFC9C0 tile seams
  g32.strokeStyle = '#CFC9C0';
  g32.lineWidth = 1.5;
  for (let c = 0; c <= pCols; c++) {
    const x = Math.min(511.25, Math.max(0.75, c * pw));
    g32.beginPath();
    g32.moveTo(x, 0);
    g32.lineTo(x, 512);
    g32.stroke();
  }
  for (let r = 0; r <= pRows; r++) {
    const y = Math.min(511.25, Math.max(0.75, r * ph));
    g32.beginPath();
    g32.moveTo(0, y);
    g32.lineTo(512, y);
    g32.stroke();
  }
  const porcelainTile = finalizeTexture(c32, anisotropy, 12, 28);

  // 33. High-Density Linear-Woven Two-Tone Workzone Modular Carpet Tile (500x500mm, tintable #D8DCE0)
  const c33 = document.createElement('canvas');
  c33.width = 512;
  c33.height = 512;
  const g33 = c33.getContext('2d')!;
  g33.fillStyle = '#D8DCE0';
  g33.fillRect(0, 0, 512, 512);
  // 2x2 500x500mm carpet tiles (256x256px each) with orthogonal woven stripes (±8 luminance)
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const x0 = tx * 256;
      const y0 = ty * 256;
      const horiz = (tx + ty) % 2 === 0;
      for (let i = 0; i < 256; i += 4) {
        const vDelta = ((i * 7 + tx * 11 + ty * 5) % 17) - 8; // ±8 luminance deviation
        const base = 216 + vDelta;
        g33.fillStyle = `rgb(${base}, ${base + 4}, ${base + 8})`;
        if (horiz) {
          g33.fillRect(x0, y0 + i, 256, 2);
        } else {
          g33.fillRect(x0 + i, y0, 2, 256);
        }
      }
      // Cross-tuft subtle micro weave
      g33.fillStyle = 'rgba(0,0,0,0.035)';
      for (let k = 0; k < 256; k += 8) {
        if (horiz) g33.fillRect(x0 + k, y0, 1, 256);
        else g33.fillRect(x0, y0 + k, 256, 1);
      }
    }
  }
  // 500x500mm modular tile grid seams
  g33.strokeStyle = 'rgba(130,136,144,0.36)';
  g33.lineWidth = 1.6;
  g33.strokeRect(0.8, 0.8, 254.4, 254.4);
  g33.strokeRect(256.8, 0.8, 254.4, 254.4);
  g33.strokeRect(0.8, 256.8, 254.4, 254.4);
  g33.strokeRect(256.8, 256.8, 254.4, 254.4);
  const carpetTwoTone = finalizeTexture(c33, anisotropy, 16, 36);

  // 34. Honed Natural Granite / Basalt Stone Slab Tile (GRC Plan 6 & Parc1 Plan 2, repeat: 10, 24)
  const c34 = document.createElement('canvas');
  c34.width = 512;
  c34.height = 512;
  const g34 = c34.getContext('2d')!;
  g34.fillStyle = '#9FA5AC';
  g34.fillRect(0, 0, 512, 512);
  // Natural mineral speckles: dark mica (#525860) and bright quartz (#C5CBD2) batched by color
  const graniteSpecks = ['#525860', '#C5CBD2', 'rgba(128,134,142,0.45)'];
  for (let c = 0; c < graniteSpecks.length; c++) {
    g34.fillStyle = graniteSpecks[c];
    for (let k = 0; k < 550; k++) {
      const i = k * 3 + c;
      const sx = (i * 131 + (i % 13) * 19) % 512;
      const sy = (i * 211 + Math.floor(i / 17) * 29) % 512;
      const sz = 1.5 + (i % 2);
      g34.fillRect(sx, sy, sz, sz);
    }
  }
  // Subtle large stone slab mottling
  g34.fillStyle = 'rgba(210,216,222,0.05)';
  for (let i = 0; i < 45; i++) {
    g34.beginPath();
    g34.arc((i * 97) % 512, (i * 151) % 512, 18 + (i % 26), 0, Math.PI * 2);
    g34.fill();
  }
  g34.fillStyle = 'rgba(62,68,74,0.05)';
  for (let i = 0; i < 45; i++) {
    g34.beginPath();
    g34.arc((i * 113 + 31) % 512, (i * 173 + 19) % 512, 18 + (i % 26), 0, Math.PI * 2);
    g34.fill();
  }
  // Crisp 2px architectural stone slab joints (2x2 large slabs)
  g34.strokeStyle = 'rgba(66,72,78,0.42)';
  g34.lineWidth = 2;
  g34.strokeRect(1, 1, 254, 254);
  g34.strokeRect(257, 1, 254, 254);
  g34.strokeRect(1, 257, 254, 254);
  g34.strokeRect(257, 257, 254, 254);
  const graniteHoned = finalizeTexture(c34, anisotropy, 10, 24);

  // 35. Acoustic Soft-Cell Linen Mesh Fabric Wall Panel (Amorepacific Plan 7 & Parc1 Plan 2, repeat: 8, 4)
  const c35 = document.createElement('canvas');
  c35.width = 512;
  c35.height = 512;
  const g35 = c35.getContext('2d')!;
  g35.fillStyle = '#E8E4DC';
  g35.fillRect(0, 0, 512, 512);
  // Fine orthogonal linen weave threads
  for (let y = 0; y < 512; y += 4) {
    g35.fillStyle = y % 8 === 0 ? 'rgba(148,140,128,0.09)' : 'rgba(255,253,248,0.12)';
    g35.fillRect(0, y, 512, 1.5);
  }
  for (let x = 0; x < 512; x += 4) {
    g35.fillStyle = x % 8 === 0 ? 'rgba(136,128,116,0.08)' : 'rgba(255,253,248,0.10)';
    g35.fillRect(x, 0, 1.5, 512);
  }
  // 600x1200mm acoustic panel module shadow borders (4 cols x 2 rows = 128x256px)
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const mx = c * 128;
      const my = r * 256;
      g35.strokeStyle = 'rgba(110,104,94,0.34)';
      g35.lineWidth = 2;
      g35.strokeRect(mx + 1, my + 1, 126, 254);
      g35.strokeStyle = 'rgba(255,253,250,0.42)';
      g35.lineWidth = 1;
      g35.strokeRect(mx + 3, my + 3, 122, 250);
    }
  }
  const softCellFabric = finalizeTexture(c35, anisotropy, 8, 4);

  // 36. Creative Zone Artificial Turf Grass Floor (Samsung R&D 마루방 Plan 4, repeat: 10, 10)
  const c36 = document.createElement('canvas');
  c36.width = 512;
  c36.height = 512;
  const g36 = c36.getContext('2d')!;
  g36.fillStyle = '#4E7B48';
  g36.fillRect(0, 0, 512, 512);
  const turfShades = ['#3E6839', '#65925B', '#78A16B', '#487442'];
  // Deterministic 2,800 grass fiber strokes batched into 4 paths (50x faster than per-stroke calls)
  let seed36 = 1337;
  const nextRand36 = () => {
    seed36 = (seed36 * 1664525 + 1013904223) >>> 0;
    return seed36 / 4294967296;
  };
  g36.lineWidth = 1.6;
  for (let shadeIdx = 0; shadeIdx < turfShades.length; shadeIdx++) {
    g36.strokeStyle = turfShades[shadeIdx];
    g36.beginPath();
    for (let i = 0; i < 700; i++) {
      const gx = nextRand36() * 512;
      const gy = nextRand36() * 512;
      const ang = (nextRand36() - 0.5) * Math.PI;
      const len = 3.5 + nextRand36() * 6.5;
      g36.moveTo(gx, gy);
      g36.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len);
    }
    g36.stroke();
  }
  const artificialTurf = finalizeTexture(c36, anisotropy, 10, 10);

  // 37. Brushed Hairline Stainless Steel (Seongsu Espresso Bar Plan 8 · Parc1 Plan 2 · GRC Plan 6, repeat: 4, 4)
  const c37 = document.createElement('canvas');
  c37.width = 256;
  c37.height = 256;
  const g37 = c37.getContext('2d')!;
  g37.fillStyle = '#D4D8DC';
  g37.fillRect(0, 0, 256, 256);
  // Subtle directional satin sheen gradient
  const hg37 = g37.createLinearGradient(0, 0, 256, 0);
  hg37.addColorStop(0, 'rgba(255,255,255,0.06)');
  hg37.addColorStop(0.45, 'rgba(255,255,255,0.16)');
  hg37.addColorStop(0.55, 'rgba(180,188,196,0.10)');
  hg37.addColorStop(1, 'rgba(255,255,255,0.06)');
  g37.fillStyle = hg37;
  g37.fillRect(0, 0, 256, 256);
  // Pre-allocated brushed metal streak palette (eliminates per-pixel string allocations)
  const steelPalette = ['#c6ccd2', '#cdd3d9', '#d6dce2', '#dfe4ea', '#e6ebf0'];
  for (let p = 0; p < steelPalette.length; p++) {
    g37.fillStyle = steelPalette[p];
    for (let y = p; y < 256; y += steelPalette.length) {
      for (let s = 0; s < 3; s++) {
        const sx = (y * 53 + s * 89) % 256;
        const sw = 32 + ((y * 19 + s * 37) % 92);
        g37.fillRect(sx, y, Math.min(sw, 256 - sx), 1);
        if (sx + sw > 256) {
          g37.fillRect(0, y, sx + sw - 256, 1);
        }
      }
    }
  }
  const hairlineSteel = finalizeTexture(c37, anisotropy, 4, 4);

  const all = [
    sandwich,
    oakTamba,
    frostedBand,
    oakFloor,
    grayTile,
    lightTile,
    screenUI,
    vcGridUI,
    presentationUI,
    carpetTile,
    chevronWood,
    terrazzoLight,
    hdCafeBrand,
    wovenRug,
    galleryArt1,
    galleryArt2,
    concreteFormwork,
    travertineVein,
    herringboneParquet,
    brushedTitanium,
    smartKioskUI,
    smartKioskPortraitUI,
    whiteboardDiagram,
    cafeMenuBoard,
    biophilicWallTex,
    samsungIdentityTex,
    teakDeck,
    ashPlank,
    limewashPlaster,
    loftBrick,
    microCement,
    verdeMarble,
    porcelainTile,
    carpetTwoTone,
    graniteHoned,
    softCellFabric,
    artificialTurf,
    hairlineSteel,
  ];

  return {
    sandwich,
    oakTamba,
    frostedBand,
    oakFloor,
    grayTile,
    lightTile,
    screenUI,
    vcGridUI,
    presentationUI,
    carpetTile,
    chevronWood,
    terrazzoLight,
    hdCafeBrand,
    wovenRug,
    galleryArt1,
    galleryArt2,
    concreteFormwork,
    travertineVein,
    herringboneParquet,
    brushedTitanium,
    smartKioskUI,
    smartKioskPortraitUI,
    whiteboardDiagram,
    cafeMenuBoard,
    biophilicWallTex,
    samsungIdentityTex,
    teakDeck,
    ashPlank,
    limewashPlaster,
    loftBrick,
    microCement,
    verdeMarble,
    porcelainTile,
    carpetTwoTone,
    graniteHoned,
    softCellFabric,
    artificialTurf,
    hairlineSteel,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}

function drawSignToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  bg: string,
  fg: string,
  fontSize: number
) {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  ctx.fillStyle = fg;
  // Auto-fit slightly if text is long
  const adjustedSize = text.length > 22 ? Math.max(20, fontSize - 5) : fontSize;
  ctx.font = `700 ${adjustedSize}px "Noto Sans KR", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
}

/**
 * Generates crisp signage meshes (room plates, fire hydrant labels, meter markers).
 * Supports live text updates via `updateSignMeshText` when switching room naming themes.
 */
export function createSignMesh(
  text: string,
  w = 1.2,
  h = 0.28,
  bg = '#1e3a8a',
  fg = '#ffffff',
  fontSize = 42,
  anisotropy = 4
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  drawSignToCanvas(c, text, bg, fg, fontSize);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const mat = new THREE.MeshBasicMaterial({ map });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), mat);
  mesh.userData.signCanvas = c;
  mesh.userData.signStyle = { bg, fg, fontSize };
  return mesh;
}

/**
 * Redraws an existing 3D sign mesh's CanvasTexture in-place (zero geometry rebuild, zero memory leak).
 */
export function updateSignMeshText(mesh: THREE.Mesh, nextText: string) {
  const canvas = mesh.userData.signCanvas as HTMLCanvasElement | undefined;
  const style = mesh.userData.signStyle as { bg: string; fg: string; fontSize: number } | undefined;
  if (!canvas || !style) return;
  drawSignToCanvas(canvas, nextText, style.bg, style.fg, style.fontSize);
  const mat = mesh.material as THREE.MeshBasicMaterial;
  if (mat && mat.map) {
    mat.map.needsUpdate = true;
  }
}

/**
 * Generates the flagship high-DPI (1024x256) architectural fascia signboard
 * mounted above the main building entrance ("동반성장부 · 상생협력부").
 */
export function createEntrancePortalSignMesh(
  w = 3.6,
  h = 0.72,
  anisotropy = 4
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Deep HD corporate navy gradient fascia
  const bg = ctx.createLinearGradient(0, 0, 1024, 256);
  bg.addColorStop(0, '#0a1e4d');
  bg.addColorStop(0.5, '#12337d');
  bg.addColorStop(1, '#091a42');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  // Satin champagne-gold double architectural trim frame
  ctx.strokeStyle = '#d4af6a';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 236);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 984, 216);

  // Top small corporate emblem header
  ctx.fillStyle = '#93c5fd';
  ctx.font = '700 22px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HD HYUNDAI SAMHO  ·  MAIN ENTRANCE', 512, 54);

  // Crisp primary Korean department title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Noto Sans KR", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('동반성장부 · 상생협력부', 512, 134);

  // Clean gold accent rule + bilingual subtitle
  ctx.fillStyle = '#d4af6a';
  ctx.fillRect(302, 182, 420, 3);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 21px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.fillText('PARTNER GROWTH & WIN-WIN COOPERATION DIVISION', 512, 208);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const mat = new THREE.MeshBasicMaterial({ map });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), mat);
}

/**
 * Rescales BoxGeometry UVs to exact metric physical dimensions for every mesh using `brickTex`
 * so that 1 texture tile = `tileWidthM` (1.68m = 8 bricks × 21cm) × `tileHeightM` (1.20m = 16 courses × 7.5cm).
 * Prevents bricks from stretching on long perimeter/divider walls or compressing on narrow piers/columns.
 */
export function applyMetricBrickUVs(
  root: THREE.Object3D,
  brickTex: THREE.Texture,
  tileWidthM = 1.68,
  tileHeightM = 1.2
) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (!(obj.geometry instanceof THREE.BoxGeometry)) return;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const usesBrick = mats.some(
      (m) => m && (m as THREE.MeshStandardMaterial).map === brickTex
    );
    if (!usesBrick) return;
    if (obj.geometry.userData.metricBrickUVApplied) return;

    const uv = obj.geometry.getAttribute('uv');
    if (!uv || uv.count !== 24) return;

    const p = obj.geometry.parameters;
    const w = (p.width ?? 1) * Math.abs(obj.scale.x);
    const h = (p.height ?? 1) * Math.abs(obj.scale.y);
    const d = (p.depth ?? 1) * Math.abs(obj.scale.z);

    for (let i = 0; i < 24; i++) {
      const u0 = uv.getX(i);
      const v0 = uv.getY(i);
      if (i < 8) {
        // +X and -X faces: horizontal U along Z (d), vertical V along Y (h)
        uv.setXY(i, (u0 * d) / tileWidthM, (v0 * h) / tileHeightM);
      } else if (i < 16) {
        // +Y and -Y faces: horizontal U along X (w), vertical V along Z (d)
        uv.setXY(i, (u0 * w) / tileWidthM, (v0 * d) / tileHeightM);
      } else {
        // +Z and -Z faces: horizontal U along X (w), vertical V along Y (h)
        uv.setXY(i, (u0 * w) / tileWidthM, (v0 * h) / tileHeightM);
      }
    }
    uv.needsUpdate = true;
    obj.geometry.userData.metricBrickUVApplied = true;
  });
}


