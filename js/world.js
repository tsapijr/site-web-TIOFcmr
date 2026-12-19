import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const R = 1;
const H = 1;
const CORE_IN = 0.34;
const CORE_OUT = 0.38;
const RADII = [0.385, 0.51, 0.635, 0.76, 0.88, 1.0];
const LMAX = 6.4;
const SHEET = 1.6;
const SEG = 200;

const ss = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const range = (t, a, b) => ss((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;

function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, ss((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

// Keyframes along the track, in viewport-heights. Waypoints:
// 0 roll, 1 opening, 2.2 layers (peak), 4.8 factory, 6.2 story,
// 7.5 range, 9.5 commitments, 10.8 trust, 11.9 contact.
const DESK = {
  rollX: [[0, 1.55], [1, 1.55], [2.2, 1.15], [2.9, 0.35], [4.6, 0.35], [5.1, 1.7], [6.2, 1.7], [6.65, -1.85], [7.4, -1.85], [7.95, 1.95], [9.3, 1.95], [9.8, 1.9], [10.85, 1.9], [11.25, -1.9], [11.85, -1.9], [12.45, 1.55]],
  rollY: [[0, 0], [2.4, 0], [3, -0.12], [4.6, -0.12], [5.1, 0.05], [12.9, 0]],
  camZ: [[0, 7.6], [2.3, 7.6], [3.0, 6.9], [4.6, 6.9], [5.2, 9.6], [6.1, 9.6], [6.6, 7.5], [7.4, 7.5], [7.9, 8.8], [9.3, 8.8], [9.8, 7.6]],
  camY: [[0, 0.25], [2.4, 0.25], [3, 0.55], [4.6, 0.55], [5.2, 1.6], [6.1, 1.6], [6.6, 0.3], [7.4, 0.3], [7.9, 0.9], [9.3, 0.9], [9.8, 0.25]],
};
const MOB = {
  rollX: [[0, 0], [12.9, 0]],
  rollY: [[0, 1.05], [2.2, 1.05], [2.9, 0.85], [4.6, 0.85], [5.1, 1.2], [7.4, 1.2], [7.9, 1.0], [9.3, 1.0], [9.8, 1.25]],
  camZ: [[0, 10.2], [2.3, 10.2], [3, 9.6], [4.6, 9.6], [5.2, 12], [6.1, 12], [6.6, 10.2], [7.4, 10.2], [7.9, 11.4], [9.3, 11.4], [9.8, 10.2]],
  camY: [[0, 0.1], [2.4, 0.1], [3, 0.3], [4.6, 0.3], [5.2, 1.4], [6.1, 1.4], [6.6, 0.1], [7.4, 0.1], [7.9, 0.6], [9.3, 0.6], [9.8, 0.1]],
};
const K = {
  yaw: [[0, 0.32], [1, 0.32], [2.2, 0.05], [2.9, -0.55], [4.6, 0.55], [5.2, 0.25], [6.2, 0.25], [7, -0.25], [7.5, -0.25], [7.9, 0], [9.5, 0], [10.2, 0.45], [10.8, 0.45], [11.4, -0.3], [11.9, -0.3], [12.6, 0.32]],
  tilt: [[0, 0.06], [2.4, 0.06], [3.1, 0.4], [4.6, 0.4], [5.2, 0.14], [6.2, 0.14], [6.6, 0.04], [12.9, 0.06]],
  present: [[0, 0], [4.75, 0], [5.3, 1]],
  wrap: [[0, 1], [11.95, 1], [12.6, 0]],
  unroll: [[0, 0], [6.2, 0], [6.9, 0.35], [7.4, 0.35], [7.85, 0]],
  explode: [[0, 0]],
  plies: [[0, 0]],
  fibers: [[0, 0]],
  factory: [[0, 0], [4.95, 0], [5.6, 1], [6.05, 1], [6.55, 0]],
  ring: [[0, 0], [7.45, 0], [7.95, 1], [9.2, 1], [9.7, 0]],
  warm: [[0, 0.35], [4.8, 0.1], [6.0, 0.1], [6.6, 1], [7.5, 1], [7.9, 0.75], [9.5, 0.6], [12.9, 0.7]],
  logo: [[0, 0], [11.9, 0], [12.6, 1]],
  shadow: [[0, 0], [5.3, 0], [6, 1], [7.5, 1], [7.9, 0], [9.6, 0], [10, 1]],
};
export const RING_FROM = 8.0;
export const RING_TO = 9.25;

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function loadTex(loader, url, srgb = true) {
  return new Promise((res) => {
    loader.load(url, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null));
  });
}

function loadImg(url) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = url;
  });
}

export async function createWorld({ canvas, products, mobile, reduced, onLabels }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  scene.fog = new THREE.Fog(0x050a1c, 11, 26);

  const camera = new THREE.PerspectiveCamera(mobile ? 38 : 32, 1, 0.1, 80);

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight(0x00b0ba, 3.2);
  rim.position.set(5, 2, -4);
  const fill = new THREE.DirectionalLight(0xe83d7a, 0.9);
  fill.position.set(-5, -3, 2);
  const top = new THREE.DirectionalLight(0xbfd2ff, 0.5);
  top.position.set(0, 8, 0);
  scene.add(key, rim, fill, top, new THREE.AmbientLight(0x1a2a55, 0.5));

  const loader = new THREE.TextureLoader();
  const [labelTex, tissueImg, bumpTex, logoTex] = await Promise.all([
    loadTex(loader, 'textures/label.webp'),
    loadImg('textures/tissue.webp'),
    loadTex(loader, 'textures/tissue-bump.webp', false),
    loadTex(loader, 'images/logo-tiof.png'),
  ]);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // Paper surface: the generated embossed tissue, with a perforation line baked
  // onto the right edge so a repeat equals one sheet.
  const sheetTex = canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = '#f5f3ef'; g.fillRect(0, 0, w, h);
    if (tissueImg) {
      g.globalAlpha = 1;
      g.drawImage(tissueImg, 0, 0, w, w);
    }
    g.globalAlpha = 0.5; g.fillStyle = '#b9bcc4';
    for (let y = 6; y < h; y += 14) g.fillRect(w - 5, y, 3, 7);
  });
  sheetTex.wrapS = sheetTex.wrapT = THREE.RepeatWrapping;
  sheetTex.anisotropy = aniso;
  const wallTex = sheetTex.clone(); wallTex.needsUpdate = true;
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(4, 1);
  if (bumpTex) { bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping; bumpTex.repeat.set(4, 0.65); bumpTex.anisotropy = aniso; }

  const paperMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map: wallTex, roughness: 0.92, metalness: 0,
    sheen: 1, sheenRoughness: 0.65, sheenColor: new THREE.Color(0xffffff),
    bumpMap: bumpTex || null, bumpScale: 1.4,
  });

  const ringTex = canvasTex(1024, 1024, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#f2efe9'; g.fillRect(0, 0, w, w);
    for (let r = 0; r < c; r += 2.2) {
      g.strokeStyle = `rgba(150,140,128,${0.10 + Math.random() * 0.16})`;
      g.lineWidth = 0.8;
      g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke();
    }
  });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: ringTex, roughness: 0.95 });

  const coreTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#b07c4c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,40,15' : '230,190,140'},${Math.random() * 0.12})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 1);
    }
    g.strokeStyle = 'rgba(80,45,18,.55)'; g.lineWidth = 3;
    for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(k * 200, h); g.lineTo(k * 200 + 300, 0); g.stroke(); }
  });
  coreTex.wrapS = coreTex.wrapT = THREE.RepeatWrapping;
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: coreTex, roughness: 0.85, side: THREE.DoubleSide });

  // ── The roll
  const world = new THREE.Group();
  scene.add(world);
  const roll = new THREE.Group();
  world.add(roll);

  const shells = RADII.slice(0, -1).map((a, i) => {
    const b = RADII[i + 1];
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(b, b, H, 96, 1, true), paperMat);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(a, a, H, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0xe9e5de, roughness: 1, side: THREE.BackSide }));
    const capT = new THREE.Mesh(new THREE.RingGeometry(a, b, 96, 1), capMat);
    capT.rotation.x = -Math.PI / 2; capT.position.y = H / 2;
    const capB = capT.clone(); capB.rotation.x = Math.PI / 2; capB.position.y = -H / 2;
    g.add(outer, inner, capT, capB);
    roll.add(g);
    return g;
  });

  const core = new THREE.Group();
  core.add(
    new THREE.Mesh(new THREE.CylinderGeometry(CORE_OUT, CORE_OUT, H * 1.0, 64, 1, true), coreMat),
    new THREE.Mesh(new THREE.CylinderGeometry(CORE_IN, CORE_IN, H * 1.0, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x7a5430, roughness: 0.9, side: THREE.BackSide })),
  );
  const coreCap = new THREE.Mesh(new THREE.RingGeometry(CORE_IN, CORE_OUT, 64), new THREE.MeshStandardMaterial({ color: 0x9a6a3e, roughness: 0.9, side: THREE.DoubleSide }));
  coreCap.rotation.x = -Math.PI / 2; coreCap.position.y = H / 2;
  const coreCapB = coreCap.clone(); coreCapB.position.y = -H / 2;
  core.add(coreCap, coreCapB);
  roll.add(core);

  // Wrapper: two halves of the printed film, logo facing the camera.
  const halves = [0, 1].map((k) => {
    const tex = labelTex ? labelTex.clone() : null;
    if (tex) {
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping;
      tex.repeat.set(0.5, 1); tex.offset.set(k ? 0.75 : 0.25, 0); tex.anisotropy = aniso;
    }
    const m = new THREE.MeshPhysicalMaterial({
      map: tex, color: tex ? 0xffffff : 0xf29ac0, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.25,
      transparent: true, side: THREE.DoubleSide,
    });
    const geo = new THREE.CylinderGeometry(R + 0.018, R + 0.018, H + 0.05, 64, 1, true, k ? Math.PI / 2 : -Math.PI / 2, Math.PI);
    const mesh = new THREE.Mesh(geo, m);
    const film = new THREE.Mesh(
      new THREE.RingGeometry(CORE_OUT + 0.06, R + 0.018, 64, 1, k ? Math.PI / 2 : -Math.PI / 2, Math.PI),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.18, side: THREE.DoubleSide, clearcoat: 1 }),
    );
    film.rotation.x = -Math.PI / 2; film.position.y = H / 2 + 0.025;
    const filmB = film.clone(); filmB.material = film.material; filmB.position.y = -H / 2 - 0.025;
    const g = new THREE.Group();
    g.add(mesh, film, filmB);
    roll.add(g);
    return { g, mats: [m, film.material] };
  });

  // ── The sheet: two plies following one path, wound part hugging the roll.
  const plyGeo = () => new THREE.PlaneGeometry(1, H * 0.985, SEG, 6);
  const plyTexA = sheetTex.clone(); plyTexA.needsUpdate = true; plyTexA.wrapS = plyTexA.wrapT = THREE.RepeatWrapping; plyTexA.repeat.set(LMAX / SHEET, 1);
  const plyA = new THREE.Mesh(plyGeo(), new THREE.MeshPhysicalMaterial({ map: plyTexA, roughness: 0.9, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide, bumpMap: bumpTex, bumpScale: 1.6 }));
  const plyB = new THREE.Mesh(plyGeo(), new THREE.MeshPhysicalMaterial({ map: plyTexA, color: 0xf3f1ee, roughness: 0.95, sheen: 0.8, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide }));
  const sheet = new THREE.Group();
  sheet.add(plyA, plyB);
  roll.add(sheet);
  const basePos = plyA.geometry.attributes.position.array.slice();

  const tmp = new THREE.Vector3();
  function pathAt(s, time, out) {
    if (s < 0) {
      const rw = R + 0.008 + (-s / (2 * Math.PI * R)) * 0.004;
      const phi = -s / rw;
      return out.set(rw * Math.sin(phi), 0, rw * Math.cos(phi));
    }
    const amp = 0.3 * range(s, 0, 2.6);
    const z = R + 0.008 + amp * Math.sin(1.05 * s - time) + s * 0.12;
    return out.set(-s, -0.05 * s, z);
  }

  const pA = new THREE.Vector3(), pB = new THREE.Vector3();
  function updateSheet(L, plies, time, yOff) {
    const pa = plyA.geometry.attributes.position;
    const pb = plyB.geometry.attributes.position;
    const cols = SEG + 1;
    for (let i = 0; i < pa.count; i++) {
      const col = i % cols;
      const u = col / SEG;
      const y = basePos[i * 3 + 1];
      const s = L - u * LMAX;
      pathAt(s, time, pA);
      pathAt(s + 0.01, time, pB);
      const dx = pB.x - pA.x, dz = pB.z - pA.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      const sep = plies * range(s, 0.25, 2.0);
      const off = 0.006 + sep * 0.28;
      const lift = sep * 0.16;
      pa.setXYZ(i, pA.x + nx * off, y + pA.y + lift + yOff, pA.z + nz * off);
      pb.setXYZ(i, pA.x - nx * off, y + pA.y - lift + yOff, pA.z - nz * off);
    }
    pa.needsUpdate = true; pb.needsUpdate = true;
    plyA.geometry.computeVertexNormals();
    plyB.geometry.computeVertexNormals();
  }

  // ── Cellulose fibers, released from between the plies.
  const NF = mobile ? 700 : 1600;
  const fiberMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 1, 4, 1),
    new THREE.MeshStandardMaterial({ color: 0xfdfcf8, roughness: 0.6, emissive: 0x2a3550, emissiveIntensity: 0.25 }),
    NF,
  );
  fiberMesh.frustumCulled = false;
  roll.add(fiberMesh);
  const fiberData = Array.from({ length: NF }, () => ({
    s: 0.9 + Math.random() * 4.6,
    y: (Math.random() - 0.5) * H,
    d: (Math.random() - 0.5) * 2,
    lift: Math.random(),
    len: 0.05 + Math.random() * 0.12,
    rx: Math.random() * Math.PI, ry: Math.random() * Math.PI, rz: Math.random() * Math.PI,
    w: 0.5 + Math.random(),
  }));
  const fM = new THREE.Matrix4(), fQ = new THREE.Quaternion(), fE = new THREE.Euler(), fS = new THREE.Vector3(), fP = new THREE.Vector3();
  function updateFibers(f, L, time, yOff) {
    fiberMesh.visible = f > 0.001;
    if (!fiberMesh.visible) return;
    for (let i = 0; i < NF; i++) {
      const d = fiberData[i];
      const s = Math.min(d.s, L - 0.2);
      pathAt(s, time, fP);
      const spread = f * (0.25 + d.lift * 0.9);
      fP.x += Math.sin(time * 0.6 * d.w + i) * 0.06 * f;
      fP.y += d.y + yOff + spread * d.d * 0.35 + Math.sin(time * 0.5 * d.w + i * 0.3) * 0.05 * f;
      fP.z += spread * (0.3 + d.d * 0.9);
      fE.set(d.rx + time * 0.1 * d.w, d.ry, d.rz);
      fQ.setFromEuler(fE);
      const sc = ss(f * 1.4 - d.lift * 0.4);
      fS.set(sc, d.len * sc, sc);
      fM.compose(fP, fQ, fS);
      fiberMesh.setMatrixAt(i, fM);
    }
    fiberMesh.instanceMatrix.needsUpdate = true;
  }

  // ── Factory: rows of finished, wrapped rolls on a moving line.
  const COLS = mobile ? 9 : 14, ROWS = 5;
  const rollGeo = new THREE.CylinderGeometry(R, R, H, 40, 1, false);
  const sideTex = labelTex ? labelTex.clone() : null;
  if (sideTex) { sideTex.needsUpdate = true; sideTex.wrapS = THREE.RepeatWrapping; sideTex.offset.set(0.25, 0); }
  const fab = new THREE.InstancedMesh(rollGeo, [
    new THREE.MeshPhysicalMaterial({ map: sideTex, roughness: 0.4, clearcoat: 0.8 }),
    capMat, capMat,
  ], COLS * ROWS);
  fab.frustumCulled = false;
  world.add(fab);
  const fM2 = new THREE.Matrix4(), fQ2 = new THREE.Quaternion(), fS2 = new THREE.Vector3(), fP2 = new THREE.Vector3();
  function updateFactory(f, time, cx) {
    fab.visible = f > 0.001;
    if (!fab.visible) return;
    const span = COLS * 2.6;
    let n = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let x = c * 2.6 + (time * 0.45 * (r % 2 ? -1 : 1)) % 2.6 + (r % 2) * 1.3;
        x = ((x % span) + span) % span - span / 2 + cx * 0.4;
        const z = -2.6 - r * 2.7;
        const stagger = ss(f * 1.6 - (c / COLS) * 0.3 - r * 0.08);
        fP2.set(x, -1.05 + (1 - stagger) * -5, z);
        fQ2.setFromAxisAngle(tmp.set(0, 1, 0), c * 0.7 + r);
        fS2.setScalar(0.62 * Math.max(0.001, stagger));
        fM2.compose(fP2, fQ2, fS2);
        fab.setMatrixAt(n++, fM2);
      }
    }
    fab.instanceMatrix.needsUpdate = true;
  }

  // ── Product ring for the range waypoint.
  const ring = new THREE.Group();
  world.add(ring);
  const roundAlpha = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    const r = 26;
    g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
  }, false);
  const cards = await Promise.all(products.map(async (p) => {
    const tex = await loadTex(loader, p.img);
    if (tex) tex.anisotropy = aniso;
    const m = new THREE.MeshBasicMaterial({ map: tex, alphaMap: roundAlpha, transparent: true, toneMapped: false, side: THREE.DoubleSide });
    const aspect = tex && tex.image ? tex.image.width / tex.image.height : 1;
    const h = 1.0, w = Math.min(1.4, h * aspect);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    ring.add(mesh);
    return mesh;
  }));

  // ── Atmosphere: far brand plate, contact shadow, near motes.
  const logoPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9 * 297 / 557),
    new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false }),
  );
  logoPlate.position.set(0, 0.6, -6);
  scene.add(logoPlate);

  const shadowTex = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,8,.75)'); gr.addColorStop(1, 'rgba(0,0,8,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }, false);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  world.add(shadow);

  const NM = mobile ? 110 : 260;
  const moteGeo = new THREE.BufferGeometry();
  const mp = new Float32Array(NM * 3);
  for (let i = 0; i < NM; i++) {
    mp[i * 3] = (Math.random() - 0.5) * 16;
    mp[i * 3 + 1] = (Math.random() - 0.5) * 9;
    mp[i * 3 + 2] = -4 + Math.random() * 10;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const moteTex = canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ size: 0.06, map: moteTex, transparent: true, opacity: 0.55, depthWrite: false, color: 0xcfe6ff }));
  scene.add(motes);

  // ── State
  const P = mobile ? MOB : DESK;
  let target = 0, cur = 0, lastCur = 0, kick = 0;
  let userYaw = 0, userYawV = 0, dragging = false, lastX = 0;
  let time = 0, running = true, last = performance.now();
  const labelPts = { enroulement: new THREE.Vector3(), mandrin: new THREE.Vector3(), pli1: new THREE.Vector3(), pli2: new THREE.Vector3(), fibres: new THREE.Vector3() };
  const vis = { enroulement: 0, mandrin: 0, pli1: 0, pli2: 0, fibres: 0 };

  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    userYawV = dx * 0.006;
    userYaw += userYawV;
  });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointercancel', () => { dragging = false; });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const warmKey = new THREE.Color(0xffd7b0), coolKey = new THREE.Color(0xdde7ff);

  function update(dt) {
    const k = reduced ? 1 : 1 - Math.pow(1 - 0.085, dt * 60);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    const vel = (cur - lastCur) / Math.max(dt, 0.001);
    lastCur = cur;
    if (!reduced) {
      time += dt;
      kick += (vel * 0.25 - kick) * 0.08;
    }
    const t = cur;
    const wobble = reduced ? 0 : Math.sin(time * 0.45) * 0.04;

    world.position.set(kf(t, P.rollX), kf(t, P.rollY) + (reduced ? 0 : Math.sin(time * 0.7) * 0.035), 0);
    if (!dragging && !reduced) { userYawV *= 0.94; userYaw += userYawV; userYaw *= 0.985; }
    roll.rotation.set(kf(t, K.tilt), kf(t, K.yaw) + wobble + kick + userYaw, 0);
    const pres = kf(t, K.present);
    roll.visible = pres > 0.002;
    roll.scale.setScalar(Math.max(0.002, pres));
    roll.position.y = (1 - pres) * -1.2;

    camera.position.set(world.position.x * 0.12, kf(t, P.camY), kf(t, P.camZ));
    camera.lookAt(world.position.x * 0.12, 0, 0);

    const L = kf(t, K.unroll) * LMAX;
    const spin = -L / R;
    const ex = kf(t, K.explode);
    const offs = shells.map((g, i) => ex * ((4 - i) * 0.36 - 0.55));
    shells.forEach((g, i) => { g.position.y = offs[i]; g.rotation.y = spin * (i === 4 ? 1 : 0.35 + i * 0.12); });
    core.position.y = -ex * 1.45;
    core.rotation.y = spin * 0.2 + ex * 0.6;

    const w = kf(t, K.wrap);
    halves.forEach((hh, i) => {
      const dir = i ? 1 : -1;
      hh.g.position.set(0, w * 0.4, 0);
      hh.g.position.z = dir * w * 2.2;
      hh.g.position.x = dir * w * 0.6;
      hh.g.rotation.set(dir * w * 0.5, dir * w * 1.1, dir * w * 0.25);
      const o = 1 - range(w, 0.35, 1);
      hh.mats[0].opacity = o; hh.mats[1].opacity = 0.18 * o;
      hh.g.visible = o > 0.01;
    });

    const plies = kf(t, K.plies);
    sheet.visible = L > 0.01;
    if (sheet.visible) updateSheet(L, plies, reduced ? 0 : time * 0.6, offs[4]);
    updateFibers(kf(t, K.fibers), L, time, offs[4]);
    updateFactory(kf(t, K.factory), time, world.position.x);

    // Range ring: product index follows the scroll, one product per stop.
    const rg = kf(t, K.ring);
    ring.visible = rg > 0.001;
    if (ring.visible) {
      const n = cards.length;
      const raw = Math.min(n - 1, Math.max(0, ((t - RING_FROM) / (RING_TO - RING_FROM)) * (n - 1)));
      const idx = Math.floor(raw) + ss((raw % 1) * 1.6 - 0.3);
      const rad = mobile ? 1.7 : 1.95;
      cards.forEach((m, i) => {
        const th = ((i - idx) / n) * Math.PI * 2;
        const front = Math.max(0, Math.cos(th));
        m.position.set(Math.sin(th) * rad * rg, (1 - rg) * -3 + Math.sin(time * 0.6 + i) * 0.03, Math.cos(th) * rad * rg);
        m.rotation.set(0, th, 0);
        const s = (0.62 + front * front * 0.5) * rg;
        m.scale.setScalar(Math.max(0.001, s));
        m.material.color.setScalar(0.28 + front * front * 0.72);
        m.material.opacity = rg;
        m.renderOrder = Math.round(front * 10);
      });
      ring.rotation.x = 0.06;
    }

    const warm = kf(t, K.warm);
    key.color.copy(coolKey).lerp(warmKey, warm);
    key.intensity = 1.8 + warm * 0.7;
    rim.intensity = 3.2 - warm * 1.1;
    fill.intensity = 0.7 + warm * 0.5;

    logoPlate.material.opacity = 0.075 * kf(t, K.logo);
    logoPlate.position.x = world.position.x + 0.9;
    const sh = kf(t, K.shadow);
    shadow.visible = sh > 0.01;
    shadow.material.opacity = sh * 0.8 * kf(t, K.present);
    shadow.position.set(0, -H / 2 - 0.62, 0);

    if (!reduced) {
      const a = moteGeo.attributes.position;
      for (let i = 0; i < NM; i++) {
        let y = a.getY(i) + dt * 0.08 * (1 + (i % 5) * 0.2);
        if (y > 4.5) y = -4.5;
        a.setY(i, y);
      }
      a.needsUpdate = true;
    }
    motes.position.y = -t * 0.35;

    // Label anchors for the layered view (local roll space → screen).
    if (onLabels) {
      roll.updateMatrixWorld(true);
      labelPts.enroulement.set(-R * 0.92, offs[4] + H * 0.5, R * 0.3);
      labelPts.mandrin.set(0, core.position.y - H * 0.5, CORE_OUT);
      const sMid = Math.max(0.6, L * 0.42);
      pathAt(sMid, time * 0.6, labelPts.pli1);
      labelPts.pli2.copy(labelPts.pli1);
      const sep = plies * range(sMid, 0.25, 2.0);
      labelPts.pli1.y += offs[4] + H * 0.45 + sep * 0.16; labelPts.pli1.z += sep * 0.28;
      labelPts.pli2.y += offs[4] - H * 0.45 - sep * 0.16; labelPts.pli2.z -= sep * 0.28;
      pathAt(Math.max(0.8, L * 0.72), time * 0.6, labelPts.fibres);
      labelPts.fibres.y += offs[4] + 0.55; labelPts.fibres.z += 0.4;
      vis.enroulement = range(ex, 0.55, 0.95) * (1 - range(t, 4.55, 4.8));
      vis.mandrin = vis.enroulement;
      vis.pli1 = range(plies, 0.5, 0.95) * (1 - range(t, 4.55, 4.8));
      vis.pli2 = vis.pli1;
      vis.fibres = range(kf(t, K.fibers), 0.6, 0.95) * (1 - range(t, 4.6, 4.85));
      const out = [];
      const W = innerWidth, Hh = innerHeight;
      for (const id in labelPts) {
        tmp.copy(labelPts[id]).applyMatrix4(roll.matrixWorld).project(camera);
        out.push({ id, x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * Hh, o: vis[id] });
      }
      onLabels(out);
    }
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });

  // First frame synchronously so the caller can reveal the canvas.
  update(0.016);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);

  return {
    setTarget(t) { target = t; },
    jump(t) { target = t; cur = t; lastCur = t; },
    resize,
  };
}
