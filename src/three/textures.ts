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
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));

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

  // 3. Frosted gradient architectural glass band (After mode smart-office partitions)
  const c3 = document.createElement('canvas');
  c3.width = 64;
  c3.height = 256;
  const g3 = c3.getContext('2d')!;
  const gr3 = g3.createLinearGradient(0, 0, 0, 256);
  gr3.addColorStop(0.0, 'rgba(224,242,254,0.12)');
  gr3.addColorStop(0.52, 'rgba(224,242,254,0.14)');
  gr3.addColorStop(0.6, 'rgba(255,255,255,0.78)');
  gr3.addColorStop(0.76, 'rgba(255,255,255,0.80)');
  gr3.addColorStop(0.84, 'rgba(224,242,254,0.16)');
  gr3.addColorStop(1.0, 'rgba(224,242,254,0.14)');
  g3.fillStyle = gr3;
  g3.fillRect(0, 0, 64, 256);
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
  tiles.forEach((t) => {
    g12.fillStyle = t.bg;
    g12.fillRect(t.x, t.y, 236, 102);
    g12.strokeStyle = t.accent;
    g12.lineWidth = 2;
    g12.strokeRect(t.x, t.y, 236, 102);
    // Stylized silhouette head + shoulders
    g12.fillStyle = 'rgba(226,232,240,0.28)';
    g12.beginPath();
    g12.arc(t.x + 118, t.y + 38, 18, 0, Math.PI * 2);
    g12.fill();
    g12.beginPath();
    g12.ellipse(t.x + 118, t.y + 82, 34, 22, 0, Math.PI, Math.PI * 2);
    g12.fill();
    // Bottom nameplate
    g12.fillStyle = 'rgba(9,15,29,0.75)';
    g12.fillRect(t.x + 6, t.y + 76, 130, 20);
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
  // Left chart panel
  g13.fillStyle = '#162036';
  g13.fillRect(20, 62, 290, 206);
  const barColors = ['#38bdf8', '#10b981', '#38bdf8', '#10b981', '#6366f1', '#22c55e'];
  const barHeights = [72, 108, 94, 134, 122, 152];
  barHeights.forEach((bh, i) => {
    g13.fillStyle = barColors[i];
    g13.fillRect(42 + i * 42, 240 - bh, 26, bh);
  });
  // Right KPI cards
  const kpis = [
    { y: 62, title: '협력사 상생 지수', val: '96.4%', color: '#34d399' },
    { y: 134, title: '안전·품질 협업 과제', val: '42 건', color: '#38bdf8' },
    { y: 206, title: '공동 근로복지 지원', val: '100%', color: '#fbbf24' },
  ];
  kpis.forEach((k) => {
    g13.fillStyle = '#162036';
    g13.fillRect(326, k.y, 166, 60);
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
  const c15 = document.createElement('canvas');
  c15.width = 384;
  c15.height = 256;
  const g15 = c15.getContext('2d')!;
  g15.fillStyle = '#f4efe6';
  g15.fillRect(0, 0, 384, 256);
  // Subtle canvas linen grain
  for (let y = 0; y < 256; y += 4) {
    g15.fillStyle = 'rgba(120,105,85,0.04)';
    g15.fillRect(0, y, 384, 1);
  }
  // Terracotta-ochre architectural arch
  g15.fillStyle = '#b98454';
  g15.beginPath();
  g15.arc(140, 155, 76, Math.PI, 0);
  g15.lineTo(216, 224);
  g15.lineTo(64, 224);
  g15.closePath();
  g15.fill();
  // Deep slate monolith
  g15.fillStyle = '#1e2c3f';
  g15.fillRect(182, 54, 128, 170);
  // Champagne gold geometric sun disc & linework
  g15.fillStyle = '#d4b47c';
  g15.beginPath();
  g15.arc(286, 94, 28, 0, Math.PI * 2);
  g15.fill();
  g15.strokeStyle = '#f4efe6';
  g15.lineWidth = 3;
  g15.beginPath();
  g15.moveTo(46, 178);
  g15.lineTo(338, 178);
  g15.stroke();
  const galleryArt1 = finalizeTexture(c15, anisotropy, 1, 1);

  // 16. Architectural Gallery Art 2 (Maritime Horizon · HD Hyundai Samho Heritage Abstraction)
  const c16 = document.createElement('canvas');
  c16.width = 384;
  c16.height = 256;
  const g16 = c16.getContext('2d')!;
  const skyGrad = g16.createLinearGradient(0, 0, 0, 140);
  skyGrad.addColorStop(0, '#eef3f8');
  skyGrad.addColorStop(1, '#dce6f2');
  g16.fillStyle = skyGrad;
  g16.fillRect(0, 0, 384, 256);
  // Champagne sun reflection
  g16.fillStyle = '#cfa96c';
  g16.beginPath();
  g16.arc(276, 82, 34, 0, Math.PI * 2);
  g16.fill();
  // Deep oceanic wave bands
  const waves = [
    { y: 132, h: 42, color: '#2b4c7e' },
    { y: 162, h: 44, color: '#1b355c' },
    { y: 196, h: 60, color: '#12243f' },
  ];
  waves.forEach((w, idx) => {
    g16.fillStyle = w.color;
    g16.beginPath();
    g16.moveTo(0, w.y);
    g16.quadraticCurveTo(110, w.y - 14 + idx * 5, 220, w.y + 8);
    g16.quadraticCurveTo(310, w.y + 20, 384, w.y - 6);
    g16.lineTo(384, 256);
    g16.lineTo(0, 256);
    g16.closePath();
    g16.fill();
  });
  // Crisp geometric architectural white line
  g16.strokeStyle = 'rgba(255,255,255,0.65)';
  g16.lineWidth = 2.5;
  g16.beginPath();
  g16.moveTo(36, 134);
  g16.lineTo(348, 134);
  g16.stroke();
  const galleryArt2 = finalizeTexture(c16, anisotropy, 1, 1);

  // 17. Naver 1784 Exposed Architectural Board-Formed Concrete (panel joints + tie-cone holes)
  const c17 = document.createElement('canvas');
  c17.width = 512;
  c17.height = 512;
  const g17 = c17.getContext('2d')!;
  g17.fillStyle = '#d4d6d2';
  g17.fillRect(0, 0, 512, 512);
  // Subtle concrete tonal aggregate mottling
  for (let i = 0; i < 950; i++) {
    const rx = (i * 97) % 512;
    const ry = (i * 193 + Math.floor(i / 11) * 23) % 512;
    const w = 8 + (i % 24);
    const h = 4 + (i % 14);
    g17.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(90,94,90,0.06)';
    g17.fillRect(rx, ry, w, h);
  }
  // Formwork panel seams (2x2 architectural panels)
  g17.strokeStyle = 'rgba(72,76,72,0.32)';
  g17.lineWidth = 2;
  g17.strokeRect(1, 1, 254, 254);
  g17.strokeRect(257, 1, 254, 254);
  g17.strokeRect(1, 257, 254, 254);
  g17.strokeRect(257, 257, 254, 254);
  // Iconic architectural tie-cone holes (2 per panel row)
  const conePts = [
    [64, 64], [192, 64], [64, 192], [192, 192],
    [320, 64], [448, 64], [320, 192], [448, 192],
    [64, 320], [192, 320], [64, 448], [192, 448],
    [320, 320], [448, 320], [320, 448], [448, 448],
  ];
  conePts.forEach(([cx, cy]) => {
    g17.fillStyle = 'rgba(70,74,72,0.42)';
    g17.beginPath();
    g17.arc(cx, cy, 4.5, 0, Math.PI * 2);
    g17.fill();
    g17.fillStyle = 'rgba(255,255,255,0.22)';
    g17.beginPath();
    g17.arc(cx - 1, cy - 1, 2, 0, Math.PI * 2);
    g17.fill();
  });
  const concreteFormwork = finalizeTexture(c17, anisotropy, 6, 1.5);

  // 18. Italian Warm Veined Travertine Stone (Boutique Hotel Columns, Arches & Marble Counters)
  const c18 = document.createElement('canvas');
  c18.width = 256;
  c18.height = 256;
  const g18 = c18.getContext('2d')!;
  g18.fillStyle = '#e7dfd2';
  g18.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const wave = Math.sin(y * 0.14) * 0.5 + 0.5;
    g18.fillStyle =
      y % 9 === 0
        ? `rgba(155, 134, 108, ${0.14 + wave * 0.12})`
        : `rgba(255, 252, 245, ${0.1 + wave * 0.1})`;
    g18.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 160; i++) {
    const px = (i * 61) % 256;
    const py = (i * 89) % 256;
    g18.fillStyle = 'rgba(130,112,92,0.16)';
    g18.fillRect(px, py, 6 + (i % 10), 1.5);
  }
  const travertineVein = finalizeTexture(c18, anisotropy, 2, 2);

  // 19. Herringbone Smoked-Oak Architectural Parquet Floor (Boutique Lounge Edition)
  const c19 = document.createElement('canvas');
  c19.width = 256;
  c19.height = 256;
  const g19 = c19.getContext('2d')!;
  g19.fillStyle = '#a47d58';
  g19.fillRect(0, 0, 256, 256);
  const plankColors = ['#b48c64', '#9e7652', '#ab835d', '#8e6847'];
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 8; col++) {
      const px = col * 32;
      const py = row * 16;
      g19.fillStyle = plankColors[(row + col) % plankColors.length];
      g19.beginPath();
      if (col % 2 === 0) {
        g19.moveTo(px, py);
        g19.lineTo(px + 32, py + 12);
        g19.lineTo(px + 32, py + 28);
        g19.lineTo(px, py + 16);
      } else {
        g19.moveTo(px, py + 12);
        g19.lineTo(px + 32, py);
        g19.lineTo(px + 32, py + 16);
        g19.lineTo(px, py + 28);
      }
      g19.closePath();
      g19.fill();
      g19.strokeStyle = 'rgba(54,36,20,0.24)';
      g19.lineWidth = 1;
      g19.stroke();
    }
  }
  const herringboneParquet = finalizeTexture(c19, anisotropy, 12, 26);

  // 20. Samsung R&D Brushed Anodized Titanium-Silver Architectural Cladding
  const c20 = document.createElement('canvas');
  c20.width = 256;
  c20.height = 256;
  const g20 = c20.getContext('2d')!;
  const grad20 = g20.createLinearGradient(0, 0, 256, 0);
  grad20.addColorStop(0, '#cfd8e3');
  grad20.addColorStop(0.5, '#e6edf5');
  grad20.addColorStop(1, '#c3cedb');
  g20.fillStyle = grad20;
  g20.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    g20.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(71,85,105,0.06)';
    g20.fillRect(0, y, 256, 1);
  }
  g20.strokeStyle = 'rgba(51,65,85,0.25)';
  g20.lineWidth = 2;
  g20.strokeRect(1, 1, 254, 126);
  g20.strokeRect(1, 129, 254, 126);
  const brushedTitanium = finalizeTexture(c20, anisotropy, 3, 2);

  // 21. Samsung R&D Smart Wayfinding Kiosk & Media Wall 4K Interface
  const c21 = document.createElement('canvas');
  c21.width = 512;
  c21.height = 320;
  const g21 = c21.getContext('2d')!;
  const bg21 = g21.createLinearGradient(0, 0, 512, 320);
  bg21.addColorStop(0, '#071329');
  bg21.addColorStop(1, '#0f2752');
  g21.fillStyle = bg21;
  g21.fillRect(0, 0, 512, 320);
  // Subtle tech blueprint grid
  g21.strokeStyle = 'rgba(56,189,248,0.12)';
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
  g21.fillStyle = '#38bdf8';
  g21.fillRect(24, 24, 120, 4);
  g21.fillStyle = '#ffffff';
  g21.font = '700 22px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  g21.fillText('SMART CAMPUS DIRECTORY', 24, 58);
  g21.fillStyle = '#93c5fd';
  g21.font = '500 13px "Noto Sans KR", sans-serif';
  g21.fillText('동반성장부 · 상생협력부 · 회의실 실시간 예약 현황', 24, 82);
  // Stylized glowing interactive floor map graphic
  g21.strokeStyle = '#38bdf8';
  g21.lineWidth = 2;
  g21.strokeRect(26, 106, 290, 184);
  g21.fillStyle = 'rgba(56,189,248,0.18)';
  g21.fillRect(36, 118, 92, 68);
  g21.fillRect(136, 118, 168, 68);
  g21.fillStyle = 'rgba(16,185,129,0.22)';
  g21.fillRect(36, 206, 120, 72);
  g21.fillRect(164, 206, 140, 72);
  // Right live status pills
  [
    { y: 108, label: '동행홀 (50석)', status: '사용 가능', col: '#10b981' },
    { y: 168, label: '이음룸 (화상)', status: '회의 중', col: '#f59e0b' },
    { y: 228, label: '크리에이티브 라운지', status: '쾌적 · 22℃', col: '#38bdf8' },
  ].forEach((row) => {
    g21.fillStyle = 'rgba(15,23,42,0.78)';
    g21.fillRect(332, row.y, 156, 48);
    g21.fillStyle = row.col;
    g21.fillRect(332, row.y, 4, 48);
    g21.fillStyle = '#f8fafc';
    g21.font = '700 12px "Noto Sans KR", sans-serif';
    g21.fillText(row.label, 344, row.y + 20);
    g21.fillStyle = row.col;
    g21.font = '600 11px "Noto Sans KR", sans-serif';
    g21.fillText(row.status, 344, row.y + 38);
  });
  const smartKioskUI = finalizeTexture(c21, anisotropy, 1, 1);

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
