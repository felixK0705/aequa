import * as THREE from 'three';
import { drawFlagToCanvas } from '../components/FlagRenderer';
import type { BuildingType, FlagConfig, Season, TimeOfDay } from '../types/game';
import {
  getConcreteTexture,
  getRoofTileTexture,
  getShojiWindowTexture,
  getSolarPanelTexture,
  getStonePathTexture,
  getWoodPlankTexture,
} from './textures';

export const TILE_WORLD_SIZE = 2.0;

export interface MoodPalette {
  skyTop: number;
  skyMid: number;
  skyBottom: number;
  fog: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  oceanShallow: number;
  oceanDeep: number;
  windowGlow: number;
  foliageA: number;
  foliageB: number;
  foliageC: number;
}

export function getAtmospherePalette(season: Season, timeOfDay: TimeOfDay): MoodPalette {
  const foliageBySeason: Record<Season, [number, number, number]> = {
    spring: [0xf3b8c8, 0x629b68, 0xea9bb4], // Sakura blossom + soft spring green
    summer: [0x3d8252, 0x529b60, 0x2f6b43], // Deep verdant botanical summer
    autumn: [0xd26a3c, 0xe3a540, 0xa84735], // Maple terracotta & ginkgo gold
    winter: [0x466d62, 0xeef5f4, 0x34554b], // Frosted pine & snow crowns
  };
  const [foliageA, foliageB, foliageC] = foliageBySeason[season];

  if (timeOfDay === 'dusk') {
    return {
      skyTop: 0x263954,
      skyMid: 0x675f78,
      skyBottom: 0xe39e7a,
      fog: 0x99808a,
      sunColor: 0xffa66b,
      sunIntensity: 1.35,
      sunPos: [-28, 13, 22],
      hemiSky: 0x8ea2c9,
      hemiGround: 0x4b4240,
      hemiIntensity: 0.72,
      oceanShallow: 0x4c7b8c,
      oceanDeep: 0x243b52,
      windowGlow: 1.35,
      foliageA,
      foliageB,
      foliageC,
    };
  }

  if (timeOfDay === 'morning') {
    return {
      skyTop: 0x8cc6e6,
      skyMid: 0xd0eaf4,
      skyBottom: 0xf7f1e6,
      fog: 0xe3f0f0,
      sunColor: 0xfff8eb,
      sunIntensity: 1.72,
      sunPos: [26, 30, 18],
      hemiSky: 0xf0f8ff,
      hemiGround: 0x8c9e84,
      hemiIntensity: 0.96,
      oceanShallow: 0x82d6d2,
      oceanDeep: 0x5aaac4,
      windowGlow: 0.25,
      foliageA,
      foliageB,
      foliageC,
    };
  }

  // Golden hour (default — warm Ghibli / architectural maquette sunlight!)
  return {
    skyTop: 0x82bad9,
    skyMid: 0xd9e5e8,
    skyBottom: 0xfae6ce,
    fog: 0xeee8dd,
    sunColor: 0xffe4bd,
    sunIntensity: 1.88,
    sunPos: [28, 22, 16],
    hemiSky: 0xfff7ea,
    hemiGround: 0x849474,
    hemiIntensity: 0.94,
    oceanShallow: 0x79cdc8,
    oceanDeep: 0x4f9db8,
    windowGlow: 0.65,
    foliageA,
    foliageB,
    foliageC,
  };
}

function stdMat(color: number, roughness = 0.78, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addBox(
  g: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/** Stylized lush botanical tree with curved trunk and layered organic crown puffs */
function addStylizedTree(
  g: THREE.Group,
  x: number,
  z: number,
  scale: number,
  crownColor: number,
  highlightColor: number
) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.name = 'sway_tree';

  const trunkMat = stdMat(0x6e4f3a, 0.9);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045 * scale, 0.08 * scale, 0.55 * scale, 7),
    trunkMat
  );
  trunk.position.y = 0.27 * scale;
  trunk.rotation.z = (x > 0 ? -0.07 : 0.06);
  trunk.castShadow = true;
  tree.add(trunk);

  const mainMat = stdMat(crownColor, 0.84);
  const topMat = stdMat(highlightColor, 0.82);

  const puffs: [number, number, number, number, boolean][] = [
    [0, 0.68, 0, 0.34, false],
    [-0.18, 0.58, 0.12, 0.24, false],
    [0.19, 0.6, -0.1, 0.25, false],
    [0.05, 0.86, 0.04, 0.25, true],
    [-0.1, 0.74, -0.14, 0.21, true],
  ];
  for (const [px, py, pz, r, isTop] of puffs) {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r * scale, 1),
      isTop ? topMat : mainMat
    );
    puff.position.set(px * scale, py * scale, pz * scale);
    puff.scale.set(1.06, 0.86, 1.06);
    puff.castShadow = true;
    puff.receiveShadow = true;
    tree.add(puff);
  }
  g.add(tree);
}

/** Add a warm glowing Japanese garden stone lantern */
function addGardenLantern(g: THREE.Group, x: number, z: number, glowIntensity: number) {
  const stone = stdMat(0xb6b2a6, 0.88);
  addBox(g, 0.13, 0.22, 0.13, x, 0.11, z, stone);
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.11, 0.11),
    new THREE.MeshStandardMaterial({
      color: 0xffefc2,
      emissive: 0xffb347,
      emissiveIntensity: Math.max(0.45, glowIntensity),
      roughness: 0.3,
    })
  );
  lamp.position.set(x, 0.27, z);
  lamp.name = 'warm_lamp';
  g.add(lamp);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.08, 4), stone);
  cap.position.set(x, 0.36, z);
  cap.rotation.y = Math.PI / 4;
  cap.castShadow = true;
  g.add(cap);
}

/** Pitched Japanese gabled roof with overhanging eaves & ridge beam */
function addGabledRoof(
  g: THREE.Group,
  width: number,
  depth: number,
  height: number,
  yBase: number,
  zOffset: number,
  roofMat: THREE.Material,
  ridgeMat: THREE.Material
) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, height);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  extrude.translate(0, 0, -depth / 2);

  const roofMesh = new THREE.Mesh(extrude, roofMat);
  roofMesh.position.set(0, yBase, zOffset);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Decorative ridge beam
  addBox(g, 0.08, 0.07, depth + 0.1, 0, yBase + height + 0.02, zOffset, ridgeMat);
}

export function createBuildingMesh(
  type: BuildingType,
  season: Season,
  timeOfDay: TimeOfDay,
  flagConfig: FlagConfig,
  isGhost = false
): THREE.Group {
  const g = new THREE.Group();
  const pal = getAtmospherePalette(season, timeOfDay);

  const hinokiMat = new THREE.MeshStandardMaterial({
    map: getWoodPlankTexture(),
    roughness: 0.72,
  });
  const darkTimber = stdMat(0x4d3626, 0.82);
  const plaster = stdMat(0xf7f2e8, 0.88);
  const concreteMat = new THREE.MeshStandardMaterial({
    map: getConcreteTexture(),
    roughness: 0.82,
  });
  const slateRoofMat = new THREE.MeshStandardMaterial({
    map: getRoofTileTexture('slate'),
    roughness: 0.65,
    metalness: 0.12,
  });
  const terracottaRoofMat = new THREE.MeshStandardMaterial({
    map: getRoofTileTexture('terracotta'),
    roughness: 0.72,
  });
  const cedarRoofMat = new THREE.MeshStandardMaterial({
    map: getRoofTileTexture('cedar'),
    roughness: 0.78,
  });
  const shojiWarmMat = new THREE.MeshStandardMaterial({
    map: getShojiWindowTexture(true),
    emissive: 0xffba5a,
    emissiveIntensity: pal.windowGlow,
    roughness: 0.35,
  });
  const glassCurtainMat = new THREE.MeshStandardMaterial({
    color: 0xaad9e8,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.62,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x58a8b8,
    roughness: 0.1,
    metalness: 0.22,
  });
  const stoneBedMat = stdMat(0xdcd6c8, 0.92);

  switch (type) {
    case 'japanese_house': {
      // Gravel courtyard base + low bamboo hedge
      addBox(g, 1.88, 0.06, 1.88, 0, 0.03, 0, stoneBedMat);
      addBox(g, 1.56, 0.12, 1.24, 0, 0.12, -0.1, hinokiMat); // raised engawa veranda
      // Main plaster body
      addBox(g, 1.28, 0.68, 0.98, 0, 0.52, -0.14, plaster);
      // Warm lit Shoji doors & timber posts
      addBox(g, 0.74, 0.48, 0.04, -0.12, 0.44, 0.36, shojiWarmMat);
      for (const px of [-0.66, -0.14, 0.66]) {
        addBox(g, 0.06, 0.72, 0.06, px, 0.52, 0.48, darkTimber);
      }
      // Overhanging veranda eave + pitched Kawara roof
      addBox(g, 1.62, 0.06, 0.34, 0, 0.84, 0.38, darkTimber);
      addGabledRoof(g, 1.72, 1.38, 0.52, 0.86, -0.06, slateRoofMat, darkTimber);
      // Courtyard accents: stepping stones, lantern, miniature maple/sakura
      addBox(g, 0.32, 0.04, 0.24, -0.12, 0.07, 0.72, concreteMat);
      addGardenLantern(g, 0.68, 0.64, pal.windowGlow);
      addStylizedTree(g, -0.68, 0.62, 0.58, pal.foliageA, pal.foliageB);
      break;
    }

    case 'glass_villa': {
      addBox(g, 1.88, 0.08, 1.88, 0, 0.04, 0, concreteMat);
      // Ground floor living pavilion
      addBox(g, 1.36, 0.64, 0.94, -0.16, 0.4, -0.22, concreteMat);
      addBox(g, 1.12, 0.52, 0.06, -0.16, 0.4, 0.26, shojiWarmMat);
      addBox(g, 1.16, 0.54, 0.08, -0.16, 0.4, 0.29, glassCurtainMat);
      // Cantilevered upper floor with warm interior glow
      addBox(g, 1.54, 0.54, 0.88, 0.08, 0.99, -0.14, plaster);
      addBox(g, 1.24, 0.34, 0.9, 0.08, 0.98, -0.14, shojiWarmMat);
      addBox(g, 1.6, 0.08, 0.96, 0.08, 1.28, -0.14, darkTimber);
      // Shimmering infinity pool & timber sun deck
      addBox(g, 1.12, 0.08, 0.54, 0.26, 0.11, 0.56, waterMat);
      addBox(g, 0.56, 0.09, 0.54, -0.58, 0.11, 0.56, hinokiMat);
      addGardenLantern(g, -0.74, 0.72, pal.windowGlow);
      break;
    }

    case 'forest_cabin': {
      addBox(g, 1.72, 0.1, 1.72, 0, 0.05, 0, hinokiMat);
      // Crisp A-frame cedar chalet
      addGabledRoof(g, 1.48, 1.34, 1.18, 0.1, -0.05, cedarRoofMat, darkTimber);
      // Recessed warm glass gable front
      addBox(g, 0.76, 0.54, 0.08, 0, 0.39, 0.58, shojiWarmMat);
      addBox(g, 0.16, 0.85, 0.16, 0.38, 0.98, -0.25, concreteMat); // stone chimney
      addStylizedTree(g, -0.68, -0.58, 0.72, pal.foliageB, pal.foliageA);
      addStylizedTree(g, 0.72, 0.58, 0.55, pal.foliageC, pal.foliageB);
      addGardenLantern(g, -0.52, 0.7, pal.windowGlow);
      break;
    }

    case 'auto_greenhouse': {
      addBox(g, 1.84, 0.1, 1.78, 0, 0.05, 0, concreteMat);
      // Lush elevated hydroponic raised beds
      for (const zPos of [-0.46, 0, 0.46]) {
        addBox(g, 1.5, 0.14, 0.28, 0, 0.16, zPos, hinokiMat);
        addBox(g, 1.42, 0.12, 0.22, 0, 0.26, zPos, stdMat(zPos === 0 ? 0x62a84b : 0x4f9144));
      }
      // Graceful glass greenhouse dome + structural ribs
      const dome = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.76, 1.66, 18, 1, false, 0, Math.PI),
        glassCurtainMat
      );
      dome.rotation.z = Math.PI / 2;
      dome.rotation.y = Math.PI / 2;
      dome.position.set(0, 0.12, 0);
      dome.castShadow = true;
      g.add(dome);
      for (const xPos of [-0.78, -0.26, 0.26, 0.78]) {
        const rib = new THREE.Mesh(
          new THREE.TorusGeometry(0.77, 0.028, 8, 20, Math.PI),
          stdMat(0x3a524b, 0.4, 0.5)
        );
        rib.position.set(xPos, 0.12, 0);
        rib.rotation.y = Math.PI / 2;
        g.add(rib);
      }
      break;
    }

    case 'rice_terrace': {
      // Sculpted stepped stone retaining walls & glistening shallow rice paddies
      const levels = [
        { y: 0.06, d: 1.86, z: 0, col: 0x6f9e4c },
        { y: 0.18, d: 1.24, z: -0.28, col: 0x82b058 },
        { y: 0.3, d: 0.66, z: -0.54, col: 0x99c468 },
      ];
      for (const lv of levels) {
        addBox(g, 1.84, 0.12, lv.d, 0, lv.y, lv.z, stdMat(0x7c7869));
        addBox(g, 1.72, 0.04, lv.d - 0.12, 0, lv.y + 0.07, lv.z, waterMat);
        // Sprout rows
        for (let sx = -0.68; sx <= 0.68; sx += 0.26) {
          addBox(g, 0.07, 0.1, lv.d - 0.24, sx, lv.y + 0.12, lv.z, stdMat(lv.col));
        }
      }
      break;
    }

    case 'sakura_forest': {
      // Soft mossy forest grove with 4 varied organic trees & boulders
      addStylizedTree(g, -0.45, -0.35, 1.15, pal.foliageA, pal.foliageB);
      addStylizedTree(g, 0.45, -0.18, 0.96, pal.foliageB, pal.foliageA);
      addStylizedTree(g, -0.12, 0.46, 0.88, pal.foliageC, pal.foliageA);
      addStylizedTree(g, 0.52, 0.52, 0.62, pal.foliageA, pal.foliageB);

      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), concreteMat);
      boulder.position.set(-0.56, 0.11, 0.42);
      boulder.scale.set(1.2, 0.7, 1);
      boulder.castShadow = true;
      g.add(boulder);
      break;
    }

    case 'zen_pond': {
      addBox(g, 1.88, 0.07, 1.88, 0, 0.035, 0, stoneBedMat);
      // Organic curved koi pond
      const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.07, 24), waterMat);
      pond.position.set(0, 0.07, 0);
      g.add(pond);
      // Arched vermilion-timber footbridge
      addBox(g, 1.46, 0.07, 0.36, 0, 0.19, 0, hinokiMat);
      addBox(g, 1.46, 0.14, 0.04, 0, 0.29, 0.17, terracottaRoofMat);
      addBox(g, 1.46, 0.14, 0.04, 0, 0.29, -0.17, terracottaRoofMat);
      // Koi fish accents & lantern & bonsai
      addBox(g, 0.12, 0.03, 0.05, 0.25, 0.11, 0.36, stdMat(0xe86c3a));
      addBox(g, 0.1, 0.03, 0.04, -0.32, 0.11, -0.35, stdMat(0xf5b041));
      addStylizedTree(g, -0.66, -0.64, 0.65, pal.foliageA, pal.foliageB);
      addGardenLantern(g, 0.66, -0.62, pal.windowGlow);
      break;
    }

    case 'stone_path': {
      const pathMat = new THREE.MeshStandardMaterial({
        map: getStonePathTexture(),
        roughness: 0.9,
      });
      addBox(g, 1.94, 0.05, 1.94, 0, 0.025, 0, pathMat);
      break;
    }

    case 'solar_array': {
      addBox(g, 1.78, 0.08, 1.78, 0, 0.04, 0, concreteMat);
      const solarMat = new THREE.MeshStandardMaterial({
        map: getSolarPanelTexture(),
        roughness: 0.2,
        metalness: 0.55,
      });
      for (const zPos of [-0.46, 0.46]) {
        addBox(g, 0.1, 0.36, 0.1, -0.5, 0.22, zPos, stdMat(0x7c868a, 0.4, 0.5));
        addBox(g, 0.1, 0.36, 0.1, 0.5, 0.22, zPos, stdMat(0x7c868a, 0.4, 0.5));
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.64), solarMat);
        panel.position.set(0, 0.48, zPos);
        panel.rotation.x = 0.42;
        panel.castShadow = true;
        g.add(panel);
      }
      break;
    }

    case 'wind_turbine': {
      const sleekWhite = stdMat(0xf4f6f5, 0.42, 0.14);
      addBox(g, 0.96, 0.14, 0.96, 0, 0.07, 0, concreteMat);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 2.35, 14), sleekWhite);
      pole.position.set(0, 1.24, 0);
      pole.castShadow = true;
      g.add(pole);
      addBox(g, 0.2, 0.2, 0.38, 0, 2.42, 0.06, sleekWhite);

      const rotor = new THREE.Group();
      rotor.name = 'wind_rotor';
      rotor.position.set(0, 2.42, 0.26);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), stdMat(0x2b5b44));
      rotor.add(hub);
      for (let i = 0; i < 3; i++) {
        const bw = new THREE.Group();
        bw.rotation.z = (i * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.96, 0.025), sleekWhite);
        blade.position.y = 0.5;
        blade.castShadow = true;
        bw.add(blade);
        rotor.add(bw);
      }
      g.add(rotor);
      break;
    }

    case 'water_purifier': {
      addBox(g, 1.72, 0.1, 1.72, 0, 0.05, 0, concreteMat);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.5, 1.12, 20), stdMat(0xeef3f5, 0.4, 0.2));
      tank.position.set(-0.24, 0.66, -0.14);
      tank.castShadow = true;
      g.add(tank);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 20), stdMat(0x3a7c96, 0.35, 0.3));
      ring.position.set(-0.24, 1.24, -0.14);
      g.add(ring);
      // Open clear bio-filtration basin
      addBox(g, 0.64, 0.36, 0.86, 0.46, 0.26, 0.18, concreteMat);
      addBox(g, 0.52, 0.08, 0.74, 0.46, 0.44, 0.18, waterMat);
      break;
    }

    case 'battery_hub': {
      addBox(g, 1.76, 0.1, 1.66, 0, 0.05, 0, concreteMat);
      for (const xPos of [-0.5, 0, 0.5]) {
        addBox(g, 0.38, 0.92, 1.18, xPos, 0.56, 0, stdMat(0x324954, 0.42, 0.38));
        addBox(g, 0.26, 0.07, 0.04, xPos, 0.84, 0.6, new THREE.MeshStandardMaterial({
          color: 0x7be8a3,
          emissive: 0x3ec975,
          emissiveIntensity: 0.9,
        }));
      }
      break;
    }

    case 'border_gate': {
      // Sculptural architectural Torii / Sovereign Entry Gate
      addBox(g, 1.92, 0.08, 1.64, 0, 0.04, 0, stoneBedMat);
      addBox(g, 0.24, 1.28, 0.28, -0.72, 0.68, 0, stdMat(0x213a30, 0.6));
      addBox(g, 0.24, 1.28, 0.28, 0.72, 0.68, 0, stdMat(0x213a30, 0.6));
      addBox(g, 1.88, 0.18, 0.38, 0, 1.36, 0, stdMat(0x1b3027, 0.55));
      addBox(g, 1.68, 0.08, 0.24, 0, 1.14, 0, hinokiMat);
      // Warm passport glass pavilion
      addBox(g, 0.42, 0.68, 0.42, -0.44, 0.38, 0.38, plaster);
      addBox(g, 0.28, 0.34, 0.05, -0.44, 0.48, 0.6, shojiWarmMat);
      addGardenLantern(g, 0.52, 0.56, pal.windowGlow);

      // Tall metallic flagpole + live waving nation flag
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.032, 2.25, 10),
        stdMat(0xdce0de, 0.28, 0.75)
      );
      pole.position.set(0.84, 1.16, 0.36);
      pole.castShadow = true;
      g.add(pole);

      const flagCanvas = drawFlagToCanvas(flagConfig);
      const flagTex = new THREE.CanvasTexture(flagCanvas);
      flagTex.colorSpace = THREE.SRGBColorSpace;
      const flagMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.88, 0.58, 8, 2),
        new THREE.MeshStandardMaterial({
          map: flagTex,
          side: THREE.DoubleSide,
          roughness: 0.65,
        })
      );
      flagMesh.name = 'sovereign_flag';
      flagMesh.position.set(1.28, 1.96, 0.36);
      flagMesh.castShadow = true;
      g.add(flagMesh);
      break;
    }

    case 'ai_lab': {
      addBox(g, 1.84, 0.12, 1.76, 0, 0.06, 0, concreteMat);
      addBox(g, 1.52, 0.96, 1.3, 0, 0.6, 0, stdMat(0xf5f6f8, 0.4, 0.12));
      addBox(g, 1.56, 0.42, 1.34, 0, 0.64, 0, glassCurtainMat);
      addBox(g, 1.24, 0.32, 1.0, 0, 0.62, 0, shojiWarmMat);
      addBox(g, 1.6, 0.12, 1.38, 0, 1.14, 0, stdMat(0x3a4d5c, 0.45, 0.25));

      const dishWrap = new THREE.Group();
      dishWrap.name = 'radar_dish';
      dishWrap.position.set(0.36, 1.26, -0.2);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8), concreteMat);
      mast.position.y = 0.15;
      dishWrap.add(mast);
      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
        stdMat(0xf2f5f7, 0.3, 0.4)
      );
      dish.position.y = 0.34;
      dish.rotation.x = Math.PI * 0.75;
      dishWrap.add(dish);
      g.add(dishWrap);
      break;
    }

    case 'design_studio': {
      addBox(g, 1.8, 0.1, 1.74, 0, 0.05, 0, concreteMat);
      addBox(g, 1.48, 0.96, 1.24, 0, 0.58, -0.06, plaster);
      addBox(g, 1.14, 0.62, 0.06, 0, 0.6, 0.57, shojiWarmMat);
      // Architectural slanted north-light loft roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.42), slateRoofMat);
      roof.position.set(0, 1.18, -0.06);
      roof.rotation.x = -0.18;
      roof.castShadow = true;
      g.add(roof);
      addStylizedTree(g, 0.7, 0.66, 0.5, pal.foliageB, pal.foliageA);
      break;
    }

    case 'photo_gallery': {
      addBox(g, 1.86, 0.1, 1.82, 0, 0.05, 0, stoneBedMat);
      // Tadao Ando inspired architectural concrete museum
      addBox(g, 1.54, 0.94, 0.98, 0, 0.57, -0.24, concreteMat);
      addBox(g, 0.82, 0.68, 0.58, -0.36, 0.44, 0.48, plaster);
      addBox(g, 0.58, 0.48, 0.05, -0.36, 0.44, 0.78, shojiWarmMat);
      // Reflecting water strip & terracotta art sculpture
      addBox(g, 0.68, 0.06, 0.66, 0.46, 0.11, 0.48, waterMat);
      const sculp = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.16, 0.045, 32, 8),
        stdMat(0xc46341, 0.35, 0.4)
      );
      sculp.position.set(0.46, 0.42, 0.48);
      sculp.castShadow = true;
      g.add(sculp);
      break;
    }

    case 'music_workshop': {
      addBox(g, 1.76, 0.12, 1.72, 0, 0.06, 0, hinokiMat);
      addBox(g, 1.38, 0.82, 1.18, 0, 0.52, 0, hinokiMat);
      addBox(g, 0.92, 0.5, 0.06, 0, 0.5, 0.6, shojiWarmMat);
      // Curved acoustic cedar barrel-vault roof
      const vault = new THREE.Mesh(
        new THREE.CylinderGeometry(0.86, 0.86, 1.54, 16, 1, false, 0, Math.PI),
        cedarRoofMat
      );
      vault.rotation.z = Math.PI / 2;
      vault.rotation.y = Math.PI / 2;
      vault.position.set(0, 0.9, 0);
      vault.scale.set(1, 0.48, 1);
      vault.castShadow = true;
      g.add(vault);
      addGardenLantern(g, -0.68, 0.68, pal.windowGlow);
      break;
    }

    case 'personal_library': {
      addBox(g, 1.8, 0.12, 1.72, 0, 0.06, 0, stoneBedMat);
      addBox(g, 1.42, 1.0, 1.16, 0, 0.62, 0, darkTimber);
      for (const xPos of [-0.46, 0, 0.46]) {
        addBox(g, 0.28, 0.72, 0.06, xPos, 0.62, 0.59, shojiWarmMat);
      }
      addGabledRoof(g, 1.62, 1.34, 0.44, 1.12, 0, slateRoofMat, darkTimber);
      addStylizedTree(g, 0.7, 0.66, 0.52, pal.foliageA, pal.foliageB);
      break;
    }

    case 'onsen_ryokan': {
      addBox(g, 1.9, 0.12, 1.86, 0, 0.06, 0, hinokiMat);
      // Two-story traditional hot spring inn
      addBox(g, 1.54, 0.68, 0.88, 0, 0.46, -0.36, plaster);
      addBox(g, 1.18, 0.56, 0.78, 0, 1.08, -0.36, plaster);
      addBox(g, 0.82, 0.38, 0.05, 0, 0.44, 0.09, shojiWarmMat);
      addBox(g, 0.66, 0.3, 0.05, 0, 1.04, 0.04, shojiWarmMat);
      addBox(g, 1.74, 0.08, 1.06, 0, 0.82, -0.36, slateRoofMat);
      addGabledRoof(g, 1.48, 0.96, 0.46, 1.36, -0.36, slateRoofMat, darkTimber);
      // Steaming stone rotenburo hot spring bath
      addBox(g, 1.24, 0.2, 0.66, -0.1, 0.2, 0.46, concreteMat);
      addBox(g, 1.06, 0.08, 0.5, -0.1, 0.29, 0.46, new THREE.MeshStandardMaterial({
        color: 0x73cdd6,
        emissive: 0x4ca9b8,
        emissiveIntensity: 0.26,
        roughness: 0.1,
      }));
      // Rising steam puffs
      for (let i = 0; i < 3; i++) {
        const steam = new THREE.Mesh(
          new THREE.SphereGeometry(0.11 + i * 0.03, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 })
        );
        steam.name = 'onsen_steam';
        steam.position.set(-0.2 + i * 0.24, 0.48 + i * 0.22, 0.46);
        g.add(steam);
      }
      addGardenLantern(g, 0.72, 0.56, pal.windowGlow);
      break;
    }

    case 'boutique_stay': {
      addBox(g, 1.8, 0.1, 1.76, 0, 0.05, 0, stoneBedMat);
      addBox(g, 1.42, 0.92, 1.14, 0, 0.56, -0.06, plaster);
      addBox(g, 0.46, 0.54, 0.06, -0.34, 0.5, 0.52, shojiWarmMat);
      addBox(g, 0.46, 0.54, 0.06, 0.34, 0.5, 0.52, shojiWarmMat);
      // Warm Mediterranean/Japanese terracotta pitched roof
      addGabledRoof(g, 1.62, 1.34, 0.42, 1.02, -0.06, terracottaRoofMat, darkTimber);
      addGardenLantern(g, 0, 0.72, pal.windowGlow);
      break;
    }
  }

  if (isGhost) {
    g.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material) {
        const cloned = (obj.material as THREE.MeshStandardMaterial).clone();
        cloned.transparent = true;
        cloned.opacity = 0.6;
        obj.material = cloned;
        obj.castShadow = false;
      }
    });
  }

  return g;
}

export function createAIRobotMesh(colorHex: number): THREE.Group {
  const bot = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.13, 0.12, 8, 12),
    stdMat(0xf9f7f2, 0.25, 0.15)
  );
  body.position.y = 0.36;
  body.castShadow = true;
  bot.add(body);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.028, 8, 16),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.38;
  bot.add(ring);

  return bot;
}
