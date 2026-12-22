import * as THREE from '../../vendor/three.module.min.js';
import { getCabinItem, DEFAULT_EQUIPPED } from '../data/cabinCatalog.js';
import { formatCountdown } from '../data/airports.js';

const CAMERA_PRESETS = {
  salon: { pos: [0, 0.28, 2.38], target: [0, -0.14, -1.35], fov: 54 },
  desk: { pos: [-0.85, 0.25, 0.85], target: [0.02, -0.32, -0.52], fov: 46 },
  galley: { pos: [0.32, 0.22, -0.62], target: [0, 0.08, -3.15], fov: 48 },
  window: { pos: [-0.62, 0.16, -0.15], target: [1.55, 0.04, -1.25], fov: 50 }
};

function resolveSkyMode(skyPreset, progress, isFlying) {
  if (skyPreset && skyPreset !== 'auto') return skyPreset;
  if (!isFlying) return 'golden';
  if (progress < 0.25) return 'day';
  if (progress < 0.62) return 'golden';
  if (progress < 0.85) return 'night';
  return 'aurora';
}

function getSkyConfig(mode) {
  const configs = {
    day: {
      top: '#1D4ED8',
      mid: '#60A5FA',
      bottom: '#E0F2FE',
      cloudColor: 0xffffff,
      cloudOpacity: 0.82,
      sunColor: 0xfff8e7,
      sunIntensity: 1.45,
      stars: false,
      aurora: false
    },
    golden: {
      top: '#1E293B',
      mid: '#C2410C',
      bottom: '#FDBA74',
      cloudColor: 0xfed7aa,
      cloudOpacity: 0.78,
      sunColor: 0xffb36b,
      sunIntensity: 1.25,
      stars: false,
      aurora: false
    },
    night: {
      top: '#020617',
      mid: '#0B1328',
      bottom: '#1E293B',
      cloudColor: 0x64748b,
      cloudOpacity: 0.28,
      sunColor: 0x93c5fd,
      sunIntensity: 0.42,
      stars: true,
      aurora: false
    },
    aurora: {
      top: '#020617',
      mid: '#064E3B',
      bottom: '#0F172A',
      cloudColor: 0x2dd4bf,
      cloudOpacity: 0.3,
      sunColor: 0x5eead4,
      sunIntensity: 0.58,
      stars: true,
      aurora: true
    }
  };
  return configs[mode] || configs.golden;
}

function createSkyTexture(cfg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, cfg.top);
  g.addColorStop(0.52, cfg.mid);
  g.addColorStop(1, cfg.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  if (cfg.aurora) {
    const ag = ctx.createLinearGradient(0, 120, 512, 260);
    ag.addColorStop(0, 'rgba(45, 212, 191, 0)');
    ag.addColorStop(0.35, 'rgba(45, 212, 191, 0.45)');
    ag.addColorStop(0.65, 'rgba(129, 140, 248, 0.35)');
    ag.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.bezierCurveTo(160, 95, 340, 250, 512, 165);
    ctx.lineTo(512, 245);
    ctx.bezierCurveTo(340, 310, 160, 175, 0, 255);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorTexture(floorStyle) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = floorStyle.base;
  ctx.fillRect(0, 0, 512, 512);

  if (floorStyle.pattern === 'herringbone') {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    const step = 32;
    for (let y = -step; y < 512 + step; y += step) {
      for (let x = -step; x < 512 + step; x += step * 2) {
        ctx.fillStyle = (x + y) % 64 === 0 ? floorStyle.runner : floorStyle.base;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step, y - step / 2);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x, y + step);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = (x + y) % 64 === 0 ? floorStyle.base : floorStyle.runner;
        ctx.beginPath();
        ctx.moveTo(x + step, y - step / 2);
        ctx.lineTo(x + step * 2, y);
        ctx.lineTo(x + step * 2, y + step);
        ctx.lineTo(x + step, y + step / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (floorStyle.pattern === 'persian') {
    ctx.fillStyle = floorStyle.runner;
    ctx.fillRect(64, 0, 384, 512);
    ctx.strokeStyle = floorStyle.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(76, 8, 360, 496);
    ctx.lineWidth = 3;
    for (let y = 48; y < 512; y += 96) {
      ctx.beginPath();
      ctx.moveTo(256, y - 34);
      ctx.lineTo(340, y);
      ctx.lineTo(256, y + 34);
      ctx.lineTo(172, y);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = floorStyle.accent;
      ctx.beginPath();
      ctx.arc(256, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (floorStyle.pattern === 'plush') {
    ctx.fillStyle = floorStyle.runner;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
  } else {
    // Woven slate wool
    ctx.fillStyle = floorStyle.runner;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = floorStyle.accent;
    ctx.globalAlpha = 0.25;
    for (let y = 0; y < 512; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(floorStyle.pattern === 'persian' ? 1 : 2, floorStyle.pattern === 'persian' ? 2 : 4);
  return tex;
}

function createWallTexture(shellId, shellStyle) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = shellStyle.wallMain;
  ctx.fillRect(0, 0, 512, 512);

  if (shellId === 'shell-walnut' || shellId === 'shell-nordic') {
    // Wood grain streaks
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, Math.random() * 512, 512, 2 + Math.random() * 6);
    }
  } else if (shellId === 'shell-carbon') {
    // Diagonal carbon fiber weave
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 0; y < 512; y += 12) {
      for (let x = 0; x < 512; x += 12) {
        if (((x + y) / 12) % 2 === 0) ctx.fillRect(x, y, 6, 6);
      }
    }
  } else {
    // Subtle acoustic suede / satin micro-grain
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createScreenTexture(title, subtitle, accent = '#38BDF8', progress = 0) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 280;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 280);
  g.addColorStop(0, '#070C17');
  g.addColorStop(1, '#111E36');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 280);

  // Subtle radar arc
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(56, 182);
  ctx.quadraticCurveTo(256, 65, 456, 182);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plane dot along arc
  const t = Math.max(0, Math.min(1, progress));
  const px = 56 + 400 * t;
  const py = 182 - Math.sin(t * Math.PI) * 58;
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 84);

  ctx.fillStyle = accent;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 256, 122);

  // Progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(64, 218, 384, 12);
  ctx.fillStyle = accent;
  ctx.fillRect(64, 218, Math.max(14, 384 * t), 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrassMapTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 280;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0B111C';
  ctx.fillRect(0, 0, 512, 280);

  ctx.fillStyle = '#D4A359';
  const blobs = [
    [60, 82, 118, 65], [135, 165, 58, 72], [236, 72, 62, 42],
    [245, 128, 64, 88], [322, 68, 128, 76], [398, 178, 62, 46]
  ];
  blobs.forEach(([x, y, w, h]) => {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(132, 108);
  ctx.quadraticCurveTo(260, 34, 385, 112);
  ctx.stroke();

  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STRATOS GLOBAL CHARTER NETWORK', 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }
}

export class Cabin3DController {
  constructor() {
    this.container = null;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.08, 120);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.domElement.className = 'webgl-canvas cabin-canvas';

    // Camera orbit / preset state
    this.presetName = 'salon';
    this.camPos = new THREE.Vector3(...CAMERA_PRESETS.salon.pos);
    this.targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.salon.pos);
    this.lookTarget = new THREE.Vector3(...CAMERA_PRESETS.salon.target);
    this.targetLook = new THREE.Vector3(...CAMERA_PRESETS.salon.target);
    this.lookOffsetYaw = 0;
    this.lookOffsetPitch = 0;
    this.targetLookOffsetYaw = 0;
    this.targetLookOffsetPitch = 0;
    this.zoomOffset = 0;
    this.targetZoomOffset = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    // State caches to avoid rebuilding unchanged 3D sub-groups
    this.lastEquippedKey = '';
    this.lastSkyMode = '';
    this.activeFlight = null;
    this.cinemaMat = null;
    this.lastCinemaTick = 0;

    // Animated references
    this.cloudMeshes = [];
    this.starPoints = null;
    this.starlightHeadliner = null;
    this.clockHands = null;
    this.vinylPlatter = null;
    this.breathingPet = null;
    this.steamWisps = [];

    // Scene groups
    this.exteriorGroup = new THREE.Group();
    this.shellGroup = new THREE.Group();
    this.seatsGroup = new THREE.Group();
    this.deskGroup = new THREE.Group();
    this.galleyGroup = new THREE.Group();
    this.bulkheadGroup = new THREE.Group();
    this.companionGroup = new THREE.Group();

    this.scene.add(
      this.exteriorGroup,
      this.shellGroup,
      this.seatsGroup,
      this.deskGroup,
      this.galleyGroup,
      this.bulkheadGroup,
      this.companionGroup
    );

    // Core lights
    this.ambientLight = new THREE.HemisphereLight(0xfff7ed, 0x263145, 1.08);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xffb36b, 1.35);
    this.sunLight.position.set(8, 3.2, -1);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.sunLight);

    this.coveLightL = new THREE.PointLight(0xfde68a, 1.65, 8.5, 1.4);
    this.coveLightL.position.set(-0.95, 1.24, -0.55);
    this.scene.add(this.coveLightL);

    this.coveLightR = new THREE.PointLight(0xfde68a, 1.65, 8.5, 1.4);
    this.coveLightR.position.set(0.95, 1.24, -0.55);
    this.scene.add(this.coveLightR);

    this.coveLightFront = new THREE.PointLight(0xfff1d6, 2.35, 7.2, 1.4);
    this.coveLightFront.position.set(0, 0.72, -2.05);
    this.scene.add(this.coveLightFront);

    this.salonFillLight = new THREE.PointLight(0xe2e8f0, 0.95, 7.5, 1.6);
    this.salonFillLight.position.set(0, 0.95, 1.2);
    this.scene.add(this.salonFillLight);

    // Shared mutable PBR materials for shell/floor/seats/lighting
    this.wallMat = new THREE.MeshStandardMaterial({ color: 0xddd8ce, roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide });
    this.lowerWallMat = new THREE.MeshStandardMaterial({ color: 0xbeb6a8, roughness: 0.65, metalness: 0.1, side: THREE.DoubleSide });
    this.ceilingMat = new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide });
    this.trimMat = new THREE.MeshStandardMaterial({ color: 0xc5bfb4, roughness: 0.28, metalness: 0.78 });
    this.accentTrimMat = new THREE.MeshStandardMaterial({ color: 0xb59e7a, roughness: 0.25, metalness: 0.85 });
    this.coveEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xfde68a,
      emissiveIntensity: 1.8,
      roughness: 0.2
    });
    this.floorMat = new THREE.MeshStandardMaterial({ color: 0x363c48, roughness: 0.85, metalness: 0.06 });
    this.seatBaseMat = new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.55, metalness: 0.05 });
    this.seatCushionMat = new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.62, metalness: 0.04 });
    this.seatArmMat = new THREE.MeshStandardMaterial({ color: 0x9e9487, roughness: 0.45, metalness: 0.1 });
    this.seatStitchMat = new THREE.MeshStandardMaterial({ color: 0xd1c9bc, roughness: 0.4, metalness: 0.3 });

    this.resizeObserver = null;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this._buildExteriorSky();
    this._buildCabinArchitecture();
    this._buildClubSeats();
    this._bindEvents();
  }

  _buildExteriorSky() {
    const skyGeo = new THREE.SphereGeometry(38, 32, 24);
    this.skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.exteriorGroup.add(this.skyDome);

    // Volumetric 3D cloud clusters outside both left & right panoramic windows
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfed7aa,
      roughness: 1.0,
      metalness: 0,
      transparent: true,
      opacity: 0.78
    });

    const cloudPuffGeo = new THREE.SphereGeometry(1, 12, 10);
    for (let i = 0; i < 24; i++) {
      const cluster = new THREE.Group();
      const side = i % 2 === 0 ? -1 : 1;
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(cloudPuffGeo, this.cloudMat);
        puff.scale.set(1.4 + Math.random() * 1.4, 0.45 + Math.random() * 0.35, 1.2 + Math.random() * 1.3);
        puff.position.set((p - 1) * 0.9, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.9);
        cluster.add(puff);
      }
      cluster.position.set(
        side * (6.2 + Math.random() * 10),
        -1.6 + Math.random() * 3.4,
        -18 + Math.random() * 34
      );
      cluster.userData = { speed: 1.4 + Math.random() * 1.8 };
      this.exteriorGroup.add(cluster);
      this.cloudMeshes.push(cluster);
    }

    // Exterior stars (shown in night/aurora skies)
    const starCount = 450;
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 28 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.65;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) - 3;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.85 })
    );
    this.exteriorGroup.add(this.starPoints);
  }

  _buildCabinArchitecture() {
    const R = 1.90;
    const cylCenterY = 0.02;
    const L = 6.6;
    const centerZ = -0.35;
    const wallX = 1.66;
    const windowZs = [-1.85, -0.45, 0.95];
    const winY = 0.20;
    const winRx = 0.42;
    const winRy = 0.35;

    // 1. Cabin Floor (extends slightly past side walls so seams are 100% watertight)
    const floorGeo = new THREE.PlaneGeometry(wallX * 2 + 0.3, L);
    const floor = new THREE.Mesh(floorGeo, this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.15, centerZ);
    floor.receiveShadow = true;
    this.shellGroup.add(floor);

    // 2. Watertight Curved Overhead Ceiling Arch (theta = Math.PI is TOP after rotation.x = PI/2!)
    const ceilingGeo = new THREE.CylinderGeometry(R, R, L, 44, 1, true, Math.PI * 0.60, Math.PI * 0.80);
    const ceiling = new THREE.Mesh(ceilingGeo, this.ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, cylCenterY, centerZ);
    this.shellGroup.add(ceiling);

    // 3. Watertight Left & Right Fuselage Side Walls with True Oval Window Cutouts
    const wallShape = new THREE.Shape();
    // Shape X maps to local Z along cabin (-3.45..+3.05), Shape Y maps to world Y (-1.22..+1.06)
    wallShape.moveTo(-3.45, -1.22);
    wallShape.lineTo(3.05, -1.22);
    wallShape.lineTo(3.05, 1.06);
    wallShape.lineTo(-3.45, 1.06);
    wallShape.closePath();

    windowZs.forEach(wz => {
      const hole = new THREE.Path();
      hole.absellipse(wz, winY, winRx, winRy, 0, Math.PI * 2, true, 0);
      wallShape.holes.push(hole);
    });

    const sideWallGeo = new THREE.ExtrudeGeometry(wallShape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 28
    });

    [-1, 1].forEach(side => {
      // Main pierced side wall panel (extruded outward away from cabin interior)
      const sideWall = new THREE.Mesh(sideWallGeo, this.wallMat);
      sideWall.rotation.y = Math.PI / 2; // Shape +X -> world -Z; flip scale.x so wz matches exact world Z!
      sideWall.scale.x = -1;
      sideWall.position.x = side === 1 ? wallX : -wallX - 0.14;
      sideWall.receiveShadow = true;
      this.shellGroup.add(sideWall);

      // Lower luxury wainscot / dado panel below windows
      const dado = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, L), this.lowerWallMat);
      dado.position.set(side * (wallX - 0.03), -0.74, centerZ);
      dado.receiveShadow = true;
      this.shellGroup.add(dado);

      // Sculpted Metallic Oval Window Frames + Subtle Tinted Glass seated right in each cutout
      windowZs.forEach(wz => {
        const frameGroup = new THREE.Group();
        frameGroup.position.set(side * (wallX - 0.01), winY, wz);
        frameGroup.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;

        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.048, 16, 40), this.trimMat);
        bezel.scale.set(winRx / 0.41, winRy / 0.41, 0.85);
        frameGroup.add(bezel);

        const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.014, 10, 36), this.accentTrimMat);
        innerRim.scale.set(winRx / 0.41, winRy / 0.41, 0.8);
        innerRim.position.z = 0.032;
        frameGroup.add(innerRim);

        const glass = new THREE.Mesh(
          new THREE.CircleGeometry(0.4, 32),
          new THREE.MeshPhysicalMaterial({
            color: 0xdbeafe,
            transparent: true,
            opacity: 0.11,
            roughness: 0.08,
            metalness: 0.08,
            side: THREE.DoubleSide
          })
        );
        glass.scale.set(winRx / 0.41, winRy / 0.41, 1);
        frameGroup.add(glass);

        this.shellGroup.add(frameGroup);
      });

      // Side Wall Accent Trim Rail along top of wainscot
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, L), this.accentTrimMat);
      rail.position.set(side * (wallX - 0.04), -0.3, centerZ);
      this.shellGroup.add(rail);

      // Upper cornice trim rail seated right at the ceiling-to-wall joint
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, L), this.lowerWallMat);
      cornice.position.set(side * (wallX - 0.05), 0.92, centerZ);
      this.shellGroup.add(cornice);

      // Continuous Glowing Overhead LED Cove Light Strip tucked along curved ceiling arch
      const cove = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, L - 0.5), this.coveEmissiveMat);
      cove.position.set(side * 1.42, 1.18, centerZ);
      cove.rotation.z = side * 0.48;
      this.shellGroup.add(cove);
    });

    // 4. Watertight Forward & Aft Bulkhead Walls (oversized rectangles clipped cleanly by fuselage walls)
    const bulkheadWall = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6), this.lowerWallMat);
    bulkheadWall.position.set(0, 0.3, -3.28);
    bulkheadWall.receiveShadow = true;
    this.shellGroup.add(bulkheadWall);

    // Decorative vertical wood/accent pilasters flanking forward bulkhead
    [-1.42, 1.42].forEach(px => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.12), this.accentTrimMat);
      pilaster.position.set(px, 0.15, -3.24);
      this.shellGroup.add(pilaster);
    });

    const aftWall = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6), this.lowerWallMat);
    aftWall.rotation.y = Math.PI;
    aftWall.position.set(0, 0.3, 2.92);
    this.shellGroup.add(aftWall);

    // Forward Credenza Base + Glossy Countertop
    const credenzaBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 0.84, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x262b36, roughness: 0.44, metalness: 0.25 })
    );
    credenzaBody.position.set(0, -0.73, -2.9);
    credenzaBody.receiveShadow = true;
    credenzaBody.castShadow = true;
    this.shellGroup.add(credenzaBody);

    const credenzaTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.62, 0.055, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.22, metalness: 0.18 })
    );
    credenzaTop.position.set(0, -0.29, -2.88);
    credenzaTop.receiveShadow = true;
    this.shellGroup.add(credenzaTop);

    const credenzaTrim = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.025, 0.025), this.accentTrimMat);
    credenzaTrim.position.set(0, -0.315, -2.5);
    this.shellGroup.add(credenzaTrim);

    // 5. Celestial Starlight Headliner (embedded cleanly across the true top ceiling arch!)
    const starCount = 190;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 0.54;
      const z = -3.0 + Math.random() * 5.2;
      const r = R - 0.055;
      starPositions[i * 3] = Math.sin(ang) * r;
      starPositions[i * 3 + 1] = Math.cos(ang) * r + cylCenterY;
      starPositions[i * 3 + 2] = z;
    }
    const headlinerGeo = new THREE.BufferGeometry();
    headlinerGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.starlightHeadliner = new THREE.Points(
      headlinerGeo,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.038, transparent: true, opacity: 0.92 })
    );
    this.starlightHeadliner.visible = false;
    this.shellGroup.add(this.starlightHeadliner);
  }

  _createClubChairMesh() {
    const chair = new THREE.Group();

    // Chrome swivel pedestal
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 20), this.trimMat);
    base.position.y = 0.06;
    chair.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 16), this.trimMat);
    stem.position.y = 0.22;
    chair.add(stem);

    // Seat Pan + Cushion
    const seatShell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.66), this.seatBaseMat);
    seatShell.position.set(0, 0.36, 0.02);
    seatShell.castShadow = true;
    seatShell.receiveShadow = true;
    chair.add(seatShell);

    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.58), this.seatCushionMat);
    seatPad.position.set(0, 0.45, 0.04);
    seatPad.castShadow = true;
    seatPad.receiveShadow = true;
    chair.add(seatPad);

    // Ergonomic Reclined Backrest
    const backShell = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.78, 0.15), this.seatBaseMat);
    backShell.position.set(0, 0.78, -0.28);
    backShell.rotation.x = -0.14;
    backShell.castShadow = true;
    chair.add(backShell);

    const lumbarPad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.08), this.seatCushionMat);
    lumbarPad.position.set(0, 0.71, -0.2);
    lumbarPad.rotation.x = -0.14;
    chair.add(lumbarPad);

    // Headrest Bolster
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.11), this.seatCushionMat);
    headrest.position.set(0, 1.08, -0.23);
    headrest.rotation.x = -0.08;
    chair.add(headrest);

    // Contrast Accent Piping Strip across backrest
    const piping = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.09), this.seatStitchMat);
    piping.position.set(0, 0.94, -0.22);
    chair.add(piping);

    // Dual Sculpted Armrests
    [-0.36, 0.36].forEach(ax => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.64), this.seatArmMat);
      arm.position.set(ax, 0.58, -0.02);
      arm.castShadow = true;
      chair.add(arm);

      const armSupport = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.54), this.seatBaseMat);
      armSupport.position.set(ax, 0.44, -0.04);
      chair.add(armSupport);
    });

    return chair;
  }

  _buildClubSeats() {
    const placements = [
      { x: -1.1, z: -1.48, rotY: 0.42 },
      { x: 1.1, z: -1.48, rotY: -0.42 },
      { x: -1.1, z: 0.58, rotY: Math.PI - 0.42 },
      { x: 1.1, z: 0.58, rotY: -(Math.PI - 0.42) }
    ];
    placements.forEach(p => {
      const chair = this._createClubChairMesh();
      chair.position.set(p.x, -1.15, p.z);
      chair.rotation.y = p.rotY;
      this.seatsGroup.add(chair);
    });
  }

  _rebuildDesk(variant) {
    disposeGroup(this.deskGroup);

    // Center Executive Conference/Study Table
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, -1.15, -0.45);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.25, metalness: 0.12 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.35, metalness: 0.72 });

    const pedestalBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.08, 24), legMat);
    pedestalBase.position.y = 0.04;
    tableGroup.add(pedestalBase);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.66, 20), legMat);
    pedestal.position.y = 0.38;
    tableGroup.add(pedestal);

    const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.32), woodMat);
    tabletop.position.y = 0.72;
    tabletop.castShadow = true;
    tabletop.receiveShadow = true;
    tableGroup.add(tabletop);

    const tableEdge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 1.34), this.accentTrimMat);
    tableEdge.position.y = 0.7;
    tableGroup.add(tableEdge);

    const topY = 0.75;

    if (variant === 'laptop-lamp') {
      // Sleek Aluminum Laptop
      const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.016, 0.26), metalMat);
      base.position.set(-0.08, topY + 0.008, 0.05);
      tableGroup.add(base);

      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.012), metalMat);
      lid.position.set(-0.08, topY + 0.13, -0.09);
      lid.rotation.x = -0.22;
      tableGroup.add(lid);

      const screenTex = createScreenTexture('FOCUS SESSION', 'STRATOS WORKSTATION', '#38BDF8', 0.65);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.21),
        new THREE.MeshBasicMaterial({ map: screenTex })
      );
      screen.position.set(-0.08, topY + 0.13, -0.082);
      screen.rotation.x = -0.22;
      tableGroup.add(screen);

      // Emerald Banker Lamp + Warm Desk Point Light
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.22, metalness: 0.88 });
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 18), brassMat);
      lampBase.position.set(0.34, topY + 0.015, -0.25);
      tableGroup.add(lampBase);

      const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.32, 12), brassMat);
      lampStem.position.set(0.34, topY + 0.17, -0.25);
      tableGroup.add(lampStem);

      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.11, 0.18, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x166534, emissiveIntensity: 0.55, roughness: 0.2 })
      );
      shade.rotation.z = Math.PI / 2;
      shade.position.set(0.34, topY + 0.32, -0.22);
      tableGroup.add(shade);

      const deskLight = new THREE.PointLight(0xfde68a, 0.9, 2.2, 2);
      deskLight.position.set(0.3, topY + 0.26, -0.18);
      tableGroup.add(deskLight);
    } else if (variant === 'dual-monitor') {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 });
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 12), darkMat);
      stand.position.set(0, topY + 0.17, -0.34);
      tableGroup.add(stand);

      const screenTex1 = createScreenTexture('SYSTEMS CODE', 'COMPILING FOCUS...', '#34D399', 0.78);
      const screenTex2 = createScreenTexture('FLIGHT TELEMETRY', 'MACH 0.85 • FL430', '#38BDF8', 0.54);

      [-0.25, 0.25].forEach((mx, idx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.022), darkMat);
        frame.position.set(mx, topY + 0.32, -0.28 + Math.abs(mx) * 0.12);
        frame.rotation.y = idx === 0 ? 0.22 : -0.22;
        tableGroup.add(frame);

        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(0.43, 0.25),
          new THREE.MeshBasicMaterial({ map: idx === 0 ? screenTex1 : screenTex2 })
        );
        panel.position.set(mx, topY + 0.32, -0.267 + Math.abs(mx) * 0.12);
        panel.rotation.y = idx === 0 ? 0.22 : -0.22;
        tableGroup.add(panel);
      });

      // Mechanical Keyboard
      const kb = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.022, 0.13),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.22 })
      );
      kb.position.set(0, topY + 0.011, 0.12);
      tableGroup.add(kb);
    } else if (variant === 'scholar') {
      // Stacked hardcover books
      const bookColors = [0x7f1d1d, 0x1e3a5f, 0x14532d];
      bookColors.forEach((col, i) => {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.28 - i * 0.02, 0.055, 0.22 - i * 0.015),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
        );
        bk.position.set(-0.34, topY + 0.028 + i * 0.055, -0.22);
        bk.rotation.y = i * 0.12;
        tableGroup.add(bk);
      });

      // Open Leather Journal
      const pageMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
      const leftPg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.26), pageMat);
      leftPg.position.set(-0.02, topY + 0.012, 0.14);
      leftPg.rotation.z = -0.06;
      tableGroup.add(leftPg);
      const rightPg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.26), pageMat);
      rightPg.position.set(0.18, topY + 0.012, 0.14);
      rightPg.rotation.z = 0.06;
      tableGroup.add(rightPg);

      // Miniature Brass Globe
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.25, metalness: 0.85 });
      const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 16), brassMat);
      globeBase.position.set(0.32, topY + 0.02, -0.25);
      tableGroup.add(globeBase);
      const globeSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.35, metalness: 0.3 })
      );
      globeSphere.position.set(0.32, topY + 0.16, -0.25);
      tableGroup.add(globeSphere);
      const globeRing = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.008, 8, 24), brassMat);
      globeRing.position.set(0.32, topY + 0.16, -0.25);
      globeRing.rotation.y = 0.5;
      tableGroup.add(globeRing);
    } else {
      // Standard Fold-Out Study Table: crisp notebook + fountain pen
      const nb = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.018, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
      );
      nb.position.set(-0.04, topY + 0.01, 0.08);
      nb.rotation.y = -0.08;
      tableGroup.add(nb);

      const pen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.2, metalness: 0.85 })
      );
      pen.rotation.z = Math.PI / 2;
      pen.rotation.y = 0.45;
      pen.position.set(0.18, topY + 0.014, 0.12);
      tableGroup.add(pen);
    }

    this.deskGroup.add(tableGroup);
  }

  _rebuildGalley(variant) {
    disposeGroup(this.galleyGroup);
    this.steamWisps = [];

    const g = new THREE.Group();
    g.position.set(-0.56, -0.26, -2.86);

    if (variant === 'espresso') {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.65 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.2, metalness: 0.9 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.32), darkMat);
      body.position.y = 0.22;
      g.add(body);

      const header = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.11, 0.34), brassMat);
      header.position.y = 0.42;
      g.add(header);

      // Ceramic Espresso Cup
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.038, 0.075, 16),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
      );
      cup.position.set(0, 0.06, 0.19);
      g.add(cup);

      // Soft steam wisps
      for (let i = 0; i < 3; i++) {
        const wisp = new THREE.Mesh(
          new THREE.SphereGeometry(0.028, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
        );
        wisp.position.set((i - 1) * 0.02, 0.15 + i * 0.05, 0.19);
        wisp.userData = { baseY: 0.13 + i * 0.04, phase: i * 1.9 };
        g.add(wisp);
        this.steamWisps.push(wisp);
      }
    } else if (variant === 'matcha') {
      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.035, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.55 })
      );
      tray.position.y = 0.018;
      g.add(tray);

      // Stoneware Matcha Bowl + Green Foam
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.08, 0.11, 20),
        new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.65 })
      );
      bowl.position.set(-0.15, 0.09, 0.02);
      g.add(bowl);

      const matchaTop = new THREE.Mesh(
        new THREE.CircleGeometry(0.095, 20),
        new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.7 })
      );
      matchaTop.rotation.x = -Math.PI / 2;
      matchaTop.position.set(-0.15, 0.146, 0.02);
      g.add(matchaTop);

      // Miniature Bonsai Tree
      const pot = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.09, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
      );
      pot.position.set(0.16, 0.08, -0.02);
      g.add(pot);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.035, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
      );
      trunk.position.set(0.16, 0.21, -0.02);
      trunk.rotation.z = 0.22;
      g.add(trunk);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
      [[0.12, 0.32, 0], [0.22, 0.36, -0.03], [0.18, 0.28, 0.04]].forEach(([lx, ly, lz]) => {
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), leafMat);
        canopy.scale.set(1.3, 0.65, 1.1);
        canopy.position.set(lx, ly, lz);
        g.add(canopy);
      });
    } else if (variant === 'champagne') {
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.28, 22), silverMat);
      bucket.position.set(-0.12, 0.14, 0);
      g.add(bucket);

      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.055, 0.38, 16),
        new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.18, metalness: 0.2 })
      );
      bottle.position.set(-0.08, 0.32, 0);
      bottle.rotation.z = -0.25;
      g.add(bottle);

      const foil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.036, 0.1, 14),
        new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.25, metalness: 0.88 })
      );
      foil.position.set(-0.03, 0.5, 0);
      foil.rotation.z = -0.25;
      g.add(foil);

      // Twin Crystal Flutes
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.68,
        roughness: 0.08
      });
      [0.14, 0.27].forEach(fx => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), glassMat);
        stem.position.set(fx, 0.06, 0.06);
        g.add(stem);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.014, 0.15, 14), glassMat);
        cup.position.set(fx, 0.18, 0.06);
        g.add(cup);
      });
    } else {
      // Alpine Crystal Water Carafe
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.58,
        roughness: 0.06,
        metalness: 0.05
      });
      const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.082, 0.28, 20), glassMat);
      carafe.position.set(-0.05, 0.14, 0);
      g.add(carafe);

      const tumbler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 16), glassMat);
      tumbler.position.set(0.13, 0.055, 0.06);
      g.add(tumbler);
    }

    this.galleyGroup.add(g);
  }

  _rebuildBulkhead(variant) {
    disposeGroup(this.bulkheadGroup);
    this.clockHands = null;
    this.cinemaMat = null;

    const b = new THREE.Group();
    b.position.set(0, 0.58, -3.22);

    if (variant === 'map') {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.78, 1.02, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.25, metalness: 0.85 })
      );
      b.add(frame);

      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.66, 0.9),
        new THREE.MeshBasicMaterial({ map: createBrassMapTexture() })
      );
      plaque.position.z = 0.036;
      b.add(plaque);
    } else if (variant === 'cinema') {
      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(1.92, 1.08, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.2, metalness: 0.8 })
      );
      b.add(bezel);

      this.cinemaMat = new THREE.MeshBasicMaterial({
        map: createScreenTexture('READY FOR DEPARTURE', 'STRATOS AVIONICS HUD', '#38BDF8', 0)
      });
      const oled = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.98), this.cinemaMat);
      oled.position.z = 0.032;
      b.add(oled);
      this._refreshCinemaScreen();
    } else if (variant === 'library') {
      const shelfWood = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.45 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.84, 1.12, 0.18), shelfWood);
      b.add(back);

      // Shelves
      [-0.5, 0.02, 0.52].forEach(sy => {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.045, 0.24), shelfWood);
        plank.position.set(0, sy, 0.04);
        b.add(plank);
      });

      // Warm LED under-shelf strips
      [-0.01, 0.49].forEach(ly => {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(1.72, 0.018, 0.02),
          new THREE.MeshBasicMaterial({ color: 0xfde68a })
        );
        strip.position.set(0, ly, 0.1);
        b.add(strip);
      });

      // 3D Hardcover Books across 2 shelves
      const palette = [0x881337, 0x1e3a5f, 0x92400e, 0x14532d, 0xd4a359, 0x334155, 0x0f766e, 0x6d28d9];
      [-0.25, 0.27].forEach((rowY, rowIdx) => {
        let bx = -0.78;
        for (let i = 0; i < 14; i++) {
          const bw = 0.075 + ((i * 7 + rowIdx * 3) % 4) * 0.012;
          const bh = 0.34 + ((i * 5 + rowIdx) % 5) * 0.025;
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(bw, bh, 0.17),
            new THREE.MeshStandardMaterial({ color: palette[(i + rowIdx * 3) % palette.length], roughness: 0.65 })
          );
          book.position.set(bx, rowY - (0.44 - bh) / 2, 0.04);
          b.add(book);
          bx += bw + 0.022;
        }
      });
    } else {
      // Swiss Aviation Chronometer with live ticking 3D hands
      const bezel = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.036, 14, 36),
        new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.2, metalness: 0.9 })
      );
      b.add(bezel);

      const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.35, 32),
        new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 0.35 })
      );
      face.position.z = 0.01;
      b.add(face);

      // Hour ticks
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(0.016, i % 3 === 0 ? 0.06 : 0.03, 0.01),
          new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfde68a : 0x94a3b8 })
        );
        tick.position.set(Math.sin(ang) * 0.28, Math.cos(ang) * 0.28, 0.02);
        tick.rotation.z = -ang;
        b.add(tick);
      }

      const hourPivot = new THREE.Group();
      hourPivot.position.z = 0.028;
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.18, 0.01), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      hourHand.position.y = 0.08;
      hourPivot.add(hourHand);
      b.add(hourPivot);

      const minPivot = new THREE.Group();
      minPivot.position.z = 0.035;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.25, 0.01), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
      minHand.position.y = 0.11;
      minPivot.add(minHand);
      b.add(minPivot);

      this.clockHands = { hourPivot, minPivot };
    }

    this.bulkheadGroup.add(b);
  }

  _rebuildCompanion(variant) {
    disposeGroup(this.companionGroup);
    this.vinylPlatter = null;
    this.breathingPet = null;

    if (variant === 'plant') {
      const p = new THREE.Group();
      p.position.set(1.18, -1.15, -2.35);

      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.16, 0.38, 22),
        new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.26, metalness: 0.85 })
      );
      pot.position.y = 0.19;
      pot.castShadow = true;
      p.add(pot);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55, side: THREE.DoubleSide });
      const angles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
      angles.forEach((a, idx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.45 + (idx % 3) * 0.12, 8), leafMat);
        stem.position.set(Math.cos(a) * 0.08, 0.46, Math.sin(a) * 0.08);
        stem.rotation.z = Math.cos(a) * 0.35;
        stem.rotation.x = Math.sin(a) * 0.35;
        p.add(stem);

        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), leafMat);
        leaf.scale.set(1.3, 0.15, 1.0);
        leaf.position.set(Math.cos(a) * 0.22, 0.68 + (idx % 3) * 0.11, Math.sin(a) * 0.22);
        leaf.rotation.set(Math.sin(a) * 0.45, -a, Math.cos(a) * 0.35);
        p.add(leaf);
      });

      this.companionGroup.add(p);
    } else if (variant === 'cat' || variant === 'shiba') {
      const pet = new THREE.Group();
      // Rests cozily on front-right club chair seat cushion
      pet.position.set(1.06, -0.62, -1.44);
      pet.rotation.y = -0.55;

      const isCat = variant === 'cat';
      const primaryMat = new THREE.MeshStandardMaterial({ color: isCat ? 0x18181b : 0xd97736, roughness: 0.85 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: isCat ? 0xf8fafc : 0xfef3c7, roughness: 0.9 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), primaryMat);
      body.scale.set(1.25, 0.68, 0.95);
      body.castShadow = true;
      pet.add(body);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), bellyMat);
      belly.scale.set(1.1, 0.65, 0.9);
      belly.position.set(0.05, -0.02, 0.09);
      pet.add(belly);

      // Head
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), primaryMat);
      head.position.set(-0.14, 0.08, 0.08);
      pet.add(head);

      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), bellyMat);
      muzzle.position.set(-0.18, 0.05, 0.16);
      pet.add(muzzle);

      // Pointy Ears
      const earGeo = new THREE.ConeGeometry(0.042, 0.095, 6);
      [-0.06, 0.06].forEach(ex => {
        const ear = new THREE.Mesh(earGeo, primaryMat);
        ear.position.set(-0.14 + ex, 0.19, 0.06);
        ear.rotation.z = -ex * 3.5;
        pet.add(ear);
      });

      if (!isCat) {
        // Red Aviator Scarf for Shiba Inu
        const scarf = new THREE.Mesh(
          new THREE.TorusGeometry(0.095, 0.028, 10, 20),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 })
        );
        scarf.rotation.x = Math.PI / 2;
        scarf.position.set(-0.1, 0.03, 0.08);
        pet.add(scarf);
      }

      // Curled Tail
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20, Math.PI * 1.15), primaryMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.set(0.15, 0.01, -0.02);
      pet.add(tail);

      this.breathingPet = pet;
      this.companionGroup.add(pet);
    } else if (variant === 'vinyl') {
      const v = new THREE.Group();
      v.position.set(0.55, -0.26, -2.86);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.09, 0.44),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.35 })
      );
      plinth.position.y = 0.045;
      v.add(plinth);

      // Spinning 3D Vinyl Platter
      const platterGroup = new THREE.Group();
      platterGroup.position.set(-0.05, 0.098, 0);

      const record = new THREE.Mesh(
        new THREE.CylinderGeometry(0.175, 0.175, 0.012, 32),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.22, metalness: 0.4 })
      );
      platterGroup.add(record);

      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.058, 0.015, 24),
        new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.4 })
      );
      platterGroup.add(label);

      const grooveMark = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.017, 0.13),
        new THREE.MeshBasicMaterial({ color: 0x475569 })
      );
      grooveMark.position.z = 0.07;
      platterGroup.add(grooveMark);

      v.add(platterGroup);
      this.vinylPlatter = platterGroup;

      // Tonearm
      const armBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.036, 0.04, 14),
        this.trimMat
      );
      armBase.position.set(0.19, 0.11, -0.12);
      v.add(armBase);

      const tonearm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 8), this.trimMat);
      tonearm.rotation.x = Math.PI / 2;
      tonearm.rotation.z = 0.42;
      tonearm.position.set(0.13, 0.125, -0.02);
      v.add(tonearm);

      this.companionGroup.add(v);
    } else {
      // Folded Cashmere Throw draped on front-right club chair
      const throwBlanket = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.08, 0.28),
        new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.92 })
      );
      throwBlanket.position.set(1.06, -0.64, -1.44);
      throwBlanket.rotation.y = -0.45;
      this.companionGroup.add(throwBlanket);
    }
  }

  _refreshCinemaScreen() {
    if (!this.cinemaMat) return;
    const f = this.activeFlight;
    const title = f ? `${f.originCode} → ${f.destinationCode}` : 'READY FOR DEPARTURE';
    const sub = f
      ? `FL430 • ${formatCountdown(f.totalSeconds - f.elapsedSeconds)}`
      : 'STRATOS AVIONICS HUD';
    const pct = f ? f.elapsedSeconds / f.totalSeconds : 0;

    if (this.cinemaMat.map) this.cinemaMat.map.dispose();
    this.cinemaMat.map = createScreenTexture(title, sub, '#38BDF8', pct);
    this.cinemaMat.needsUpdate = true;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this.activePointers = new Map();
    this.pinchStartDist = null;
    this.pinchStartZoom = this.targetZoomOffset;

    const getPinchDist = () => {
      const pts = Array.from(this.activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    dom.addEventListener('pointerdown', e => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.setPointerCapture(e.pointerId);

      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.pinchStartDist = getPinchDist();
        this.pinchStartZoom = this.targetZoomOffset;
      }
    });

    dom.addEventListener('pointermove', e => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2 && this.pinchStartDist) {
        const curDist = getPinchDist();
        const delta = this.pinchStartDist - curDist;
        this.targetZoomOffset = Math.max(-0.65, Math.min(0.6, this.pinchStartZoom + delta * 0.0055));
        return;
      }

      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.targetLookOffsetYaw = Math.max(-0.95, Math.min(0.95, this.targetLookOffsetYaw - dx * 0.005));
      this.targetLookOffsetPitch = Math.max(-0.45, Math.min(0.48, this.targetLookOffsetPitch - dy * 0.0042));
    });

    const endDrag = e => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) this.pinchStartDist = null;
      if (this.activePointers.size === 1) {
        const [rem] = this.activePointers.values();
        this.lastPointer = { x: rem.x, y: rem.y };
        this.isDragging = true;
      } else if (this.activePointers.size === 0) {
        this.isDragging = false;
      }
    };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);

    dom.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        this.targetZoomOffset = Math.max(-0.65, Math.min(0.6, this.targetZoomOffset + e.deltaY * 0.0012));
      },
      { passive: false }
    );
  }

  _effectiveFov(baseFov) {
    if (!this.container) return baseFov;
    const aspect = this.container.clientWidth / Math.max(1, this.container.clientHeight);
    return aspect < 1.15 ? Math.min(72, baseFov + 14) : baseFov;
  }

  setCameraPreset(name) {
    const p = CAMERA_PRESETS[name];
    if (!p) return;
    this.presetName = name;
    this.targetCamPos.set(...p.pos);
    this.targetLook.set(...p.target);
    this.targetLookOffsetYaw = 0;
    this.targetLookOffsetPitch = 0;
    this.targetZoomOffset = 0;
    this.camera.fov = this._effectiveFov(p.fov);
    this.camera.updateProjectionMatrix();

    if (this.container) {
      this.container.querySelectorAll('.cabin-cam-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cam === name);
      });
    }
  }

  mount(hostEl) {
    if (!hostEl) return;

    if (this.container !== hostEl) {
      this.container = hostEl;
      hostEl.innerHTML = '';
      hostEl.appendChild(this.renderer.domElement);

      const hud = document.createElement('div');
      hud.className = 'cabin-controls-hud';
      hud.innerHTML = `
        <span class="globe-hint">Drag to look • Pinch to zoom</span>
        <div class="cabin-cam-pills">
          <button type="button" class="chip-btn cabin-cam-btn ${this.presetName === 'salon' ? 'active' : ''}" data-cam="salon">Salon</button>
          <button type="button" class="chip-btn cabin-cam-btn ${this.presetName === 'desk' ? 'active' : ''}" data-cam="desk">Desk</button>
          <button type="button" class="chip-btn cabin-cam-btn ${this.presetName === 'galley' ? 'active' : ''}" data-cam="galley">Galley</button>
          <button type="button" class="chip-btn cabin-cam-btn ${this.presetName === 'window' ? 'active' : ''}" data-cam="window">Window</button>
        </div>
      `;
      hud.addEventListener('click', e => {
        const btn = e.target.closest('.cabin-cam-btn');
        if (btn) this.setCameraPreset(btn.dataset.cam);
      });
      hostEl.appendChild(hud);

      if (this.resizeObserver) this.resizeObserver.disconnect();
      this.resizeObserver = new ResizeObserver(() => this._resize());
      this.resizeObserver.observe(hostEl);
      this._resize();
    }

    if (!this.rafId) {
      this._startLoop();
    }
  }

  unmount() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.container = null;
  }

  _resize() {
    if (!this.container) return;
    const w = Math.max(260, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    this.camera.aspect = w / h;
    const baseFov = (CAMERA_PRESETS[this.presetName] || CAMERA_PRESETS.salon).fov;
    this.camera.fov = this._effectiveFov(baseFov);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  syncState({
    equipped = DEFAULT_EQUIPPED,
    previewItemId = null,
    skyPreset = 'auto',
    flightProgress = 0,
    isFlying = false,
    activeFlight = null
  }) {
    this.activeFlight = activeFlight;

    const effective = { ...DEFAULT_EQUIPPED, ...equipped };
    if (previewItemId) {
      const preview = getCabinItem(previewItemId);
      if (preview) effective[preview.category] = preview.id;
    }

    const skyMode = resolveSkyMode(skyPreset, flightProgress, isFlying);
    if (skyMode !== this.lastSkyMode) {
      this.lastSkyMode = skyMode;
      const cfg = getSkyConfig(skyMode);
      if (this.skyMat.map) this.skyMat.map.dispose();
      this.skyMat.map = createSkyTexture(cfg);
      this.skyMat.needsUpdate = true;
      this.cloudMat.color.setHex(cfg.cloudColor);
      this.cloudMat.opacity = cfg.cloudOpacity;
      this.sunLight.color.setHex(cfg.sunColor);
      this.sunLight.intensity = cfg.sunIntensity;
      this.starPoints.visible = cfg.stars;
    }

    const eqKey = JSON.stringify(effective);
    if (eqKey !== this.lastEquippedKey) {
      const prev = this.lastEquippedKey ? JSON.parse(this.lastEquippedKey) : {};
      this.lastEquippedKey = eqKey;

      // 1. Shell & Trim
      if (prev.shell !== effective.shell) {
        const shellItem = getCabinItem(effective.shell) || getCabinItem(DEFAULT_EQUIPPED.shell);
        const s = shellItem.style;
        if (this.wallMat.map) this.wallMat.map.dispose();
        this.wallMat.map = createWallTexture(shellItem.id, s);
        this.wallMat.color.set('#ffffff');
        this.wallMat.needsUpdate = true;
        this.lowerWallMat.color.set(s.wallLower);
        this.ceilingMat.color.set(s.wallTop);
        this.trimMat.color.set(s.windowFrame);
        this.accentTrimMat.color.set(s.accentLine);
      }

      // 2. Seats Upholstery
      if (prev.seats !== effective.seats) {
        const st = (getCabinItem(effective.seats) || getCabinItem(DEFAULT_EQUIPPED.seats)).style;
        this.seatBaseMat.color.set(st.base);
        this.seatCushionMat.color.set(st.cushion);
        this.seatArmMat.color.set(st.armrest);
        this.seatStitchMat.color.set(st.stitch);
      }

      // 3. Flooring
      if (prev.floor !== effective.floor) {
        const fl = (getCabinItem(effective.floor) || getCabinItem(DEFAULT_EQUIPPED.floor)).style;
        if (this.floorMat.map) this.floorMat.map.dispose();
        this.floorMat.map = createFloorTexture(fl);
        this.floorMat.color.set('#ffffff');
        this.floorMat.roughness = fl.pattern === 'herringbone' ? 0.32 : 0.85;
        this.floorMat.needsUpdate = true;
      }

      // 4. Ambient Cove Lighting + Starlight Headliner
      if (prev.lighting !== effective.lighting) {
        const lg = (getCabinItem(effective.lighting) || getCabinItem(DEFAULT_EQUIPPED.lighting)).style;
        this.coveEmissiveMat.color.set(lg.strip);
        this.coveEmissiveMat.emissive.set(lg.strip);
        this.coveLightL.color.set(lg.accent);
        this.coveLightR.color.set(lg.accent);
        this.coveLightFront.color.set(lg.strip);
        this.starlightHeadliner.visible = Boolean(lg.starlight);
      }

      // 5. Study Desk & Tech
      if (prev.desk !== effective.desk) {
        const variant = (getCabinItem(effective.desk) || getCabinItem(DEFAULT_EQUIPPED.desk)).variant;
        this._rebuildDesk(variant);
      }

      // 6. Refreshments & Galley
      if (prev.galley !== effective.galley) {
        const variant = (getCabinItem(effective.galley) || getCabinItem(DEFAULT_EQUIPPED.galley)).variant;
        this._rebuildGalley(variant);
      }

      // 7. Bulkhead Decor
      if (prev.bulkhead !== effective.bulkhead) {
        const variant = (getCabinItem(effective.bulkhead) || getCabinItem(DEFAULT_EQUIPPED.bulkhead)).variant;
        this._rebuildBulkhead(variant);
      }

      // 8. Companion & Comfort
      if (prev.companion !== effective.companion) {
        const variant = (getCabinItem(effective.companion) || getCabinItem(DEFAULT_EQUIPPED.companion)).variant;
        this._rebuildCompanion(variant);
      }
    }

    // Refresh live 4K cinema bulkhead display at most once per second during flight
    if (this.cinemaMat && performance.now() - this.lastCinemaTick > 900) {
      this.lastCinemaTick = performance.now();
      this._refreshCinemaScreen();
    }
  }

  _startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      // Drift exterior 3D clouds smoothly past the oval jet windows
      const cruiseMult = this.activeFlight && !this.activeFlight.paused ? 2.2 : 0.7;
      for (const cloud of this.cloudMeshes) {
        cloud.position.z += dt * cloud.userData.speed * cruiseMult;
        if (cloud.position.z > 18) {
          cloud.position.z = -20;
        }
      }

      // Live analog bulkhead clock hands
      if (this.clockHands) {
        const now = new Date();
        const minAng = -((now.getMinutes() + now.getSeconds() / 60) / 60) * Math.PI * 2;
        const hrAng = -(((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2;
        this.clockHands.minPivot.rotation.z = minAng;
        this.clockHands.hourPivot.rotation.z = hrAng;
      }

      // Spinning audiophile vinyl platter
      if (this.vinylPlatter) {
        this.vinylPlatter.rotation.y -= dt * 1.45;
      }

      // Gentle breathing animation on sleeping cat / Shiba Inu
      if (this.breathingPet) {
        this.breathingPet.scale.y = 1 + Math.sin(elapsed * 2.1) * 0.045;
      }

      // Gentle steam wisps over espresso bar
      for (const w of this.steamWisps) {
        w.position.y = w.userData.baseY + ((elapsed * 0.09 + w.userData.phase) % 0.16);
        w.material.opacity = 0.42 * (1 - ((elapsed * 0.09 + w.userData.phase) % 0.16) / 0.16);
      }

      // Subtle starlight headliner shimmer
      if (this.starlightHeadliner && this.starlightHeadliner.visible) {
        this.starlightHeadliner.material.opacity = 0.72 + Math.sin(elapsed * 2.2) * 0.22;
      }

      // Smoothly interpolate camera position & look-around offset
      this.camPos.lerp(this.targetCamPos, 0.09);
      this.lookTarget.lerp(this.targetLook, 0.09);
      this.lookOffsetYaw += (this.targetLookOffsetYaw - this.lookOffsetYaw) * 0.1;
      this.lookOffsetPitch += (this.targetLookOffsetPitch - this.lookOffsetPitch) * 0.1;
      this.zoomOffset += (this.targetZoomOffset - this.zoomOffset) * 0.1;

      // Apply subtle zoom along look vector while staying inside cabin bounds
      const forward = this.lookTarget.clone().sub(this.camPos).normalize();
      const finalPos = this.camPos.clone().addScaledVector(forward, -this.zoomOffset);
      finalPos.x = Math.max(-1.42, Math.min(1.42, finalPos.x));
      finalPos.y = Math.max(-0.55, Math.min(1.15, finalPos.y));
      finalPos.z = Math.max(-2.1, Math.min(2.65, finalPos.z));

      // Subtle organic aircraft cruise micro-sway
      const swayY = Math.sin(elapsed * 1.1) * 0.008;
      this.camera.position.set(finalPos.x, finalPos.y + swayY, finalPos.z);

      // Rotate look direction by user drag yaw/pitch
      const dir = this.lookTarget.clone().sub(finalPos);
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.lookOffsetYaw);
      dir.y += this.lookOffsetPitch * 2.1;
      this.camera.lookAt(finalPos.clone().add(dir));

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }
}

export const cabin3D = new Cabin3DController();
