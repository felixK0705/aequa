import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import {
  createAIRobotMesh,
  createBuildingMesh,
  getAtmospherePalette,
  TILE_WORLD_SIZE,
} from '../three/buildModels';
import {
  createOceanMaterial,
  createSkyDome,
  getMeadowTexture,
  getSoftParticleTexture,
  getWoodPlankTexture,
} from '../three/textures';
import { GRID_SIZE } from '../types/game';

export interface TerritoryCanvasHandle {
  capturePhoto: () => string | null;
  setVirtualMove: (dx: number, dz: number) => void;
  resetCamera: () => void;
  zoomBy: (delta: number) => void;
}

const HALF_BOARD = (GRID_SIZE * TILE_WORLD_SIZE) / 2;

function tileToWorld(gx: number, gz: number) {
  return {
    wx: gx * TILE_WORLD_SIZE - HALF_BOARD + TILE_WORLD_SIZE / 2,
    wz: gz * TILE_WORLD_SIZE - HALF_BOARD + TILE_WORLD_SIZE / 2,
  };
}

function worldToTile(wx: number, wz: number) {
  const gx = Math.floor((wx + HALF_BOARD) / TILE_WORLD_SIZE);
  const gz = Math.floor((wz + HALF_BOARD) / TILE_WORLD_SIZE);
  if (gx < 0 || gz < 0 || gx >= GRID_SIZE || gz >= GRID_SIZE) return null;
  return { x: gx, z: gz };
}

export const TerritoryCanvas = React.forwardRef<TerritoryCanvasHandle>((_, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const buildings = useGameStore((s) => s.buildings);
  const npcNations = useGameStore((s) => s.npcNations);
  const travelSession = useGameStore((s) => s.travelSession);
  const identity = useGameStore((s) => s.identity);
  const season = useGameStore((s) => s.season);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const aiAgents = useGameStore((s) => s.aiAgents);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const buildTool = useGameStore((s) => s.buildTool);
  const selectedBuildingType = useGameStore((s) => s.selectedBuildingType);
  const placementRotation = useGameStore((s) => s.placementRotation);
  const hasCompletedOnboarding = useGameStore((s) => s.hasCompletedOnboarding);
  const lastBuiltId = useGameStore((s) => s.lastBuiltId);

  const visitedNation = travelSession
    ? npcNations.find((n) => n.id === travelSession.nationId) ?? null
    : null;
  const activeBuildings = visitedNation ? visitedNation.buildings : buildings;
  const activeFlag = visitedNation ? visitedNation.flag : identity.flag;

  const stateRef = useRef({
    cameraMode,
    buildTool,
    selectedBuildingType,
    placementRotation,
    season,
    timeOfDay,
    isVisiting: Boolean(visitedNation),
    activeFlag,
    hasCompletedOnboarding,
  });
  stateRef.current = {
    cameraMode,
    buildTool,
    selectedBuildingType,
    placementRotation,
    season,
    timeOfDay,
    isVisiting: Boolean(visitedNation),
    activeFlag,
    hasCompletedOnboarding,
  };

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const skyDomeRef = useRef<THREE.Mesh | null>(null);
  const oceanMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const buildingsGroupRef = useRef<THREE.Group | null>(null);
  const robotsGroupRef = useRef<THREE.Group | null>(null);
  const terrainGroupRef = useRef<THREE.Group | null>(null);
  const cloudsGroupRef = useRef<THREE.Group | null>(null);
  const boatRef = useRef<THREE.Group | null>(null);
  const buildGridRef = useRef<THREE.GridHelper | null>(null);
  const ghostGroupRef = useRef<THREE.Group | null>(null);
  const hoverRingRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const popInMapRef = useRef<Map<THREE.Object3D, number>>(new Map());

  // Silky damped orbit camera (current vs target)
  const orbitTargetRef = useRef({
    azimuth: Math.PI * 0.22,
    polar: Math.PI * 0.30,
    radius: 36,
    target: new THREE.Vector3(0, 0.2, 1.5),
  });
  const orbitCurrentRef = useRef({
    azimuth: Math.PI * 0.22,
    polar: Math.PI * 0.30,
    radius: 36,
    target: new THREE.Vector3(0, 0.2, 1.5),
  });

  const fpRef = useRef({
    pos: new THREE.Vector3(1.0, 1.32, 11.4),
    yaw: Math.PI,
    pitch: -0.04,
    bobPhase: 0,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const virtualMoveRef = useRef({ dx: 0, dz: 0 });

  useImperativeHandle(ref, () => ({
    capturePhoto: () => {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      if (!renderer || !scene || !camera) return null;
      renderer.render(scene, camera);
      try {
        return renderer.domElement.toDataURL('image/jpeg', 0.9);
      } catch {
        return null;
      }
    },
    setVirtualMove: (dx, dz) => {
      virtualMoveRef.current = { dx, dz };
    },
    resetCamera: () => {
      orbitTargetRef.current = {
        azimuth: Math.PI * 0.22,
        polar: Math.PI * 0.30,
        radius: 36,
        target: new THREE.Vector3(0, 0.2, 1.5),
      };
      fpRef.current = {
        pos: new THREE.Vector3(1.0, 1.32, 11.4),
        yaw: Math.PI,
        pitch: -0.04,
        bobPhase: 0,
      };
    },
    zoomBy: (delta) => {
      orbitTargetRef.current.radius = Math.max(
        12,
        Math.min(48, orbitTargetRef.current.radius + delta)
      );
    },
  }));

  useEffect(() => {
    if (cameraMode === 'first_person') {
      fpRef.current = {
        pos: new THREE.Vector3(1.0, 1.32, 11.4),
        yaw: Math.PI,
        pitch: -0.04,
        bobPhase: 0,
      };
    }
  }, [cameraMode, travelSession?.nationId]);

  // Toggle subtle build grid overlay only when actively placing buildings
  useEffect(() => {
    if (buildGridRef.current) {
      buildGridRef.current.visible =
        cameraMode === 'orbit' && !visitedNation && buildTool === 'build';
    }
  }, [cameraMode, visitedNation, buildTool]);

  // Initialize Three.js Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const pal = getAtmospherePalette(stateRef.current.season, stateRef.current.timeOfDay);
    scene.background = new THREE.Color(pal.skyBottom);
    scene.fog = new THREE.FogExp2(pal.fog, 0.0055);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      260
    );
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Sky Dome
    const sky = createSkyDome(pal.skyTop, pal.skyMid, pal.skyBottom);
    scene.add(sky);
    skyDomeRef.current = sky;

    // Lights
    const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.hemiIntensity);
    scene.add(hemi);
    hemiLightRef.current = hemi;

    const sun = new THREE.DirectionalLight(pal.sunColor, pal.sunIntensity);
    sun.position.set(...pal.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 110;
    sun.shadow.camera.left = -26;
    sun.shadow.camera.right = 26;
    sun.shadow.camera.top = 26;
    sun.shadow.camera.bottom = -26;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    sunLightRef.current = sun;

    // Soft cool rim/back light for architectural depth
    const rim = new THREE.DirectionalLight(0xc2dced, 0.36);
    rim.position.set(-22, 16, -20);
    scene.add(rim);

    // Animated surrounding sunlit turquoise ocean
    const oceanGeo = new THREE.PlaneGeometry(240, 240, 72, 72);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = createOceanMaterial(pal.oceanShallow, pal.oceanDeep, pal.skyBottom);
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -1.1;
    scene.add(ocean);
    oceanMatRef.current = oceanMat;

    // Distant serene horizon archipelago silhouettes
    const horizonMat = new THREE.MeshStandardMaterial({
      color: 0x7a9696,
      roughness: 0.95,
      transparent: true,
      opacity: 0.55,
    });
    const distantIsles: [number, number, number, number][] = [
      [-62, -55, 16, 8],
      [68, -48, 19, 10],
      [-58, 52, 14, 6.5],
      [60, 58, 13, 6],
      [8, -76, 22, 11],
    ];
    for (const [ix, iz, r, h] of distantIsles) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), horizonMat);
      m.position.set(ix, -1.2 + h * 0.42, iz);
      m.scale.set(1.3, 1, 0.9);
      scene.add(m);
    }

    // Soft fluffy drifting 3D clouds
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfffcf7,
      roughness: 0.95,
      transparent: true,
      opacity: 0.86,
    });
    const cloudSeeds: [number, number, number, number][] = [
      [-28, 16, -24, 1.3],
      [26, 18, -32, 1.6],
      [-36, 15, 18, 1.1],
      [34, 17, 22, 1.4],
      [0, 19, -42, 1.5],
    ];
    for (const [cx, cy, cz, sc] of cloudSeeds) {
      const c = new THREE.Group();
      for (const [ox, oy, oz, r] of [
        [0, 0, 0, 2.1],
        [-1.8, -0.3, 0.2, 1.5],
        [1.9, -0.2, -0.2, 1.6],
        [0.6, 0.6, 0.3, 1.3],
      ]) {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r * sc, 1), cloudMat);
        puff.position.set(ox * sc, oy * sc, oz * sc);
        puff.scale.set(1.2, 0.62, 1);
        c.add(puff);
      }
      c.position.set(cx, cy, cz);
      cloudsGroup.add(c);
    }
    scene.add(cloudsGroup);
    cloudsGroupRef.current = cloudsGroup;

    // Harbor wooden pier & peaceful sailboat south of the border gate
    const pierGroup = new THREE.Group();
    const pierMat = new THREE.MeshStandardMaterial({ map: getWoodPlankTexture(), roughness: 0.8 });
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 4.4), pierMat);
    pierDeck.position.set(1.0, -0.58, HALF_BOARD + 2.8);
    pierDeck.castShadow = true;
    pierDeck.receiveShadow = true;
    pierGroup.add(pierDeck);
    for (const px of [0.1, 1.9]) {
      for (const pz of [HALF_BOARD + 1.4, HALF_BOARD + 4.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.3, 8), pierMat);
        post.position.set(px, -1.0, pz);
        pierGroup.add(post);
      }
    }
    scene.add(pierGroup);

    // Moored sailboat (symbolizing calm international travel)
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.34, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.5 })
    );
    hull.castShadow = true;
    boat.add(hull);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 2.1, 8),
      new THREE.MeshStandardMaterial({ color: 0x7d553a, roughness: 0.7 })
    );
    mast.position.set(0, 1.05, 0.1);
    boat.add(mast);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0, 1.65);
    sailShape.lineTo(1.05, 0.15);
    sailShape.closePath();
    const sail = new THREE.Mesh(
      new THREE.ShapeGeometry(sailShape),
      new THREE.MeshStandardMaterial({ color: 0xfffaf0, side: THREE.DoubleSide, roughness: 0.7 })
    );
    sail.position.set(0, 0.32, 0.1);
    sail.rotation.y = Math.PI / 2;
    sail.castShadow = true;
    boat.add(sail);
    boat.position.set(3.4, -0.95, HALF_BOARD + 4.5);
    boat.rotation.y = -0.35;
    scene.add(boat);
    boatRef.current = boat;

    // Scene structural groups
    const terrainGroup = new THREE.Group();
    scene.add(terrainGroup);
    terrainGroupRef.current = terrainGroup;

    // Crisp subtle build grid (only visible during active build mode!)
    const buildGrid = new THREE.GridHelper(GRID_SIZE * TILE_WORLD_SIZE, GRID_SIZE, 0xffffff, 0xffffff);
    buildGrid.position.y = 0.03;
    const gMat = buildGrid.material as THREE.Material;
    gMat.transparent = true;
    gMat.opacity = 0.28;
    buildGrid.visible = false;
    scene.add(buildGrid);
    buildGridRef.current = buildGrid;

    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    buildingsGroupRef.current = buildingsGroup;

    const robotsGroup = new THREE.Group();
    scene.add(robotsGroup);
    robotsGroupRef.current = robotsGroup;

    const ghostGroup = new THREE.Group();
    ghostGroup.visible = false;
    scene.add(ghostGroup);
    ghostGroupRef.current = ghostGroup;

    // Soft glowing tile selection square
    const ringGeo = new THREE.RingGeometry(0.82, 0.98, 4);
    ringGeo.rotateX(-Math.PI / 2);
    ringGeo.rotateY(Math.PI / 4);
    const hoverRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    hoverRing.position.y = 0.05;
    hoverRing.visible = false;
    scene.add(hoverRing);
    hoverRingRef.current = hoverRing;

    // Drifting seasonal particles (soft round petals / golden dust / snow)
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = 1.5 + Math.random() * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      map: getSoftParticleTexture(),
      color: pal.foliageA,
      size: 0.32,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    particlesRef.current = particles;

    // Pointer interaction
    const pickPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    let isPointerDown = false;
    let pointerButton = 0;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    const getTileUnderClient = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(pickPlane, hit)) {
        return worldToTile(hit.x, hit.z);
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      pointerButton = e.button;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (isPointerDown) {
        movedDist += Math.hypot(dx, dy);
        if (stateRef.current.cameraMode === 'orbit') {
          if (pointerButton === 2 || e.shiftKey) {
            const panSpeed = orbitTargetRef.current.radius * 0.0012;
            const forward = new THREE.Vector3(
              -Math.sin(orbitTargetRef.current.azimuth),
              0,
              -Math.cos(orbitTargetRef.current.azimuth)
            );
            const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
            orbitTargetRef.current.target.addScaledVector(right, -dx * panSpeed);
            orbitTargetRef.current.target.addScaledVector(forward, dy * panSpeed);
            orbitTargetRef.current.target.x = Math.max(-13, Math.min(13, orbitTargetRef.current.target.x));
            orbitTargetRef.current.target.z = Math.max(-13, Math.min(13, orbitTargetRef.current.target.z));
          } else {
            orbitTargetRef.current.azimuth -= dx * 0.0062;
            orbitTargetRef.current.polar = Math.max(
              0.24,
              Math.min(Math.PI * 0.44, orbitTargetRef.current.polar - dy * 0.0052)
            );
          }
        } else {
          fpRef.current.yaw -= dx * 0.0042;
          fpRef.current.pitch = Math.max(-0.52, Math.min(0.62, fpRef.current.pitch - dy * 0.0036));
        }
        return;
      }

      // Hover feedback in orbit mode
      if (stateRef.current.cameraMode === 'orbit' && !stateRef.current.isVisiting && stateRef.current.hasCompletedOnboarding) {
        const tile = getTileUnderClient(e.clientX, e.clientY);
        const showRing = Boolean(tile && (stateRef.current.buildTool === 'build' || stateRef.current.buildTool === 'demolish'));
        if (tile && hoverRingRef.current && showRing) {
          const { wx, wz } = tileToWorld(tile.x, tile.z);
          hoverRingRef.current.position.set(wx, 0.06, wz);
          hoverRingRef.current.visible = true;
          const ringMat = hoverRingRef.current.material as THREE.MeshBasicMaterial;
          ringMat.color.setHex(stateRef.current.buildTool === 'demolish' ? 0xe05d56 : 0xffffff);

          if (ghostGroupRef.current) {
            ghostGroupRef.current.position.set(wx, 0, wz);
            ghostGroupRef.current.rotation.y = (stateRef.current.placementRotation * Math.PI) / 180;
            ghostGroupRef.current.visible = stateRef.current.buildTool === 'build';
          }
        } else {
          if (hoverRingRef.current) hoverRingRef.current.visible = false;
          if (ghostGroupRef.current) ghostGroupRef.current.visible = false;
        }
      } else {
        if (hoverRingRef.current) hoverRingRef.current.visible = false;
        if (ghostGroupRef.current) ghostGroupRef.current.visible = false;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;

      // Right-click cleanly cancels Build or Demolish mode!
      if (movedDist < 7 && pointerButton === 2) {
        const store = useGameStore.getState();
        if (store.buildTool !== 'select') {
          store.setBuildTool('select');
          store.setDockOpen(false);
        }
        return;
      }

      if (
        movedDist < 7 &&
        pointerButton === 0 &&
        stateRef.current.cameraMode === 'orbit' &&
        stateRef.current.hasCompletedOnboarding &&
        Math.hypot(e.clientX - downX, e.clientY - downY) < 8
      ) {
        const tile = getTileUnderClient(e.clientX, e.clientY);
        if (!tile) {
          useGameStore.getState().setInspectedTile(null);
          return;
        }
        const store = useGameStore.getState();
        if (stateRef.current.isVisiting) {
          store.setInspectedTile(tile);
          return;
        }
        if (store.buildTool === 'build') {
          store.placeBuilding(tile.x, tile.z);
        } else if (store.buildTool === 'demolish') {
          store.demolishBuilding(tile.x, tile.z);
        } else {
          // Default 'select' mode: only open inspector if there's a building, or inspect tile cleanly
          const hasBld = store.buildings.some((b) => b.x === tile.x && b.z === tile.z);
          store.setInspectedTile(hasBld ? tile : null);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.cameraMode !== 'orbit') return;
      e.preventDefault();
      orbitTargetRef.current.radius = Math.max(
        12,
        Math.min(48, orbitTargetRef.current.radius + e.deltaY * 0.022)
      );
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      if (k === 'r' && stateRef.current.cameraMode === 'orbit' && stateRef.current.buildTool === 'build') {
        useGameStore.getState().rotatePlacement();
      }
      if (k === 'escape') {
        const s = useGameStore.getState();
        if (s.activeModal !== 'none') s.setActiveModal('none');
        else if (s.photoMode) s.setPhotoMode(false);
        else if (s.buildTool !== 'select' || s.dockOpen) {
          s.setBuildTool('select');
          s.setDockOpen(false);
        } else if (s.inspectedTile) {
          s.setInspectedTile(null);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (oceanMatRef.current) {
        oceanMatRef.current.uniforms.uTime.value = elapsed;
      }

      // Gentle turntable rotation during Onboarding Charter screen!
      if (!stateRef.current.hasCompletedOnboarding) {
        orbitTargetRef.current.azimuth += dt * 0.14;
      }

      if (stateRef.current.cameraMode === 'orbit') {
        const damp = 1 - Math.exp(-dt * 8.5);
        orbitCurrentRef.current.azimuth += (orbitTargetRef.current.azimuth - orbitCurrentRef.current.azimuth) * damp;
        orbitCurrentRef.current.polar += (orbitTargetRef.current.polar - orbitCurrentRef.current.polar) * damp;
        orbitCurrentRef.current.radius += (orbitTargetRef.current.radius - orbitCurrentRef.current.radius) * damp;
        orbitCurrentRef.current.target.lerp(orbitTargetRef.current.target, damp);

        const { azimuth, polar, radius, target } = orbitCurrentRef.current;
        camera.position.set(
          target.x + radius * Math.sin(polar) * Math.sin(azimuth),
          target.y + radius * Math.cos(polar),
          target.z + radius * Math.sin(polar) * Math.cos(azimuth)
        );
        camera.lookAt(target);
      } else {
        const keys = keysRef.current;
        let forwardInput = virtualMoveRef.current.dz;
        let strafeInput = virtualMoveRef.current.dx;
        if (keys.has('w') || keys.has('arrowup')) forwardInput += 1;
        if (keys.has('s') || keys.has('arrowdown')) forwardInput -= 1;
        if (keys.has('d') || keys.has('arrowright')) strafeInput += 1;
        if (keys.has('a') || keys.has('arrowleft')) strafeInput -= 1;

        const speed = 5.6;
        const fwd = new THREE.Vector3(Math.sin(fpRef.current.yaw), 0, Math.cos(fpRef.current.yaw));
        const right = new THREE.Vector3(-Math.cos(fpRef.current.yaw), 0, Math.sin(fpRef.current.yaw));

        const moveLen = Math.hypot(forwardInput, strafeInput);
        if (moveLen > 0.01) {
          fpRef.current.pos.addScaledVector(fwd, (forwardInput / Math.max(1, moveLen)) * speed * dt);
          fpRef.current.pos.addScaledVector(right, (strafeInput / Math.max(1, moveLen)) * speed * dt);
          fpRef.current.pos.x = Math.max(-HALF_BOARD + 1, Math.min(HALF_BOARD - 1, fpRef.current.pos.x));
          fpRef.current.pos.z = Math.max(-HALF_BOARD + 1, Math.min(HALF_BOARD - 1, fpRef.current.pos.z));
          fpRef.current.bobPhase += dt * 9;
        }

        const bob = moveLen > 0.01 ? Math.sin(fpRef.current.bobPhase) * 0.04 : 0;
        camera.position.set(fpRef.current.pos.x, 1.32 + bob, fpRef.current.pos.z);

        const lookDir = new THREE.Vector3(
          Math.sin(fpRef.current.yaw) * Math.cos(fpRef.current.pitch),
          Math.sin(fpRef.current.pitch),
          Math.cos(fpRef.current.yaw) * Math.cos(fpRef.current.pitch)
        );
        camera.lookAt(camera.position.clone().add(lookDir));
      }

      // Spring pop-in animation for newly placed buildings
      popInMapRef.current.forEach((progress, obj) => {
        const next = Math.min(1, progress + dt * 4.5);
        // Overshoot spring curve
        const ease = next < 0.7 ? (next / 0.7) * 1.07 : 1.07 - ((next - 0.7) / 0.3) * 0.07;
        obj.scale.setScalar(Math.max(0.05, ease));
        if (next >= 1) {
          obj.scale.setScalar(1);
          popInMapRef.current.delete(obj);
        } else {
          popInMapRef.current.set(obj, next);
        }
      });

      // Animate drifting clouds & bobbing sailboat
      if (cloudsGroupRef.current) {
        cloudsGroupRef.current.children.forEach((c, idx) => {
          c.position.x += dt * (0.32 + idx * 0.04);
          if (c.position.x > 65) c.position.x = -65;
        });
      }
      if (boatRef.current) {
        boatRef.current.position.y = -0.96 + Math.sin(elapsed * 1.6) * 0.05;
        boatRef.current.rotation.z = Math.sin(elapsed * 1.2) * 0.045;
      }

      // Animate building details
      if (buildingsGroupRef.current) {
        buildingsGroupRef.current.traverse((obj) => {
          if (obj.name === 'wind_rotor') {
            obj.rotation.z -= dt * 1.8;
          } else if (obj.name === 'radar_dish') {
            obj.rotation.y += dt * 0.55;
          } else if (obj.name === 'sovereign_flag') {
            obj.rotation.y = Math.sin(elapsed * 2.8) * 0.16;
          } else if (obj.name === 'onsen_steam') {
            obj.position.y = 0.45 + ((elapsed * 0.35 + obj.id * 0.3) % 0.75);
          }
        });
      }

      // Autonomous AI patrol robots
      if (robotsGroupRef.current) {
        robotsGroupRef.current.children.forEach((bot, idx) => {
          const angle = elapsed * (0.26 + idx * 0.05) + idx * 1.4;
          const r = 4.6 + (idx % 3) * 3.1;
          bot.position.x = Math.cos(angle) * r;
          bot.position.z = Math.sin(angle * 0.85) * r;
          bot.position.y = 0.1 + Math.sin(elapsed * 3.4 + idx) * 0.05;
          bot.rotation.y = -angle;
        });
      }

      // Seasonal particles
      if (particlesRef.current) {
        const posAttr = particlesRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i) - dt * (stateRef.current.season === 'winter' ? 1.0 : 0.55);
          let x = posAttr.getX(i) + Math.sin(elapsed * 0.7 + i) * dt * 0.3;
          if (y < 0.2) {
            y = 13 + Math.random() * 4;
            x = (Math.random() - 0.5) * 38;
          }
          posAttr.setXY(i, x, y);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  // Update atmosphere, sky dome, ocean, lighting, and island meadow on Season / TimeOfDay change
  useEffect(() => {
    const scene = sceneRef.current;
    const terrainGroup = terrainGroupRef.current;
    if (!scene || !terrainGroup) return;

    const pal = getAtmospherePalette(season, timeOfDay);
    scene.background = new THREE.Color(pal.skyBottom);
    scene.fog = new THREE.FogExp2(pal.fog, 0.0055);

    if (skyDomeRef.current) {
      const sm = skyDomeRef.current.material as THREE.ShaderMaterial;
      sm.uniforms.uTopColor.value.setHex(pal.skyTop);
      sm.uniforms.uMidColor.value.setHex(pal.skyMid);
      sm.uniforms.uBottomColor.value.setHex(pal.skyBottom);
    }
    if (oceanMatRef.current) {
      oceanMatRef.current.uniforms.uShallow.value.setHex(pal.oceanShallow);
      oceanMatRef.current.uniforms.uDeep.value.setHex(pal.oceanDeep);
      oceanMatRef.current.uniforms.uHorizon.value.setHex(pal.skyBottom);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.setHex(pal.hemiSky);
      hemiLightRef.current.groundColor.setHex(pal.hemiGround);
      hemiLightRef.current.intensity = pal.hemiIntensity;
    }
    if (sunLightRef.current) {
      sunLightRef.current.color.setHex(pal.sunColor);
      sunLightRef.current.intensity = pal.sunIntensity;
      sunLightRef.current.position.set(...pal.sunPos);
    }
    if (particlesRef.current) {
      const pMat = particlesRef.current.material as THREE.PointsMaterial;
      pMat.color.setHex(
        season === 'winter' ? 0xffffff : timeOfDay === 'dusk' ? 0xffe4a8 : pal.foliageA
      );
    }

    while (terrainGroup.children.length) {
      terrainGroup.remove(terrainGroup.children[0]);
    }

    const boardSpan = GRID_SIZE * TILE_WORLD_SIZE;

    // 1. Lush organic textured meadow plateau
    const meadowMat = new THREE.MeshStandardMaterial({
      map: getMeadowTexture(season),
      roughness: 0.92,
    });
    const topMeadow = new THREE.Mesh(
      new THREE.BoxGeometry(boardSpan + 0.5, 0.42, boardSpan + 0.5),
      meadowMat
    );
    topMeadow.position.y = -0.21;
    topMeadow.receiveShadow = true;
    terrainGroup.add(topMeadow);

    // 2. Refined architectural limestone seawall
    const cliffMat = new THREE.MeshStandardMaterial({ color: 0xc2b8a3, roughness: 0.9 });
    const cliffTier = new THREE.Mesh(
      new THREE.BoxGeometry(boardSpan + 1.4, 0.62, boardSpan + 1.4),
      cliffMat
    );
    cliffTier.position.y = -0.71;
    cliffTier.receiveShadow = true;
    terrainGroup.add(cliffTier);

    // 3. Tight sun-warmed sandy shore collar hugging the seawall so turquoise ocean & white foam shine all around!
    const sandMat = new THREE.MeshStandardMaterial({
      color: season === 'winter' ? 0xdbe3e1 : 0xe9dab9,
      roughness: 0.94,
    });
    const beachShelf = new THREE.Mesh(
      new THREE.BoxGeometry(boardSpan + 3.4, 0.4, boardSpan + 3.4),
      sandMat
    );
    beachShelf.position.y = -1.08;
    beachShelf.receiveShadow = true;
    terrainGroup.add(beachShelf);

    // 4. Sculpted coastal rocks nestled along the turquoise water edge
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8e938c, roughness: 0.9 });
    const rockCoords: [number, number, number][] = [
      [-17.4, -12.6, 1.15],
      [-17.6, 8.2, 1.05],
      [17.5, -10.8, 1.25],
      [17.4, 12.6, 1.1],
      [-11.5, 17.5, 0.95],
      [12.2, -17.4, 1.3],
    ];
    for (const [rx, rz, rs] of rockCoords) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), rockMat);
      rock.position.set(rx, -0.92, rz);
      rock.scale.set(1.25, 0.62, 1.1);
      rock.castShadow = true;
      rock.receiveShadow = true;
      terrainGroup.add(rock);
    }

    // 5. Refined minimalist sovereign corner stone boundary markers
    const stoneMarkerMat = new THREE.MeshStandardMaterial({ color: 0x2a453a, roughness: 0.5 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c4,
      emissive: 0xffbc57,
      emissiveIntensity: Math.max(0.5, pal.windowGlow),
    });
    const edge = HALF_BOARD + 0.25;
    for (const [bx, bz] of [
      [-edge, -edge],
      [edge, -edge],
      [-edge, edge],
      [edge, edge],
    ]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.82, 8), stoneMarkerMat);
      post.position.set(bx, 0.4, bz);
      post.castShadow = true;
      terrainGroup.add(post);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), lampMat);
      orb.position.set(bx, 0.88, bz);
      terrainGroup.add(orb);
    }
  }, [season, timeOfDay]);

  // Rebuild placed buildings
  useEffect(() => {
    const group = buildingsGroupRef.current;
    if (!group) return;
    while (group.children.length) {
      group.remove(group.children[0]);
    }
    popInMapRef.current.clear();

    for (const b of activeBuildings) {
      const mesh = createBuildingMesh(b.type, season, timeOfDay, activeFlag, false);
      const { wx, wz } = tileToWorld(b.x, b.z);
      mesh.position.set(wx, 0, wz);
      mesh.rotation.y = (b.rotation * Math.PI) / 180;
      if (b.id === lastBuiltId) {
        mesh.scale.setScalar(0.1);
        popInMapRef.current.set(mesh, 0);
      }
      group.add(mesh);
    }
  }, [activeBuildings, season, timeOfDay, activeFlag, lastBuiltId]);

  // Autonomous AI patrol bots
  useEffect(() => {
    const group = robotsGroupRef.current;
    if (!group) return;
    while (group.children.length) {
      group.remove(group.children[0]);
    }
    const roleColors: Record<string, number> = {
      agriculture: 0x76a84c,
      construction: 0xc97b4b,
      admin: 0x2b5b44,
      research: 0x5d5794,
      logistics: 0x3b728c,
      hospitality: 0xc79232,
    };
    aiAgents
      .filter((a) => a.enabled)
      .forEach((a) => {
        group.add(createAIRobotMesh(roleColors[a.role] ?? 0x2b5b44));
      });
  }, [aiAgents]);

  // Ghost preview mesh
  useEffect(() => {
    const ghost = ghostGroupRef.current;
    if (!ghost) return;
    while (ghost.children.length) {
      ghost.remove(ghost.children[0]);
    }
    ghost.add(createBuildingMesh(selectedBuildingType, season, timeOfDay, activeFlag, true));
    ghost.rotation.y = (placementRotation * Math.PI) / 180;
  }, [selectedBuildingType, season, timeOfDay, placementRotation, activeFlag]);

  return (
    <div
      ref={containerRef}
      id="aequa-3d-viewport"
      className="viewport-layer"
      style={{
        cursor:
          cameraMode === 'first_person'
            ? 'grab'
            : buildTool === 'build'
            ? 'crosshair'
            : buildTool === 'demolish'
            ? 'not-allowed'
            : 'grab',
      }}
    />
  );
});

TerritoryCanvas.displayName = 'TerritoryCanvas';

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="viewport-layer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#e9efe9',
          }}
        >
          <div className="section-block" style={{ maxWidth: 420, textAlign: 'center' }}>
            <h3>3D 視圖暫時無法在此裝置啟動</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
              此瀏覽器環境可能停用了 WebGL。您仍可使用上方的功能管理您的 17,874 m² 領土。
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
