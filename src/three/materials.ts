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
  smartKioskPortraitScreen: THREE.MeshStandardMaterial;
  whiteboardMat: THREE.MeshStandardMaterial;
  cafeMenuMat: THREE.MeshStandardMaterial;
  biophilicWallMat: THREE.MeshStandardMaterial;
  samsungIdentityMat: THREE.MeshStandardMaterial;
  samsungBlueMat: THREE.MeshStandardMaterial;
  teakDeckMat: THREE.MeshStandardMaterial;
  ashWoodMat: THREE.MeshStandardMaterial;
  limewashMat: THREE.MeshStandardMaterial;
  loftBrickMat: THREE.MeshStandardMaterial;
  microCementMat: THREE.MeshStandardMaterial;
  bronzeTrimMat: THREE.MeshStandardMaterial;
  cognacLeatherMat: THREE.MeshStandardMaterial;
  verdeMarbleMat: THREE.MeshStandardMaterial;
  porcelainTileMat: THREE.MeshStandardMaterial;
  carpetOfficeMat: THREE.MeshStandardMaterial;
  graniteHonedMat: THREE.MeshStandardMaterial;
  softCellFabricMat: THREE.MeshStandardMaterial;
  turfMat: THREE.MeshStandardMaterial;
  hairlineSteelMat: THREE.MeshStandardMaterial;
  parc1RedSteelMat: THREE.MeshStandardMaterial;
  grcGridPanelMat: THREE.MeshStandardMaterial;
  birchWoodMat: THREE.MeshStandardMaterial;
  smokedOakMat: THREE.MeshStandardMaterial;
  obsidianStoneMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Centralized PBR material library.
 * Uses high-efficiency MeshStandardMaterial for opaque architectural surfaces
 * (fast shader compile & low GPU fill cost) and reserves MeshPhysicalMaterial
 * strictly for architectural glass.
 */
export function createMaterialLibrary(tex: ProceduralTextures): MaterialLibrary {
  const mats: Omit<MaterialLibrary, 'dispose'> = {
    wood: new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.36,
      metalness: 0.04,
      envMapIntensity: 0.72,
    }),
    darkWood: new THREE.MeshStandardMaterial({
      color: 0x4a3525,
      roughness: 0.3,
      metalness: 0.05,
      envMapIntensity: 0.82,
    }),
    oakPanel: new THREE.MeshStandardMaterial({
      color: 0xc89f72,
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.7,
    }),
    metalGray: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.26,
      metalness: 0.76,
      envMapIntensity: 1.0,
    }),
    chairBlk: new THREE.MeshStandardMaterial({
      color: 0x161d29,
      roughness: 0.62,
      metalness: 0.06,
      envMapIntensity: 0.48,
    }),
    chairBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78, metalness: 0.04 }),
    chairTeal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.76, metalness: 0.04 }),
    chairWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.58, metalness: 0.05 }),
    monitor: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.18,
      metalness: 0.45,
      envMapIntensity: 0.9,
    }),
    screen: new THREE.MeshStandardMaterial({
      map: tex.screenUI,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.screenUI,
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.08,
    }),
    screenVC: new THREE.MeshStandardMaterial({
      map: tex.vcGridUI,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.vcGridUI,
      emissiveIntensity: 0.56,
      roughness: 0.12,
      metalness: 0.08,
    }),
    screenPresentation: new THREE.MeshStandardMaterial({
      map: tex.presentationUI,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.presentationUI,
      emissiveIntensity: 0.58,
      roughness: 0.12,
      metalness: 0.08,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xeaf0f6,
      roughness: 0.1,
      metalness: 0.94,
      envMapIntensity: 1.25,
    }),
    whiteApp: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.08,
      envMapIntensity: 0.8,
    }),
    cabinetGray: new THREE.MeshStandardMaterial({
      color: 0xb0b8c1,
      roughness: 0.34,
      metalness: 0.34,
      envMapIntensity: 0.72,
    }),
    cabinetBeige: new THREE.MeshStandardMaterial({
      color: 0xd8cfc2,
      roughness: 0.38,
      metalness: 0.2,
      envMapIntensity: 0.65,
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x2c3849,
      roughness: 0.24,
      metalness: 0.76,
      envMapIntensity: 1.0,
    }),
    steelBeam: new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.24,
      metalness: 0.78,
      envMapIntensity: 0.95,
    }),
    alum: new THREE.MeshStandardMaterial({
      color: 0xdfe6ee,
      roughness: 0.2,
      metalness: 0.82,
      envMapIntensity: 1.15,
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xd4f1ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.05,
      reflectivity: 0.92,
      envMapIntensity: 1.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      map: tex.frostedBand,
      transparent: true,
      opacity: 0.82,
      roughness: 0.18,
      metalness: 0.04,
      reflectivity: 0.82,
      envMapIntensity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    wallSolid: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76, metalness: 0.02 }),
    wallFadeable: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76, metalness: 0.02 }),
    wallBeigeFadeable: new THREE.MeshStandardMaterial({ color: 0xebeae4, roughness: 0.74, metalness: 0.03 }),
    wallOakFadeable: new THREE.MeshStandardMaterial({
      color: 0xc89f72,
      roughness: 0.44,
      metalness: 0.04,
      envMapIntensity: 0.62,
    }),
    wallSandwichFadeable: new THREE.MeshStandardMaterial({
      map: tex.sandwich,
      color: 0xdbe5cf,
      roughness: 0.48,
      metalness: 0.1,
    }),
    wallTambaFadeable: new THREE.MeshStandardMaterial({
      map: tex.oakTamba,
      bumpMap: tex.oakTamba,
      bumpScale: 0.014,
      roughness: 0.44,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
    // Modern Corporate Office Palette: Warm Gallery White, Architectural Greige, Charcoal Acoustic & Moldings
    wallTechWhiteFadeable: new THREE.MeshStandardMaterial({
      color: 0xf6f5f2,
      roughness: 0.66,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
    wallGreigeFadeable: new THREE.MeshStandardMaterial({
      color: 0xdcd7ce,
      roughness: 0.64,
      metalness: 0.03,
      envMapIntensity: 0.55,
    }),
    wallAcousticSlateFadeable: new THREE.MeshStandardMaterial({
      color: 0x2a323f,
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.35,
    }),
    wallTechWoodFadeable: new THREE.MeshStandardMaterial({
      map: tex.oakTamba,
      bumpMap: tex.oakTamba,
      bumpScale: 0.012,
      color: 0xe4c7a6,
      roughness: 0.4,
      metalness: 0.04,
      envMapIntensity: 0.68,
    }),
    moldingDark: new THREE.MeshStandardMaterial({
      color: 0x1c222b,
      roughness: 0.24,
      metalness: 0.74,
      envMapIntensity: 1.0,
    }),
    moldingChampagne: new THREE.MeshStandardMaterial({
      color: 0xd1b387,
      roughness: 0.18,
      metalness: 0.88,
      envMapIntensity: 1.2,
    }),
    deskModernTop: new THREE.MeshStandardMaterial({
      color: 0xfaf9f7,
      roughness: 0.28,
      metalness: 0.04,
      envMapIntensity: 0.72,
    }),
    partFeltCharcoal: new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
    partFeltSage: new THREE.MeshStandardMaterial({
      color: 0x45706e,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.35,
    }),
    partFeltIndigo: new THREE.MeshStandardMaterial({
      color: 0x425b7e,
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 0.32,
    }),
    colMat: new THREE.MeshStandardMaterial({
      color: 0xf5f0e6,
      roughness: 0.48,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
    whiteBlind: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, side: THREE.DoubleSide }),
    orangeBlind: new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78, side: THREE.DoubleSide }),
    binderBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 }),
    jacketNavy: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 }),
    jacketBeige: new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.85 }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }),
    orangeBox: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }),
    trophyGold: new THREE.MeshStandardMaterial({
      color: 0xf5b027,
      roughness: 0.14,
      metalness: 0.94,
      envMapIntensity: 1.25,
    }),
    cushionCream: new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.88,
      envMapIntensity: 0.35,
    }),
    terrazzoStone: new THREE.MeshStandardMaterial({
      map: tex.terrazzoLight,
      bumpMap: tex.terrazzoLight,
      bumpScale: 0.004,
      color: 0xf9f7f3,
      roughness: 0.22,
      metalness: 0.05,
      envMapIntensity: 0.95,
    }),
    wovenRugMat: new THREE.MeshStandardMaterial({
      map: tex.wovenRug,
      bumpMap: tex.wovenRug,
      bumpScale: 0.012,
      roughness: 0.92,
      metalness: 0.01,
      envMapIntensity: 0.38,
    }),
    galleryArt1Mat: new THREE.MeshStandardMaterial({
      map: tex.galleryArt1,
      roughness: 0.38,
      metalness: 0.02,
      envMapIntensity: 0.6,
    }),
    galleryArt2Mat: new THREE.MeshStandardMaterial({
      map: tex.galleryArt2,
      roughness: 0.38,
      metalness: 0.02,
      envMapIntensity: 0.6,
    }),
    warmLedGlow: new THREE.MeshBasicMaterial({ color: 0xfff3d1 }),
    concreteArchitectural: new THREE.MeshStandardMaterial({
      map: tex.concreteFormwork,
      bumpMap: tex.concreteFormwork,
      bumpScale: 0.008,
      color: 0xd8d5ce,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
    travertineMarble: new THREE.MeshStandardMaterial({
      map: tex.travertineVein,
      bumpMap: tex.travertineVein,
      bumpScale: 0.005,
      roughness: 0.24,
      metalness: 0.05,
      envMapIntensity: 0.95,
    }),
    herringboneWood: new THREE.MeshStandardMaterial({
      map: tex.herringboneParquet,
      bumpMap: tex.herringboneParquet,
      bumpScale: 0.007,
      roughness: 0.3,
      metalness: 0.04,
      envMapIntensity: 0.85,
    }),
    brushedTitaniumMat: new THREE.MeshStandardMaterial({
      map: tex.brushedTitanium,
      bumpMap: tex.brushedTitanium,
      bumpScale: 0.004,
      roughness: 0.2,
      metalness: 0.86,
      envMapIntensity: 1.35,
    }),
    smartKioskScreen: new THREE.MeshStandardMaterial({
      map: tex.smartKioskUI,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.smartKioskUI,
      emissiveIntensity: 0.42,
      roughness: 0.14,
      metalness: 0.08,
    }),
    smartKioskPortraitScreen: new THREE.MeshStandardMaterial({
      map: tex.smartKioskPortraitUI,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.smartKioskPortraitUI,
      emissiveIntensity: 0.28,
      roughness: 0.16,
      metalness: 0.06,
    }),
    whiteboardMat: new THREE.MeshStandardMaterial({
      map: tex.whiteboardDiagram,
      roughness: 0.18,
      metalness: 0.04,
      envMapIntensity: 0.9,
    }),
    cafeMenuMat: new THREE.MeshStandardMaterial({
      map: tex.cafeMenuBoard,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex.cafeMenuBoard,
      emissiveIntensity: 0.24,
      roughness: 0.45,
      metalness: 0.04,
    }),
    biophilicWallMat: new THREE.MeshStandardMaterial({
      map: tex.biophilicWallTex,
      bumpMap: tex.biophilicWallTex,
      bumpScale: 0.02,
      roughness: 0.9,
      metalness: 0.01,
    }),
    samsungIdentityMat: new THREE.MeshStandardMaterial({
      map: tex.samsungIdentityTex,
      roughness: 0.24,
      metalness: 0.08,
      envMapIntensity: 0.85,
    }),
    samsungBlueMat: new THREE.MeshStandardMaterial({
      color: 0x1428a0,
      roughness: 0.22,
      metalness: 0.34,
      envMapIntensity: 0.95,
    }),
    teakDeckMat: new THREE.MeshStandardMaterial({
      map: tex.teakDeck,
      bumpMap: tex.teakDeck,
      bumpScale: 0.008,
      roughness: 0.32,
      metalness: 0.04,
      envMapIntensity: 0.78,
    }),
    ashWoodMat: new THREE.MeshStandardMaterial({
      map: tex.ashPlank,
      bumpMap: tex.ashPlank,
      bumpScale: 0.007,
      roughness: 0.34,
      metalness: 0.03,
      envMapIntensity: 0.72,
    }),
    limewashMat: new THREE.MeshStandardMaterial({
      map: tex.limewashPlaster,
      bumpMap: tex.limewashPlaster,
      bumpScale: 0.009,
      roughness: 0.76,
      metalness: 0.02,
      envMapIntensity: 0.48,
    }),
    loftBrickMat: new THREE.MeshStandardMaterial({
      map: tex.loftBrick,
      bumpMap: tex.loftBrick,
      bumpScale: 0.018,
      roughness: 0.8,
      metalness: 0.04,
      envMapIntensity: 0.45,
    }),
    microCementMat: new THREE.MeshStandardMaterial({
      map: tex.microCement,
      bumpMap: tex.microCement,
      bumpScale: 0.006,
      roughness: 0.32,
      metalness: 0.05,
      envMapIntensity: 0.85,
    }),
    bronzeTrimMat: new THREE.MeshStandardMaterial({
      color: 0xb89b72,
      roughness: 0.26,
      metalness: 0.86,
      envMapIntensity: 1.15,
    }),
    cognacLeatherMat: new THREE.MeshStandardMaterial({
      color: 0x8f4e2a,
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 0.72,
    }),
    verdeMarbleMat: new THREE.MeshStandardMaterial({
      map: tex.verdeMarble,
      bumpMap: tex.verdeMarble,
      bumpScale: 0.005,
      roughness: 0.2,
      metalness: 0.06,
      envMapIntensity: 1.0,
    }),
    porcelainTileMat: new THREE.MeshStandardMaterial({
      map: tex.porcelainTile,
      bumpMap: tex.porcelainTile,
      bumpScale: 0.004,
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.03,
      envMapIntensity: 0.75,
    }),
    carpetOfficeMat: new THREE.MeshStandardMaterial({
      map: tex.carpetTwoTone,
      bumpMap: tex.carpetTwoTone,
      bumpScale: 0.007,
      color: 0xb0b5bc,
      roughness: 0.93,
      metalness: 0.0,
      envMapIntensity: 0.35,
    }),
    graniteHonedMat: new THREE.MeshStandardMaterial({
      map: tex.graniteHoned,
      bumpMap: tex.graniteHoned,
      bumpScale: 0.006,
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0.05,
      envMapIntensity: 0.65,
    }),
    softCellFabricMat: new THREE.MeshStandardMaterial({
      map: tex.softCellFabric,
      bumpMap: tex.softCellFabric,
      bumpScale: 0.009,
      color: 0xddd6c9,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.3,
    }),
    turfMat: new THREE.MeshStandardMaterial({
      map: tex.artificialTurf,
      bumpMap: tex.artificialTurf,
      bumpScale: 0.016,
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.25,
    }),
    hairlineSteelMat: new THREE.MeshStandardMaterial({
      map: tex.hairlineSteel,
      bumpMap: tex.hairlineSteel,
      bumpScale: 0.004,
      color: 0xd8dce0,
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.15,
    }),
    parc1RedSteelMat: new THREE.MeshStandardMaterial({
      color: 0xa62626,
      roughness: 0.38,
      metalness: 0.58,
      envMapIntensity: 0.95,
    }),
    grcGridPanelMat: new THREE.MeshStandardMaterial({
      color: 0xe8ecef,
      roughness: 0.46,
      metalness: 0.28,
      envMapIntensity: 0.75,
    }),
    birchWoodMat: new THREE.MeshStandardMaterial({
      map: tex.ashPlank,
      bumpMap: tex.ashPlank,
      bumpScale: 0.006,
      color: 0xe0c49a,
      roughness: 0.58,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
    smokedOakMat: new THREE.MeshStandardMaterial({
      color: 0x5c4230,
      roughness: 0.34,
      metalness: 0.04,
      envMapIntensity: 0.85,
    }),
    obsidianStoneMat: new THREE.MeshStandardMaterial({
      color: 0x262626,
      roughness: 0.42,
      metalness: 0.06,
      envMapIntensity: 0.85,
    }),
  };

  return {
    ...mats,
    dispose: () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
