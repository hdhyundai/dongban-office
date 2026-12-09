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
  teakDeckMat: THREE.MeshPhysicalMaterial;
  ashWoodMat: THREE.MeshPhysicalMaterial;
  limewashMat: THREE.MeshStandardMaterial;
  loftBrickMat: THREE.MeshStandardMaterial;
  microCementMat: THREE.MeshPhysicalMaterial;
  bronzeTrimMat: THREE.MeshPhysicalMaterial;
  cognacLeatherMat: THREE.MeshPhysicalMaterial;
  verdeMarbleMat: THREE.MeshPhysicalMaterial;
  porcelainTileMat: THREE.MeshStandardMaterial;
  carpetOfficeMat: THREE.MeshStandardMaterial;
  graniteHonedMat: THREE.MeshStandardMaterial;
  softCellFabricMat: THREE.MeshStandardMaterial;
  turfMat: THREE.MeshStandardMaterial;
  hairlineSteelMat: THREE.MeshStandardMaterial;
  parc1RedSteelMat: THREE.MeshStandardMaterial;
  grcGridPanelMat: THREE.MeshStandardMaterial;
  birchWoodMat: THREE.MeshStandardMaterial;
  smokedOakMat: THREE.MeshPhysicalMaterial;
  obsidianStoneMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Centralized PBR material library.
 * Separates fadeable interior partition materials from solid exterior walls so
 * Wall-Transparency and X-Ray toggles never corrupt unrelated surfaces.
 */
export function createMaterialLibrary(tex: ProceduralTextures): MaterialLibrary {
  const mats: Omit<MaterialLibrary, 'dispose'> = {
    wood: new THREE.MeshPhysicalMaterial({
      color: 0xd4a373,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
      reflectivity: 0.72,
    }),
    darkWood: new THREE.MeshPhysicalMaterial({
      color: 0x4a3525,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.56,
      clearcoatRoughness: 0.14,
      reflectivity: 0.82,
    }),
    oakPanel: new THREE.MeshPhysicalMaterial({
      color: 0xc89f72,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.38,
      clearcoatRoughness: 0.2,
      reflectivity: 0.7,
    }),
    metalGray: new THREE.MeshPhysicalMaterial({
      color: 0x475569,
      roughness: 0.26,
      metalness: 0.76,
      clearcoat: 0.28,
      clearcoatRoughness: 0.2,
    }),
    chairBlk: new THREE.MeshPhysicalMaterial({
      color: 0x161d29,
      roughness: 0.56,
      metalness: 0.08,
      sheen: 0.38,
      sheenRoughness: 0.7,
      clearcoat: 0.12,
      clearcoatRoughness: 0.38,
    }),
    chairBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78, metalness: 0.04 }),
    chairTeal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.76, metalness: 0.04 }),
    chairWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.58, metalness: 0.05 }),
    monitor: new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.18,
      metalness: 0.45,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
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
    chrome: new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f6,
      roughness: 0.08,
      metalness: 0.96,
      clearcoat: 0.65,
      clearcoatRoughness: 0.06,
      reflectivity: 0.98,
    }),
    whiteApp: new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.52,
      clearcoatRoughness: 0.14,
    }),
    cabinetGray: new THREE.MeshPhysicalMaterial({
      color: 0xb0b8c1,
      roughness: 0.32,
      metalness: 0.36,
      clearcoat: 0.25,
      clearcoatRoughness: 0.24,
    }),
    cabinetBeige: new THREE.MeshPhysicalMaterial({
      color: 0xd8cfc2,
      roughness: 0.36,
      metalness: 0.22,
      clearcoat: 0.24,
      clearcoatRoughness: 0.26,
    }),
    steelDark: new THREE.MeshPhysicalMaterial({
      color: 0x2c3849,
      roughness: 0.24,
      metalness: 0.76,
      clearcoat: 0.32,
      clearcoatRoughness: 0.18,
    }),
    steelBeam: new THREE.MeshPhysicalMaterial({
      color: 0x18181b,
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.3,
      clearcoatRoughness: 0.18,
    }),
    alum: new THREE.MeshPhysicalMaterial({
      color: 0xdfe6ee,
      roughness: 0.18,
      metalness: 0.78,
      anisotropy: 0.68,
      clearcoat: 0.36,
      clearcoatRoughness: 0.14,
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xd4f1ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.04,
      metalness: 0.05,
      ior: 1.52,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      map: tex.frostedBand,
      transparent: true,
      opacity: 0.82,
      roughness: 0.16,
      metalness: 0.04,
      ior: 1.5,
      reflectivity: 0.85,
      clearcoat: 0.64,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    wallSolid: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76, metalness: 0.02 }),
    wallFadeable: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76, metalness: 0.02 }),
    wallBeigeFadeable: new THREE.MeshStandardMaterial({ color: 0xebeae4, roughness: 0.74, metalness: 0.03 }),
    wallOakFadeable: new THREE.MeshPhysicalMaterial({
      color: 0xc89f72,
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.24,
    }),
    wallSandwichFadeable: new THREE.MeshStandardMaterial({
      map: tex.sandwich,
      color: 0xdbe5cf,
      roughness: 0.48,
      metalness: 0.1,
    }),
    wallTambaFadeable: new THREE.MeshPhysicalMaterial({
      map: tex.oakTamba,
      bumpMap: tex.oakTamba,
      bumpScale: 0.014,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.34,
      clearcoatRoughness: 0.22,
    }),
    // Modern Corporate Office Palette: Warm Gallery White, Architectural Greige, Charcoal Acoustic & Moldings
    wallTechWhiteFadeable: new THREE.MeshPhysicalMaterial({
      color: 0xf6f5f2,
      roughness: 0.64,
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.38,
    }),
    wallGreigeFadeable: new THREE.MeshPhysicalMaterial({
      color: 0xdcd7ce,
      roughness: 0.62,
      metalness: 0.03,
      clearcoat: 0.18,
      clearcoatRoughness: 0.34,
    }),
    wallAcousticSlateFadeable: new THREE.MeshPhysicalMaterial({
      color: 0x2a323f,
      roughness: 0.84,
      metalness: 0.05,
      sheen: 0.35,
      sheenRoughness: 0.8,
    }),
    wallTechWoodFadeable: new THREE.MeshPhysicalMaterial({
      map: tex.oakTamba,
      bumpMap: tex.oakTamba,
      bumpScale: 0.012,
      color: 0xe4c7a6,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.36,
      clearcoatRoughness: 0.2,
    }),
    moldingDark: new THREE.MeshPhysicalMaterial({
      color: 0x1c222b,
      roughness: 0.22,
      metalness: 0.72,
      anisotropy: 0.45,
      clearcoat: 0.38,
      clearcoatRoughness: 0.16,
    }),
    moldingChampagne: new THREE.MeshPhysicalMaterial({
      color: 0xd1b387,
      roughness: 0.15,
      metalness: 0.88,
      anisotropy: 0.75,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      reflectivity: 0.92,
    }),
    deskModernTop: new THREE.MeshPhysicalMaterial({
      color: 0xfaf9f7,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
    }),
    partFeltCharcoal: new THREE.MeshPhysicalMaterial({
      color: 0x374151,
      roughness: 0.92,
      metalness: 0.02,
      sheen: 0.45,
      sheenRoughness: 0.85,
    }),
    partFeltSage: new THREE.MeshPhysicalMaterial({
      color: 0x45706e,
      roughness: 0.86,
      metalness: 0.03,
      sheen: 0.52,
      sheenRoughness: 0.78,
    }),
    partFeltIndigo: new THREE.MeshPhysicalMaterial({
      color: 0x425b7e,
      roughness: 0.9,
      metalness: 0.02,
      sheen: 0.45,
      sheenRoughness: 0.85,
    }),
    colMat: new THREE.MeshPhysicalMaterial({
      color: 0xf5f0e6,
      roughness: 0.46,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.22,
    }),
    whiteBlind: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, side: THREE.DoubleSide }),
    orangeBlind: new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78, side: THREE.DoubleSide }),
    binderBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 }),
    jacketNavy: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 }),
    jacketBeige: new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.85 }),
    leafGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }),
    orangeBox: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }),
    trophyGold: new THREE.MeshPhysicalMaterial({
      color: 0xf5b027,
      roughness: 0.12,
      metalness: 0.94,
      clearcoat: 0.65,
      clearcoatRoughness: 0.08,
    }),
    cushionCream: new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.88,
      sheen: 0.5,
      sheenRoughness: 0.8,
    }),
    terrazzoStone: new THREE.MeshPhysicalMaterial({
      map: tex.terrazzoLight,
      bumpMap: tex.terrazzoLight,
      bumpScale: 0.004,
      color: 0xf9f7f3,
      roughness: 0.16,
      metalness: 0.05,
      ior: 1.54,
      reflectivity: 0.88,
      clearcoat: 0.78,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.22,
    }),
    wovenRugMat: new THREE.MeshPhysicalMaterial({
      map: tex.wovenRug,
      bumpMap: tex.wovenRug,
      bumpScale: 0.012,
      roughness: 0.92,
      metalness: 0.01,
      sheen: 0.46,
      sheenRoughness: 0.86,
      envMapIntensity: 0.45,
    }),
    galleryArt1Mat: new THREE.MeshPhysicalMaterial({
      map: tex.galleryArt1,
      roughness: 0.35,
      metalness: 0.02,
      clearcoat: 0.32,
      clearcoatRoughness: 0.2,
    }),
    galleryArt2Mat: new THREE.MeshPhysicalMaterial({
      map: tex.galleryArt2,
      roughness: 0.35,
      metalness: 0.02,
      clearcoat: 0.32,
      clearcoatRoughness: 0.2,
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
    travertineMarble: new THREE.MeshPhysicalMaterial({
      map: tex.travertineVein,
      bumpMap: tex.travertineVein,
      bumpScale: 0.005,
      roughness: 0.18,
      metalness: 0.05,
      ior: 1.56,
      reflectivity: 0.9,
      clearcoat: 0.74,
      clearcoatRoughness: 0.11,
      envMapIntensity: 1.2,
    }),
    herringboneWood: new THREE.MeshPhysicalMaterial({
      map: tex.herringboneParquet,
      bumpMap: tex.herringboneParquet,
      bumpScale: 0.007,
      roughness: 0.24,
      metalness: 0.04,
      ior: 1.5,
      reflectivity: 0.8,
      clearcoat: 0.62,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.05,
    }),
    brushedTitaniumMat: new THREE.MeshPhysicalMaterial({
      map: tex.brushedTitanium,
      bumpMap: tex.brushedTitanium,
      bumpScale: 0.004,
      roughness: 0.16,
      metalness: 0.86,
      anisotropy: 0.84,
      clearcoat: 0.42,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45,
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
    whiteboardMat: new THREE.MeshPhysicalMaterial({
      map: tex.whiteboardDiagram,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.1,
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
    samsungIdentityMat: new THREE.MeshPhysicalMaterial({
      map: tex.samsungIdentityTex,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.48,
      clearcoatRoughness: 0.14,
    }),
    samsungBlueMat: new THREE.MeshPhysicalMaterial({
      color: 0x1428a0,
      roughness: 0.18,
      metalness: 0.34,
      clearcoat: 0.54,
      clearcoatRoughness: 0.12,
    }),
    teakDeckMat: new THREE.MeshPhysicalMaterial({
      map: tex.teakDeck,
      bumpMap: tex.teakDeck,
      bumpScale: 0.008,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
    }),
    ashWoodMat: new THREE.MeshPhysicalMaterial({
      map: tex.ashPlank,
      bumpMap: tex.ashPlank,
      bumpScale: 0.007,
      roughness: 0.3,
      metalness: 0.03,
      clearcoat: 0.42,
      clearcoatRoughness: 0.2,
    }),
    limewashMat: new THREE.MeshPhysicalMaterial({
      map: tex.limewashPlaster,
      bumpMap: tex.limewashPlaster,
      bumpScale: 0.009,
      roughness: 0.72,
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.42,
    }),
    loftBrickMat: new THREE.MeshPhysicalMaterial({
      map: tex.loftBrick,
      bumpMap: tex.loftBrick,
      bumpScale: 0.018,
      roughness: 0.78,
      metalness: 0.04,
    }),
    microCementMat: new THREE.MeshPhysicalMaterial({
      map: tex.microCement,
      bumpMap: tex.microCement,
      bumpScale: 0.006,
      roughness: 0.26,
      metalness: 0.05,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.1,
    }),
    bronzeTrimMat: new THREE.MeshPhysicalMaterial({
      color: 0xb89b72,
      roughness: 0.28,
      metalness: 0.84,
      anisotropy: 0.7,
      clearcoat: 0.45,
      clearcoatRoughness: 0.14,
      reflectivity: 0.92,
      envMapIntensity: 1.1,
    }),
    cognacLeatherMat: new THREE.MeshPhysicalMaterial({
      color: 0x8f4e2a,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      sheen: 0.38,
      sheenRoughness: 0.68,
      envMapIntensity: 0.85,
    }),
    verdeMarbleMat: new THREE.MeshPhysicalMaterial({
      map: tex.verdeMarble,
      bumpMap: tex.verdeMarble,
      bumpScale: 0.005,
      roughness: 0.14,
      metalness: 0.06,
      ior: 1.56,
      reflectivity: 0.94,
      clearcoat: 0.86,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.38,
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
    smokedOakMat: new THREE.MeshPhysicalMaterial({
      color: 0x5c4230,
      roughness: 0.32,
      metalness: 0.04,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.9,
    }),
    obsidianStoneMat: new THREE.MeshPhysicalMaterial({
      color: 0x262626,
      roughness: 0.42,
      metalness: 0.06,
      clearcoat: 0.34,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.9,
    }),
  };

  return {
    ...mats,
    dispose: () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
