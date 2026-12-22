import * as THREE from '../../vendor/three.module.min.js';
import { AIRPORTS, getAirportByCode } from '../data/airports.js';

const EARTH_RADIUS = 1.0;

/**
 * Geographic continent polygons in [lon, lat] degrees so the procedural Earth
 * texture aligns accurately with every airport's 3D coordinates.
 */
const WORLD_POLYGONS = [
  // North America
  [
    [-166, 65], [-156, 71], [-140, 70], [-126, 70], [-110, 68], [-94, 64],
    [-82, 62], [-78, 52], [-66, 59], [-55, 52], [-60, 46], [-70, 42],
    [-75, 36], [-81, 31], [-80, 25], [-83, 29], [-90, 29], [-97, 26],
    [-96, 19], [-88, 21], [-83, 10], [-78, 8], [-85, 11], [-93, 15],
    [-105, 20], [-110, 24], [-115, 31], [-122, 37], [-124, 48], [-134, 58],
    [-150, 60], [-162, 56]
  ],
  // Greenland
  [[-52, 60], [-42, 60], [-22, 70], [-18, 81], [-45, 83], [-68, 77], [-56, 68]],
  // Cuba / Caribbean hint
  [[-85, 22], [-75, 20], [-74, 21], [-83, 23]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-41, -22], [-48, -26], [-54, -34], [-62, -40], [-66, -48], [-68, -55],
    [-74, -52], [-73, -40], [-71, -30], [-70, -18], [-77, -12], [-81, -5],
    [-79, 2]
  ],
  // UK & Ireland
  [[-6, 50], [2, 51], [1, 55], [-3, 58], [-6, 57], [-5, 53]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  // Iceland
  [[-24, 64], [-14, 64], [-14, 66], [-23, 66]],
  // Europe (Mainland)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
    [5, 61], [12, 66], [20, 70], [31, 70], [38, 66], [42, 60], [38, 47],
    [29, 41], [24, 37], [19, 40], [16, 42], [13, 45], [12, 41], [16, 38],
    [13, 41], [8, 44], [3, 42], [-2, 36], [-6, 36]
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [33, 31],
    [40, 18], [43, 12], [51, 11], [46, 4], [40, -5], [40, -15], [35, -24],
    [28, -33], [18, -34], [15, -26], [12, -16], [12, -6], [9, 4], [2, 6],
    [-8, 5], [-16, 11]
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [48, -12], [44, -19]],
  // Eurasia / Asia + Middle East + India + SE Asia
  [
    [27, 41], [36, 36], [35, 31], [42, 13], [54, 17], [59, 22], [52, 26],
    [48, 30], [56, 27], [66, 25], [72, 20], [77, 8], [81, 15], [88, 22],
    [94, 18], [98, 16], [100, 7], [104, 1], [104, 10], [109, 12], [107, 21],
    [118, 24], [122, 31], [120, 38], [126, 38], [129, 35], [129, 41],
    [136, 45], [142, 54], [156, 52], [164, 60], [176, 66], [160, 70],
    [135, 72], [105, 76], [76, 72], [60, 69], [42, 66], [38, 48]
  ],
  // Japan
  [[130, 31], [136, 34], [141, 36], [144, 43], [141, 44], [138, 38], [131, 34]],
  // Philippines
  [[120, 14], [122, 18], [126, 11], [124, 7], [121, 11]],
  // Sumatra / Java / Borneo
  [[95, 5], [104, -1], [105, -6], [100, -3]],
  [[106, -6], [114, -8], [114, -7], [106, -6]],
  [[109, 1], [117, 6], [118, -2], [111, -3]],
  // Papua New Guinea
  [[132, -2], [141, -3], [150, -10], [144, -8], [136, -5]],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [142, -11], [146, -19],
    [153, -27], [151, -35], [146, -39], [138, -36], [129, -32], [115, -34],
    [113, -27]
  ],
  // New Zealand
  [[167, -46], [172, -41], [174, -42], [169, -46]],
  [[173, -35], [178, -38], [175, -41], [173, -38]],
  // Antarctica rim
  [[-180, -72], [-120, -73], [-62, -64], [-40, -75], [20, -70], [90, -68], [150, -70], [180, -72], [180, -90], [-180, -90]]
];

/**
 * Converts geographic (lat, lon) in degrees to 3D Cartesian coordinates matching
 * Three.js SphereGeometry UV layout.
 */
function latLonToVec3(lat, lon, radius = EARTH_RADIUS) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Generates paired high-resolution procedural Earth color + roughness textures.
 */
function createEarthTextures() {
  const W = 2048;
  const H = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rctx = roughCanvas.getContext('2d');

  // Deep luxury sapphire ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0, '#0C1A30');
  oceanGrad.addColorStop(0.2, '#0A1629');
  oceanGrad.addColorStop(0.5, '#0D1E38');
  oceanGrad.addColorStop(0.8, '#0A1629');
  oceanGrad.addColorStop(1, '#0D1B30');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, W, H);

  // Satin-ocean roughness (avoids harsh circular hotspot while keeping subtle sheen)
  rctx.fillStyle = '#9E9E9E';
  rctx.fillRect(0, 0, W, H);

  // Subtle aviation graticule lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1.1;
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * H;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.strokeStyle = lat === 0 ? 'rgba(212, 163, 89, 0.22)' : 'rgba(148, 163, 184, 0.08)';
    ctx.stroke();
  }
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * W;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.stroke();
  }

  const project2D = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

  // Render continents with satin-slate land + gold-tinted coastal rims
  WORLD_POLYGONS.forEach((poly, idx) => {
    const isAntarctica = idx === WORLD_POLYGONS.length - 1;

    ctx.beginPath();
    rctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const [x, y] = project2D(lon, lat);
      if (i === 0) {
        ctx.moveTo(x, y);
        rctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        rctx.lineTo(x, y);
      }
    });
    ctx.closePath();
    rctx.closePath();

    ctx.fillStyle = isAntarctica ? '#16243A' : '#1E314F';
    ctx.fill();

    ctx.strokeStyle = isAntarctica ? 'rgba(148, 163, 184, 0.25)' : 'rgba(212, 163, 89, 0.45)';
    ctx.lineWidth = isAntarctica ? 1.5 : 2.2;
    ctx.stroke();

    // Matte land on roughness map
    rctx.fillStyle = '#D4D4D4';
    rctx.fill();
  });

  // Subtle warm city-light halos around each airport hub
  AIRPORTS.forEach(ap => {
    const [x, y] = project2D(ap.lon, ap.lat);
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 22);
    glow.addColorStop(0, 'rgba(253, 230, 138, 0.52)');
    glow.addColorStop(0.45, 'rgba(212, 163, 89, 0.16)');
    glow.addColorStop(1, 'rgba(212, 163, 89, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  });

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.anisotropy = 4;

  return { colorTex, roughTex };
}

/**
 * Builds a sleek miniature 3D Private Jet mesh for flying along the globe arc.
 */
function createMiniJetMesh() {
  const jet = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.4,
    emissive: 0x3b2f1a,
    emissiveIntensity: 0.3
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    roughness: 0.2,
    metalness: 0.85,
    emissive: 0xd4a359,
    emissiveIntensity: 0.55
  });

  // Fuselage pointing along +Z
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.085, 12), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  jet.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.028, 12), goldMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.056;
  jet.add(nose);

  // Swept Wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.018);
  wingShape.lineTo(0.068, -0.022);
  wingShape.lineTo(0.064, -0.032);
  wingShape.lineTo(0, -0.014);
  wingShape.lineTo(-0.064, -0.032);
  wingShape.lineTo(-0.068, -0.022);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.003, bevelEnabled: false });
  const wings = new THREE.Mesh(wingGeo, bodyMat);
  wings.rotation.x = Math.PI / 2;
  wings.position.set(0, -0.002, 0.002);
  jet.add(wings);

  // Tail fin & T-stabilizer
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.024, 0.02), goldMat);
  vTail.position.set(0, 0.014, -0.036);
  vTail.rotation.x = -0.35;
  jet.add(vTail);

  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.0025, 0.011), bodyMat);
  hTail.position.set(0, 0.024, -0.042);
  jet.add(hTail);

  // Beacon glow under jet
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  beacon.position.set(0, -0.008, 0);
  jet.add(beacon);

  return jet;
}

export class Globe3DController {
  constructor() {
    this.container = null;
    this.onSelectAirport = null;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.className = 'webgl-canvas globe-canvas';

    // Orbit state (spherical around origin)
    this.yaw = -0.5;
    this.pitch = 0.45;
    this.targetYaw = -0.5;
    this.targetPitch = 0.45;
    this.distance = 2.85;
    this.targetDistance = 2.85;
    this.autoRotate = false;
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };

    // Route & state tracking
    this.routeKey = '';
    this.originCode = 'JFK';
    this.destinationCode = 'CDG';
    this.visitedAirports = [];
    this.isFlying = false;
    this.progress = 0;

    // 3D objects
    this.earthGroup = new THREE.Group();
    this.scene.add(this.earthGroup);
    this.markerMeshes = new Map();
    this.pulseRings = [];
    this.plannedArcMesh = null;
    this.activeTrailMesh = null;
    this.arcPoints = [];
    this.jetMesh = createMiniJetMesh();
    this.earthGroup.add(this.jetMesh);

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.labelsLayer = null;
    this.labelNodes = new Map();
    this.resizeObserver = null;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this._buildScene();
    this._bindEvents();
  }

  _buildScene() {
    // Lighting
    const ambient = new THREE.AmbientLight(0x94a3b8, 1.15);
    this.scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.15);
    sunLight.position.set(5, 3, 4);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-5, -2, -4);
    this.scene.add(rimLight);

    // Subtle deep-space starfield
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + Math.random() * 14;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2 * Math.PI;
      const phi = Math.acos(2 * v - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.08,
      transparent: true,
      opacity: 0.65
    });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Earth Sphere
    const { colorTex, roughTex } = createEarthTextures();
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 72, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: colorTex,
      roughnessMap: roughTex,
      roughness: 0.85,
      metalness: 0.14
    });
    this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthGroup.add(this.earthMesh);

    // Soft Feathering Atmospheric Glow Halo (fades smoothly to 0 at outer limb)
    const atmosGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.14, 56, 40);
    const atmosMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x38bdf8) }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          // On BackSide sphere, dot(-vNormal, vViewDir) is 0 at the outer silhouette edge
          // and increases smoothly inward toward Earth's limb.
          float limb = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
          float intensity = pow(limb, 3.6) * 0.78;
          gl_FragColor = vec4(glowColor, intensity);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
    this.earthGroup.add(atmosphere);

    // 3D Airport Markers
    const pinGeo = new THREE.SphereGeometry(0.017, 14, 14);
    const ringGeo = new THREE.RingGeometry(0.022, 0.032, 24);

    AIRPORTS.forEach(ap => {
      const pos = latLonToVec3(ap.lat, ap.lon, EARTH_RADIUS + 0.008);
      const mat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
      const pin = new THREE.Mesh(pinGeo, mat);
      pin.position.copy(pos);
      pin.userData = { airportCode: ap.code };
      this.earthGroup.add(pin);

      // Ring oriented tangent to sphere surface
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(latLonToVec3(ap.lat, ap.lon, EARTH_RADIUS + 0.011));
      ring.lookAt(pos.clone().multiplyScalar(2));
      this.earthGroup.add(ring);

      this.markerMeshes.set(ap.code, { pin, ring, airport: ap, pos });
    });
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this.activePointers = new Map();
    this.pinchStartDist = null;
    this.pinchStartZoom = this.targetDistance;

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
        this.dragMoved = false;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.dragMoved = true;
        this.pinchStartDist = getPinchDist();
        this.pinchStartZoom = this.targetDistance;
      }
    });

    dom.addEventListener('pointermove', e => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2 && this.pinchStartDist) {
        const curDist = getPinchDist();
        const delta = this.pinchStartDist - curDist;
        this.targetDistance = Math.max(1.85, Math.min(4.2, this.pinchStartZoom + delta * 0.0085));
        return;
      }

      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.targetYaw -= dx * 0.0068;
      this.targetPitch = Math.max(-1.25, Math.min(1.25, this.targetPitch + dy * 0.0068));
    });

    const endDrag = e => {
      const wasSingleTap = this.activePointers.size === 1 && this.isDragging && !this.dragMoved;
      this.activePointers.delete(e.pointerId);

      if (this.activePointers.size < 2) {
        this.pinchStartDist = null;
      }
      if (this.activePointers.size === 1) {
        const [rem] = this.activePointers.values();
        this.lastPointer = { x: rem.x, y: rem.y };
        this.isDragging = true;
      } else if (this.activePointers.size === 0) {
        this.isDragging = false;
        if (wasSingleTap) {
          this._handlePick(e);
        }
      }
    };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);

    dom.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        this.targetDistance = Math.max(1.85, Math.min(4.2, this.targetDistance + e.deltaY * 0.0016));
      },
      { passive: false }
    );
  }

  _handlePick(e) {
    if (this.isFlying || !this.onSelectAirport) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const pins = Array.from(this.markerMeshes.values()).map(m => m.pin);
    const hits = this.raycaster.intersectObjects(pins, false);
    if (hits.length > 0) {
      const code = hits[0].object.userData.airportCode;
      if (code) this.onSelectAirport(code);
    }
  }

  mount(hostEl, { onSelectAirport } = {}) {
    if (!hostEl) return;
    this.onSelectAirport = onSelectAirport || this.onSelectAirport;

    if (this.container !== hostEl) {
      this.container = hostEl;
      hostEl.innerHTML = '';
      hostEl.appendChild(this.renderer.domElement);

      // HTML floating airport labels layer
      this.labelsLayer = document.createElement('div');
      this.labelsLayer.className = 'globe-labels-layer';
      hostEl.appendChild(this.labelsLayer);

      // Controls overlay
      const hud = document.createElement('div');
      hud.className = 'globe-controls-hud';
      hud.innerHTML = `
        <span class="globe-hint">Drag to spin • Pinch/scroll to zoom</span>
        <button type="button" class="chip-btn globe-recenter-btn">⌖ Center</button>
      `;
      hud.querySelector('.globe-recenter-btn').addEventListener('click', () => this.focusCurrentRoute());
      hostEl.appendChild(hud);

      this.labelNodes.clear();
      AIRPORTS.forEach(ap => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'globe-pin-label';
        btn.dataset.code = ap.code;
        btn.innerHTML = `<span class="gp-code">${ap.code}</span><span class="gp-city">${ap.city}</span>`;
        btn.addEventListener('click', ev => {
          ev.stopPropagation();
          if (!this.isFlying && this.onSelectAirport) {
            this.onSelectAirport(ap.code);
          }
        });
        this.labelsLayer.appendChild(btn);
        this.labelNodes.set(ap.code, btn);
      });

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
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Slightly wider vertical FOV on narrow portrait phone screens so the globe stays generous
    this.camera.fov = aspect < 1.05 ? 49 : 42;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  syncState({ originCode, destinationCode, visitedAirports = [], progress = 0, isFlying = false }) {
    const newRouteKey = `${originCode}-${destinationCode}`;
    const routeChanged = newRouteKey !== this.routeKey;

    this.originCode = originCode;
    this.destinationCode = destinationCode;
    this.visitedAirports = visitedAirports;
    this.isFlying = isFlying;
    this.progress = Math.max(0, Math.min(1, progress));

    // Update marker colors & active roles
    this.markerMeshes.forEach(({ pin, ring }, code) => {
      const isOrigin = code === originCode;
      const isDest = code === destinationCode;
      const isVisited = visitedAirports.includes(code);
      const labelEl = this.labelNodes.get(code);

      if (isOrigin) {
        pin.material.color.setHex(0x38bdf8);
        pin.scale.setScalar(1.45);
        ring.material.color.setHex(0x38bdf8);
        ring.material.opacity = 0.85;
      } else if (isDest) {
        pin.material.color.setHex(0xfde68a);
        pin.scale.setScalar(1.55);
        ring.material.color.setHex(0xfde68a);
        ring.material.opacity = 0.9;
      } else if (isVisited) {
        pin.material.color.setHex(0x34d399);
        pin.scale.setScalar(1.0);
        ring.material.opacity = 0;
      } else {
        pin.material.color.setHex(0x64748b);
        pin.scale.setScalar(0.85);
        ring.material.opacity = 0;
      }

      if (labelEl) {
        labelEl.classList.toggle('is-origin', isOrigin);
        labelEl.classList.toggle('is-dest', isDest);
        labelEl.classList.toggle('is-visited', isVisited && !isOrigin && !isDest);
      }
    });

    if (routeChanged) {
      this.routeKey = newRouteKey;
      this._rebuildRouteArc();
      this.focusCurrentRoute();
    }

    this._updateActiveProgressVisual();
  }

  _rebuildRouteArc() {
    if (this.plannedArcMesh) {
      this.earthGroup.remove(this.plannedArcMesh);
      this.plannedArcMesh.geometry.dispose();
      this.plannedArcMesh.material.dispose();
      this.plannedArcMesh = null;
    }

    const orig = getAirportByCode(this.originCode);
    const dest = getAirportByCode(this.destinationCode);
    const v0 = latLonToVec3(orig.lat, orig.lon, EARTH_RADIUS).normalize();
    const v1 = latLonToVec3(dest.lat, dest.lon, EARTH_RADIUS).normalize();

    const angle = Math.acos(Math.max(-1, Math.min(1, v0.dot(v1))));
    const arcLift = Math.min(0.42, 0.08 + angle * 0.14);
    const segments = 72;

    this.arcPoints = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      // Spherical linear interpolation (slerp) for true great-circle arc
      let dir;
      if (angle < 0.001) {
        dir = v0.clone();
      } else {
        const sinA = Math.sin(angle);
        const w0 = Math.sin((1 - t) * angle) / sinA;
        const w1 = Math.sin(t * angle) / sinA;
        dir = v0.clone().multiplyScalar(w0).add(v1.clone().multiplyScalar(w1)).normalize();
      }
      const alt = EARTH_RADIUS + 0.012 + Math.sin(t * Math.PI) * arcLift;
      this.arcPoints.push(dir.multiplyScalar(alt));
    }

    const curve = new THREE.CatmullRomCurve3(this.arcPoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.005, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0xd4a359,
      transparent: true,
      opacity: 0.45
    });
    this.plannedArcMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.earthGroup.add(this.plannedArcMesh);
  }

  _updateActiveProgressVisual() {
    if (this.activeTrailMesh) {
      this.earthGroup.remove(this.activeTrailMesh);
      this.activeTrailMesh.geometry.dispose();
      this.activeTrailMesh.material.dispose();
      this.activeTrailMesh = null;
    }

    if (!this.arcPoints.length) return;

    const effectiveProgress = this.isFlying ? this.progress : 0.06;
    const totalIdx = this.arcPoints.length - 1;
    const exact = effectiveProgress * totalIdx;
    const idx = Math.min(totalIdx - 1, Math.floor(exact));
    const frac = exact - idx;

    const jetPos = this.arcPoints[idx].clone().lerp(this.arcPoints[idx + 1], frac);
    const aheadPos = this.arcPoints[Math.min(totalIdx, idx + 2)];

    this.jetMesh.position.copy(jetPos);
    const up = jetPos.clone().normalize();
    this.jetMesh.up.copy(up);
    this.jetMesh.lookAt(aheadPos);

    if (this.isFlying && this.progress > 0.015) {
      const trailPts = this.arcPoints.slice(0, Math.max(2, idx + 1));
      trailPts.push(jetPos.clone());
      const trailCurve = new THREE.CatmullRomCurve3(trailPts);
      const trailGeo = new THREE.TubeGeometry(trailCurve, Math.max(8, trailPts.length), 0.009, 8, false);
      const trailMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a
      });
      this.activeTrailMesh = new THREE.Mesh(trailGeo, trailMat);
      this.earthGroup.add(this.activeTrailMesh);
    }
  }

  focusCurrentRoute() {
    const orig = getAirportByCode(this.originCode);
    const dest = getAirportByCode(this.destinationCode);
    const v0 = latLonToVec3(orig.lat, orig.lon, 1).normalize();
    const v1 = latLonToVec3(dest.lat, dest.lon, 1).normalize();
    const mid = v0.clone().add(v1);
    if (mid.lengthSq() < 0.001) {
      // Nearly antipodal: focus origin
      mid.copy(v0);
    } else {
      mid.normalize();
    }

    // Compute camera yaw & pitch so camera sits directly above `mid`
    this.targetPitch = Math.max(-1.05, Math.min(1.05, Math.asin(mid.y)));
    const nextYaw = Math.atan2(mid.x, mid.z);

    // Shortest angular wrap from current yaw
    let delta = nextYaw - this.yaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.targetYaw = this.yaw + delta;

    // Auto-adjust zoom slightly based on route angular span
    const span = Math.acos(Math.max(-1, Math.min(1, v0.dot(v1))));
    this.targetDistance = Math.max(2.35, Math.min(3.35, 2.25 + span * 0.48));
  }

  _updateLabels() {
    if (!this.container || !this.labelsLayer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const camDir = this.camera.position.clone().normalize();
    const projVec = new THREE.Vector3();

    // Prioritize Origin & Destination > Visited > Unvisited to prevent 2D label collisions
    const candidates = [];
    this.markerMeshes.forEach(({ pos }, code) => {
      const el = this.labelNodes.get(code);
      if (!el) return;
      const dot = pos.clone().normalize().dot(camDir);
      const isOrigin = code === this.originCode;
      const isDest = code === this.destinationCode;
      const isKey = isOrigin || isDest;
      const priority = isOrigin ? 3 : isDest ? 3 : this.visitedAirports.includes(code) ? 2 : 1;
      candidates.push({ code, el, pos, dot, isKey, priority });
    });

    candidates.sort((a, b) => b.priority - a.priority || b.dot - a.dot);
    const placedBoxes = [];

    for (const c of candidates) {
      if (c.dot < 0.16) {
        c.el.style.opacity = '0';
        c.el.style.pointerEvents = 'none';
        continue;
      }

      projVec.copy(c.pos).project(this.camera);
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;

      const boxW = c.isKey ? 98 : 44;
      const boxH = 22;
      const collides = !c.isKey && placedBoxes.some(
        b => Math.abs(b.x - sx) < (b.w + boxW) * 0.52 && Math.abs(b.y - sy) < (b.h + boxH) * 0.55
      );

      if (collides) {
        c.el.style.opacity = '0';
        c.el.style.pointerEvents = 'none';
        continue;
      }

      placedBoxes.push({ x: sx, y: sy, w: boxW, h: boxH });
      c.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      c.el.style.opacity = c.isKey ? '1' : String(Math.min(0.92, (c.dot - 0.16) * 1.9));
      c.el.style.pointerEvents = 'auto';
      c.el.style.zIndex = c.isKey ? '8' : '2';
    }
  }

  _startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      const t = this.clock.getElapsedTime();

      // Smooth damped camera orbit
      this.yaw += (this.targetYaw - this.yaw) * 0.085;
      this.pitch += (this.targetPitch - this.pitch) * 0.085;
      this.distance += (this.targetDistance - this.distance) * 0.085;

      const cosP = Math.cos(this.pitch);
      this.camera.position.set(
        this.distance * cosP * Math.sin(this.yaw),
        this.distance * Math.sin(this.pitch),
        this.distance * cosP * Math.cos(this.yaw)
      );
      this.camera.lookAt(0, 0, 0);

      // Animate pulse rings on active origin/destination
      const pulse = 1 + Math.sin(t * 3.4) * 0.35;
      [this.originCode, this.destinationCode].forEach(code => {
        const entry = this.markerMeshes.get(code);
        if (entry) {
          entry.ring.scale.setScalar(pulse);
        }
      });

      this._updateLabels();
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }
}

export const globe3D = new Globe3DController();
