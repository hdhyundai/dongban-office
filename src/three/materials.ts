import * as THREE from 'three';
import type { ProceduralTextures } from './textures';

export interface MaterialLibrary {
  wood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  oakPanel: THREE.MeshStandardMaterial;
  metalGray: THREE.MeshStandardMaterial;
  chairBlk: THREE.MeshStandardMaterial;
  chairBlue: THREE.MeshStandardMaterial;
  chairTeal: THREE.MeshStandardMaterial;
  chairWhite: THREE.MeshStandardMaterial;
  monitor: THREE.MeshStandardMaterial;
  screen: THREE.MeshStandardMaterial;
  screenVC: THREE.MeshStandardMaterial;
  screenPresentation: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  whiteApp: THREE.MeshStandardMaterial;
  cabinetGray: THREE.MeshStandardMaterial;
  cabinetBeige: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelBeam: THREE.MeshStandardMaterial;
  alum: THREE.MeshStandardMaterial;
  glassClear: THREE.MeshPhysicalMaterial;
  glassFrosted: THREE.MeshPhysicalMaterial;
  wallSolid: THREE.MeshStandardMaterial;
  wallFadeable: THREE.MeshStandardMaterial;
  wallBeigeFadeable: THREE.MeshStandardMaterial;
  wallOakFadeable: THREE.MeshStandardMaterial;
  wallSandwichFadeable: THREE.MeshStandardMaterial;
  wallTambaFadeable: THREE.MeshStandardMaterial;
  // Modern Tech-HQ Remodel Interior Materials
  wallTechWhiteFadeable: THREE.MeshStandardMaterial;
  wallGreigeFadeable: THREE.MeshStandardMaterial;
  wallAcousticSlateFadeable: THREE.MeshStandardMaterial;
  wallTechWoodFadeable: THREE.MeshStandardMaterial;
  moldingDark: THREE.MeshStandardMaterial;
  moldingChampagne: THREE.MeshStandardMaterial;
  deskModernTop: THREE.MeshStandardMaterial;
  partFeltCharcoal: THREE.MeshStandardMaterial;
  partFeltSage: THREE.MeshStandardMaterial;
  partFeltIndigo: THREE.MeshStandardMaterial;
  colMat: THREE.MeshStandardMaterial;
  whiteBlind: THREE.MeshStandardMaterial;
  orangeBlind: THREE.MeshStandardMaterial;
  binderBlue: THREE.MeshStandardMaterial;
  jacketNavy: THREE.MeshStandardMaterial;
  jacketBeige: THREE.MeshStandardMaterial;
  leafGreen: THREE.MeshStandardMaterial;
  orangeBox: THREE.MeshStandardMaterial;
  trophyGold: THREE.MeshStandardMaterial;
  cushionCream: THREE.MeshStandardMaterial;
  terrazzoStone: THREE.MeshStandardMaterial;
  wovenRugMat: THREE.MeshStandardMaterial;
  galleryArt1Mat: THREE.MeshStandardMaterial;
  galleryArt2Mat: THREE.MeshStandardMaterial;
  warmLedGlow: THREE.MeshBasicMaterial;
  concreteArchitectural: THREE.MeshStandardMaterial;
  travertineMarble: THREE.MeshStandardMaterial;
  herringboneWood: THREE.MeshStandardMaterial;
  brushedTitaniumMat: THREE.MeshStandardMaterial;
  smartKioskScreen: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Centralized PBR material library.
 * Separates fadeable interior partition materials from solid exterior walls so
 * Wall-Transparency and X-Ray toggles never corrupt unrelated surfaces.
 */
export function createMaterialLibrary(tex: ProceduralTextures): MaterialLibrary {
  const mats: Omit<MaterialLibrary, 'dispose'> = {
    wood: new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.58, metalness: 0.04 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.52, metalness: 0.05 }),
    oakPanel: new THREE.MeshStandardMaterial({ color: 0xc89f72, roughness: 0.62, metalness: 0.03 }),
    metalGray: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.65 }),
    chairBlk: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.05 }),
    chairBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78, metalness: 0.04 }),
    chairTeal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.76, metalness: 0.04 }),
    chairWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.58, metalness: 0.05 }),
    monitor: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.35 }),
    screen: new THREE.MeshStandardMaterial({ map: tex.screenUI, roughness: 0.22, metalness: 0.05 }),
    screenVC: new THREE.MeshStandardMaterial({ map: tex.vcGridUI, roughness: 0.18, metalness: 0.05 }),
    screenPresentation: new THREE.MeshStandardMaterial({
      map: tex.presentationUI,
      roughness: 0.18,
      metalness: 0.05,
    }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.92 }),
    whiteApp: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.12 }),
    cabinetGray: new THREE.MeshStandardMaterial({ color: 0xb0b8c1, roughness: 0.42, metalness: 0.3 }),
    cabinetBeige: new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.48, metalness: 0.18 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.65 }),
    steelBeam: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.28, metalness: 0.72 }),
    alum: new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.3, metalness: 0.6 }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      map: tex.frostedBand,
      transparent: true,
      opacity: 0.78,
      roughness: 0.24,
      metalness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    wallSolid: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.02 }),
    wallFadeable: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.02 }),
    wallBeigeFadeable: new THREE.MeshStandardMaterial({ color: 0xebeae4, roughness: 0.82, metalness: 0.02 }),
    wallOakFadeable: new THREE.MeshStandardMaterial({ color: 0xc89f72, roughness: 0.65, metalness: 0.04 }),
    wallSandwichFadeable: new THREE.MeshStandardMaterial({
      map: tex.sandwich,
      color: 0xdbe5cf,
      roughness: 0.48,
      metalness: 0.1,
    }),
    wallTambaFadeable: new THREE.MeshStandardMaterial({
      map: tex.oakTamba,
      roughness: 0.62,
      metalness: 0.04,
    }),
    // Modern Corporate Office Palette: Warm Gallery White, Architectural Greige, Charcoal Acoustic & Moldings
    wallTechWhiteFadeable: new THREE.MeshStandardMaterial({
      color: 0xf6f5f2,
      roughness: 0.82,
      metalness: 0.01,
    }),
    wallGreigeFadeable: new THREE.MeshStandardMaterial({
      color: 0xdcd7ce,
      roughness: 0.84,
      metalness: 0.02,
    }),
    wallAcousticSlateFadeable: new THREE.MeshStandardMaterial({
      color: 0x2a323f,
      roughness: 0.9,
      metalness: 0.05,
    }),
    wallTechWoodFadeable: new THREE.MeshStandardMaterial({
      map: tex.oakTamba,
      color: 0xe4c7a6,
      roughness: 0.54,
      metalness: 0.04,
    }),
    moldingDark: new THREE.MeshStandardMaterial({
      color: 0x1e242d,
      roughness: 0.34,
      metalness: 0.58,
    }),
    moldingChampagne: new THREE.MeshStandardMaterial({
      color: 0xc4a882,
      roughness: 0.28,
      metalness: 0.72,
    }),
    deskModernTop: new THREE.MeshStandardMaterial({
      color: 0xfaf9f7,
      roughness: 0.34,
      metalness: 0.04,
    }),
    partFeltCharcoal: new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.9,
      metalness: 0.03,
    }),
    partFeltSage: new THREE.MeshStandardMaterial({
      color: 0x45706e,
      roughness: 0.88,
      metalness: 0.03,
    }),
    partFeltIndigo: new THREE.MeshStandardMaterial({
      color: 0x425b7e,
      roughness: 0.88,
      metalness: 0.03,
    }),
    colMat: new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.72, metalness: 0.02 }),
    whiteBlind: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, side: THREE.DoubleSide }),
    orangeBlind: new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78, side: THREE.DoubleSide }),
    binderBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 }),
    jacketNavy: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 }),
    jacketBeige: new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.85 }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }),
    orangeBox: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }),
    trophyGold: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 }),
    cushionCream: new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }),
    terrazzoStone: new THREE.MeshStandardMaterial({
      map: tex.terrazzoLight,
      color: 0xf8f6f2,
      roughness: 0.32,
      metalness: 0.04,
    }),
    wovenRugMat: new THREE.MeshStandardMaterial({
      map: tex.wovenRug,
      roughness: 0.92,
      metalness: 0.01,
    }),
    galleryArt1Mat: new THREE.MeshStandardMaterial({
      map: tex.galleryArt1,
      roughness: 0.65,
      metalness: 0.02,
    }),
    galleryArt2Mat: new THREE.MeshStandardMaterial({
      map: tex.galleryArt2,
      roughness: 0.65,
      metalness: 0.02,
    }),
    warmLedGlow: new THREE.MeshBasicMaterial({ color: 0xfff3d1 }),
    concreteArchitectural: new THREE.MeshStandardMaterial({
      map: tex.concreteFormwork,
      roughness: 0.86,
      metalness: 0.03,
    }),
    travertineMarble: new THREE.MeshStandardMaterial({
      map: tex.travertineVein,
      roughness: 0.36,
      metalness: 0.05,
    }),
    herringboneWood: new THREE.MeshStandardMaterial({
      map: tex.herringboneParquet,
      roughness: 0.44,
      metalness: 0.04,
    }),
    brushedTitaniumMat: new THREE.MeshStandardMaterial({
      map: tex.brushedTitanium,
      roughness: 0.26,
      metalness: 0.72,
    }),
    smartKioskScreen: new THREE.MeshStandardMaterial({
      map: tex.smartKioskUI,
      roughness: 0.16,
      metalness: 0.08,
    }),
  };

  return {
    ...mats,
    dispose: () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
