import * as T from "./assets/three.js?v=2";
const el = (s) => document.querySelector(s);
const renderer = new T.WebGLRenderer({
  canvas: el("canvas"),
  antialias: true,
  alpha: true,
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 110);
scene.fog = new T.Fog(0xffd599, 5, 59);
scene.add(new T.HemisphereLight(0xfff5ee, 0xefaf9d, 1.57));
const sun = new T.DirectionalLight(0xffe3a5, 3.44);
sun.position.set(10, 14, -13);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -16,
  right: 16,
  top: 16,
  bottom: -16,
  near: 0.1,
  far: 58,
});
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00032;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
scene.add(sun);
const fill = new T.DirectionalLight(0xcadfff, 0.72);
fill.position.set(-4, 6, 5);
scene.add(fill);
const ball = new T.SphereGeometry(1, 12, 9),
  rock = new T.DodecahedronGeometry(1),
  box = new T.BoxGeometry(),
  cone = new T.ConeGeometry(1, 1, 8),
  tube = new T.CylinderGeometry(1, 1, 1, 12);
const materials = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function part(parent, geo, color, x, y, z, w, h, d) {
  if (!materials.has(color))
    materials.set(color, new T.MeshLambertMaterial({ color }));
  const m = new T.Mesh(geo, materials.get(color));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
// Bake rigid pieces into a single vertex-colored mesh per animated joint.
const paint = new T.MeshLambertMaterial({ vertexColors: true });
function bake(g) {
  const shapes = [];
  for (const child of [...g.children]) {
    if (!child.isMesh) continue;
    child.updateMatrix();
    const geo = child.geometry.index
      ? child.geometry.toNonIndexed()
      : child.geometry.clone();
    geo.applyMatrix4(child.matrix);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      child.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    shapes.push(geo);
    g.remove(child);
  }
  const mesh = new T.Mesh(T.mergeGeometries(shapes), paint);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return g;
}
const cream = 0xfff8e8,
  ink = 0x24171b,
  red = 0xe72f1f,
  amber = 0xef701c;
const tau = Math.PI * 2;
const random = (a, b) => a + Math.random() * (b - a);
const mix = (a, b, t) => a + (b - a) * t;
const disk = new T.CircleGeometry(1, 24);
function shadow(g, w, d) {
  const m = new T.Mesh(
    disk,
    new T.MeshBasicMaterial({
      color: 0x301f22,
      opacity: 0.26,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  m.position.y = 0.012;
  g.add(m);
  return m;
}
function rabbit() {
  const root = group(scene),
    back = group(root),
    head = group(back, 0, 0.235, 0.485);
  const ears = [],
    limbs = [],
    ribbon = [];
  const contact = shadow(root, 0.345, 0.64);
  part(back, ball, cream, 0, 0, 0, 0.285, 0.275, 0.575);
  part(back, ball, 0xfff5db, 0, 0.048, -0.29, 0.325, 0.345, 0.39);
  part(back, ball, 0xffffff, 0, 0.15, -0.667, 0.156, 0.157, 0.165);
  part(head, ball, cream, 0, 0, 0, 0.355, 0.346, 0.355);
  part(head, ball, 0xffffff, 0, -0.085, 0.212, 0.252, 0.205, 0.205);
  part(head, ball, 0xc65455, 0, -0.054, 0.414, 0.047, 0.032, 0.026);
  part(back, tube, red, 0, 0.137, 0.327, 0.314, 0.155, 0.288).rotation.x = 0.84;
  part(back, ball, red, 0.27, 0.215, 0.27, 0.107, 0.105, 0.12);
  let knot = group(back, 0.28, 0.22, 0.27);
  for (let i = 0; i < 6; i++) {
    const link = group(knot, 0, 0, i ? -0.19 : 0);
    part(
      link,
      box,
      i === 4 ? 0xffb130 : red,
      0,
      0,
      -0.096,
      0.112 + i * 0.009,
      0.032,
      0.213,
    );
    ribbon.push(bake(link));
    knot = link;
  }
  for (const side of [-1, 1]) {
    part(head, ball, 0xffffff, side * 0.084, -0.115, 0.35, 0.098, 0.081, 0.062);
    part(head, ball, ink, side * 0.207, 0.007, 0.278, 0.05, 0.069, 0.045);
    part(head, ball, 0xffffff, side * 0.215, 0.032, 0.314, 0.017, 0.017, 0.011);
    const base = group(head, side * 0.128, 0.217, -0.068);
    part(base, ball, cream, 0, 0.227, 0, 0.105, 0.337, 0.067);
    part(base, ball, 0xf59382, 0, 0.25, 0.033, 0.07, 0.257, 0.042);
    ears.push(bake(base));
    for (const rear of [false, true]) {
      const upper = group(root),
        shin = group(root),
        foot = group(root);
      const radius = rear ? 0.158 : 0.089;
      part(upper, ball, cream, 0, 0.5, 0, radius, 0.751, radius * 1.12);
      part(shin, ball, 0xfff2dc, 0, 0.5, 0, radius * 0.64, 0.68, radius * 0.67);
      part(
        foot,
        ball,
        cream,
        0,
        0,
        rear ? 0.103 : 0.052,
        rear ? 0.092 : 0.072,
        0.072,
        rear ? 0.196 : 0.126,
      );
      part(
        foot,
        ball,
        0xe7a097,
        0,
        -0.055,
        rear ? 0.133 : 0.078,
        0.052,
        0.022,
        rear ? 0.103 : 0.055,
      );
      limbs.push({
        side,
        rear,
        upper: bake(upper),
        shin: bake(shin),
        foot: bake(foot),
      });
    }
  }
  bake(head);
  bake(back);
  return { root, back, head, ears, ribbon, limbs, contact };
}
// A bound starts with hind-foot push-off. Positions are in the rabbit's
// sagittal plane, with +Z toward the nose. The forefeet land first.
const poses = [
  // time, hip lift, pitch, front paw Z/Y, rear ankle Z/Y, paw pitch
  [0, 0.45, -0.21, 0.46, 0.26, -0.28, 0.075, 0],
  [0.16, 0.655, -0.19, 0.72, 0.31, -0.79, 0.117, 0.34],
  [0.33, 0.788, -0.035, 0.94, 0.37, -0.975, 0.46, 1.09],
  [0.48, 0.722, 0.155, 0.86, 0.171, -0.71, 0.44, 0.79],
  [0.57, 0.598, 0.27, 0.642, 0.075, -0.505, 0.307, 0.34],
  [0.71, 0.443, 0.148, 0.154, 0.075, -0.212, 0.153, 0.08],
  [0.824, 0.362, -0.035, 0.067, 0.146, -0.037, 0.075, 0],
  [0.94, 0.383, -0.137, 0.321, 0.246, -0.162, 0.075, 0],
  [1, 0.45, -0.21, 0.46, 0.26, -0.28, 0.075, 0],
];
function pose(phase) {
  const i = poses.findIndex((row) => row[0] > phase);
  const prev = poses[i - 1],
    next = poses[i];
  const fraction = (phase - prev[0]) / (next[0] - prev[0]);
  return prev.map((v, j) => mix(v, next[j], fraction));
}
function bone(mesh, x, y, z, endY, endZ) {
  mesh.position.set(x, y, z);
  mesh.rotation.x = Math.atan2(endZ - z, endY - y);
  mesh.scale.y = Math.hypot(endY - y, endZ - z);
}
function bound(b, phase, turn) {
  const angle = phase * tau;
  const [, lift, pitch] = pose(phase);
  b.back.position.y = lift;
  b.back.rotation.set(pitch, 0, turn * 0.16);
  b.back.scale.z = 1 - 0.1 * Math.cos(angle + 1.06);
  b.head.rotation.x = -pitch * 0.68 + 0.07 * Math.sin(angle - 0.4);
  b.head.rotation.y = -turn * 0.27;
  b.contact.material.opacity = 0.37 - 0.33 * lift;
  for (const limb of b.limbs) {
    const { side, rear, upper, shin, foot } = limb;
    const step = pose((phase + 1 + side * (rear ? 0.012 : 0.031)) % 1);
    const x = side * (rear ? 0.237 : 0.17);
    const z = rear ? -0.312 : 0.282;
    const y = lift - z * Math.sin(pitch) + turn * x * 0.12;
    const toeZ = step[rear ? 5 : 3],
      toeY = step[rear ? 6 : 4];
    // Solve the two equal leg segments, folding elbows back and knees forward.
    const dy = toeY - y,
      dz = toeZ - z;
    const reach = Math.hypot(dy, dz);
    const length = rear ? 0.442 : 0.358;
    const bend =
      ((rear ? 1 : -1) *
        Math.sqrt(Math.max(0.001, length * length - (reach * reach) / 4))) /
      reach;
    const jointY = y + dy / 2 + dz * bend,
      jointZ = z + dz / 2 - dy * bend;
    bone(upper, x, y, z, jointY, jointZ);
    bone(shin, x, jointY, jointZ, toeY, toeZ);
    foot.position.set(x, toeY, toeZ);
    foot.rotation.x = rear
      ? step[7]
      : step[4] > 0.09
        ? 0.45 * Math.cos(angle)
        : 0;
  }
  b.ears.forEach((ear, i) => {
    ear.rotation.x = -0.61 + 0.29 * Math.cos(angle + 0.35 + i * 0.45);
    ear.rotation.z =
      (i ? -1 : 1) * (0.185 + 0.09 * Math.sin(angle + i)) + turn * 0.25;
  });
  b.ribbon.forEach((link, i) => {
    link.rotation.x = (i === 0 ? 0.4 : 0) + 0.22 * Math.sin(angle - i * 1.1);
    link.rotation.y =
      (i === 0 ? -0.42 : 0) + turn * 0.14 + 0.065 * Math.cos(angle - i * 0.7);
  });
}
function tiger() {
  const root = group(scene),
    body = group(root),
    head = group(body, 0, 0.87, 0.758);
  const legs = [],
    tail = [];
  shadow(root, 0.51, 1.14);
  part(body, ball, amber, 0, 0.688, -0.053, 0.451, 0.399, 1.075);
  part(body, ball, cream, 0, 0.594, 0.55, 0.38, 0.395, 0.426);
  part(head, ball, amber, 0, 0, 0, 0.526, 0.425, 0.478);
  part(head, ball, ink, 0, -0.193, 0.389, 0.211, 0.129, 0.103);
  for (const s of [-1, 1]) {
    part(head, ball, ink, s * 0.375, 0.3, -0.066, 0.134, 0.16, 0.107);
    part(head, ball, 0xffcc89, s * 0.375, 0.3, 0.001, 0.094, 0.102, 0.066);
    part(head, ball, cream, s * 0.129, -0.114, 0.434, 0.165, 0.129, 0.133);
    part(head, ball, cream, s * 0.315, -0.132, 0.22, 0.163, 0.149, 0.143);
    part(
      head,
      cone,
      cream,
      s * 0.138,
      -0.22,
      0.484,
      0.044,
      0.18,
      0.046,
    ).rotation.z = Math.PI;
    part(head, ball, 0xffcf46, s * 0.216, 0.064, 0.42, 0.074, 0.06, 0.036);
    part(head, ball, ink, s * 0.216, 0.066, 0.446, 0.039, 0.05, 0.02);
    part(
      head,
      ball,
      ink,
      s * 0.223,
      0.132,
      0.4,
      0.149,
      0.051,
      0.04,
    ).rotation.z = s * 0.45;
    for (let i = -1; i <= 1; i++) {
      part(
        head,
        ball,
        ink,
        s * 0.429,
        i * 0.105,
        0.209,
        0.068,
        0.026,
        0.136,
      ).rotation.y = s * 0.7;
      part(
        head,
        ball,
        ink,
        s * 0.152 * i,
        0.35,
        0.157,
        0.043,
        0.076,
        0.165,
      ).rotation.x = 0.38;
    }
    for (let i = 0; i < 6; i++) {
      const z = (i - 2.5) * 0.26;
      part(
        body,
        ball,
        ink,
        s * 0.206,
        1.047 - z * z * 0.204,
        z,
        0.227,
        0.041,
        0.049,
      ).rotation.z = -s * 0.42;
      part(
        body,
        ball,
        ink,
        s * (0.408 - z * z * 0.21),
        0.784,
        z,
        0.038,
        0.221,
        0.047,
      ).rotation.z = s * 0.346;
    }
    for (const end of [-1, 1]) {
      const leg = group(body, s * 0.315, 0.71, end * 0.567);
      part(leg, ball, amber, 0, -0.104, 0, 0.196, 0.38, 0.224);
      part(leg, ball, amber, 0, -0.414, 0, 0.107, 0.273, 0.118);
      part(leg, ball, cream, 0, -0.636, 0.076, 0.129, 0.106, 0.212);
      for (let i = 0; i < 2; i++)
        part(
          leg,
          ball,
          ink,
          s * 0.161,
          -0.07 - i * 0.139,
          0,
          0.035,
          0.036,
          0.159,
        );
      legs.push({ joint: bake(leg), s, end });
    }
  }
  part(head, ball, ink, 0, -0.055, 0.559, 0.099, 0.055, 0.047);
  let link = group(body, 0, 0.68, -0.944);
  for (let i = 0; i < 8; i++) {
    link = group(link, 0, 0, i ? -0.163 : 0);
    part(link, ball, i % 2 ? ink : amber, 0, 0, -0.07, 0.067, 0.065, 0.115);
    tail.push(bake(link));
  }
  bake(head);
  bake(body);
  return { root, body, legs, tail, head };
}
function gallop(a, phase, crouch, leap) {
  a.body.position.y = 0.08 + 0.112 * Math.sin(phase) - 0.21 * crouch;
  a.body.rotation.x = 0.097 * Math.cos(phase) - leap * 0.19;
  a.head.rotation.x = -a.body.rotation.x * 0.6;
  for (const { joint, s, end } of a.legs) {
    const swing = phase + s * 0.49 + (end < 0 ? 2.09 : 0);
    joint.rotation.x = mix(0.94 * Math.cos(swing), -end * 1.19, leap);
    joint.position.y =
      0.71 - 0.173 * Math.abs(Math.cos(swing)) + 0.091 * crouch;
  }
  a.tail.forEach((link, i) => {
    link.rotation.x =
      (i === 0 ? 0.24 : -0.059) + 0.085 * Math.sin(phase - i * 0.62);
    link.rotation.y = 0.092 * Math.sin(phase * 0.5 - i * 0.48);
  });
}
const bunny = rabbit(),
  pack = Array.from({ length: 5 }, tiger);
// Paint a tile of packed soil, grass, gravel and leaf litter once on load.
function trail() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 1024;
  const ctx = tile.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 1024, 0);
  for (const [at, color] of [
    [0, "#36452e"],
    [0.23, "#727432"],
    [0.29, "#aea439"],
    [0.35, "#bd8742"],
    [0.46, "#edb273"],
    [0.5, "#d29856"],
    [0.54, "#edb273"],
    [0.65, "#bd8742"],
    [0.71, "#aea439"],
    [0.77, "#727432"],
    [1, "#36452e"],
  ])
    gradient.addColorStop(at, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 28500; i++) {
    const x = random(0, 1024),
      y = random(0, 1024);
    const rim = Math.abs(512 - x) > random(116, 218);
    const size = Math.random() ** 5 * (rim ? 15 : 6) + 0.6;
    ctx.globalAlpha = random(0.06, 0.36);
    ctx.fillStyle =
      i % 2 ? (rim ? "#d6c737" : "#ffeab1") : rim ? "#194121" : "#622813";
    ctx.fillRect(x, y, size, size * random(0.31, 1.8));
  }
  const map = new T.CanvasTexture(tile);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const ground = new T.Mesh(
    new T.PlaneGeometry(24, 24),
    new T.MeshLambertMaterial({ map }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -12;
  ground.receiveShadow = true;
  return ground;
}
const hills = group(scene);
for (let i = -10; i <= 10; i++) {
  const h = random(8, 22) + Math.abs(i) * 1.25;
  part(hills, rock, 0x706374, i * 6, -6, -random(61, 70), 12, h, 11);
  part(hills, rock, 0x465659, i * 6, -7, -random(44, 51), 9, h * 0.81, 7);
}
bake(hills);
function forest() {
  const strip = group(scene);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 28; i++) {
      const z = random(-24, 0),
        x = side * (i < 8 ? random(6.9, 9) : random(10, 23));
      const height = random(6, 17),
        width = random(0.165, 0.55);
      const trunk = part(
        strip,
        tube,
        i % 2 ? 0x463439 : 0x5c3631,
        x,
        height / 2,
        z,
        width,
        height,
        width,
      );
      trunk.rotation.z = random(-0.08, 0.08);
      part(strip, cone, 0x392a28, x, 1.4, z, width * 1.86, 3, width * 1.86);
      if (i % 3 === 0) {
        for (let j = 0; j < 4; j++)
          part(
            strip,
            cone,
            [0x152e30, 0x21413a, 0x305447, 0x526530][j],
            x,
            height * (0.47 + j * 0.158),
            z,
            2.55 - 0.38 * j,
            height * 0.52,
            2.55 - 0.38 * j,
          );
      } else {
        const color = [0xf79017, 0xea5014, 0xffc22a, 0xa43211, 0xe6740b][i % 5];
        for (let j = 0; j < 4; j++) {
          const spread = j ? random(-2.5, 2.5) : 0;
          part(
            strip,
            rock,
            color,
            x + spread,
            height - Math.abs(spread),
            z + random(-1, 1),
            random(1.8, 3.4),
            random(1.8, 3.2),
            2.6,
          );
        }
        part(
          strip,
          tube,
          0x583029,
          x - side * 0.68,
          height * 0.61,
          z,
          0.135,
          3.4,
          0.14,
        ).rotation.z = side * 0.89;
      }
    }
    for (let i = 0; i < 38; i++) {
      const x = side * random(6.53, 10),
        z = random(-24, 0);
      part(
        strip,
        rock,
        [0x7d7e26, 0x523c37, 0x3e601b, 0x96751b][i % 4],
        x,
        0.23,
        z,
        random(0.48, 1.28),
        random(0.59, 1.68),
        random(0.81, 2.31),
      );
    }
  }
  bake(strip);
  const grass = group(strip);
  const blade = new T.ConeGeometry(1, 1, 3);
  for (let i = 0; i < 550; i++) {
    const x = random(3.6, 7.5) * (i % 2 ? -1 : 1),
      z = random(-24, 0);
    const h = (Math.abs(x) - 3) * random(0.04, 0.26);
    const color = [0xffbc2f, 0x97a12c, 0xf89116, 0xc0ac24, 0x726717][i % 5];
    for (let j = -1; j <= 1; j++)
      part(
        grass,
        blade,
        color,
        x + j * h * 0.21,
        h * 0.34,
        z,
        0.07,
        h,
        0.058,
      ).rotation.z = j * -0.54;
  }
  for (let i = 0; i < 325; i++) {
    const x = random(-6, 6),
      z = random(-24, 0);
    const size = random(0.021, 0.114);
    part(
      grass,
      rock,
      [0x804430, 0xffb628, 0xde6121, 0x965731][i % 4],
      x,
      0.014,
      z,
      size,
      0.027,
      size * 1.54,
    ).rotation.y = random(-2, 2);
  }
  bake(grass);
  grass.children[0].castShadow = false;
  strip.add(trail());
  return strip;
}
const strip = forest();
const strips = [strip, ...Array.from({ length: 3 }, () => strip.clone())];
scene.add(...strips);
const flecks = new T.InstancedMesh(
  rock,
  new T.MeshBasicMaterial({ color: 0xffc65e }),
  96,
);
flecks.frustumCulled = false;
scene.add(flecks);
const speck = new T.Object3D();
function leaves(travel) {
  for (let i = 0; i < flecks.count; i++) {
    const phase = i * 4.6 + time;
    const z = ((((travel + i * 13.125) % 32) + 32) % 32) - 24;
    speck.position.set(
      5.7 * Math.sin(i * 42) + Math.sin(phase),
      2.2 + Math.cos(i * 3 + time * 0.7) * 2,
      z,
    );
    speck.rotation.set(phase, phase * 0.62, phase * 0.41);
    const size = 0.016 + 0.026 * (i % 3);
    speck.scale.set(size, size * 0.13, size * 0.53);
    speck.updateMatrix();
    flecks.setMatrixAt(i, speck.matrix);
  }
  flecks.instanceMatrix.needsUpdate = true;
}

function barrier(log) {
  const root = group(scene);
  if (log) {
    part(root, tube, 0x552c22, 0, 0.41, 0, 0.416, 3, 0.416).rotation.z =
      Math.PI / 2;
    for (const s of [-1, 1]) {
      part(
        root,
        tube,
        0xffbf69,
        s * 1.5,
        0.41,
        0,
        0.34,
        0.025,
        0.34,
      ).rotation.z = Math.PI / 2;
      part(
        root,
        tube,
        0xa85c2d,
        s * 0.84,
        0.61,
        0,
        0.14,
        0.69,
        0.14,
      ).rotation.z = s * 0.62;
    }
  } else {
    part(root, rock, 0x625555, 0, 0.39, 0, 1, 0.97, 0.81);
    part(root, rock, 0x998078, 0.54, 0.2, 0.39, 0.6, 0.54, 0.48);
  }
  bake(root);
  shadow(root, log ? 1.7 : 1.15, 0.86);
  return { root, width: log ? 1.5 : 1 };
}
const obstacles = Array.from({ length: 6 }, (_, i) => barrier(i % 2 === 0));
const start = el("#start"),
  score = el("#score"),
  stick = el("#stick"),
  pause = el("#pause");
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
let mode = "intro",
  distance = 0,
  time = 0,
  slow = 0,
  best = 0,
  steer = 0,
  drag = null,
  audio,
  sound = true;
try {
  best = Number(localStorage.bunnyBest) || 0;
} catch {}
el("#best").textContent = best + " m";
function tone(hz, end) {
  if (!audio || !sound) return;
  const osc = audio.createOscillator(),
    volume = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + 0.23);
  volume.gain.setValueAtTime(0.1, t);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  osc.connect(volume).connect(audio.destination);
  osc.start();
  osc.stop(t + 0.33);
}
function resize() {
  const aspect = innerWidth / innerHeight;
  const pixelBudget = Math.sqrt(1800000 / (innerWidth * innerHeight));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, pixelBudget));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = aspect;
  camera.fov = mode === "intro" ? 48 : aspect < 0.8 ? 68 : 54;
  camera.updateProjectionMatrix();
  if (mode === "paused" || mode === "over") renderer.render(scene, camera);
}
addEventListener("resize", resize);
resize();
camera.position.set(0, 1.17, 4.97);
bunny.root.rotation.y = 0.43;
camera.rotation.order = "YXZ";
camera.rotation.x = -0.009;
pack.forEach((a, i) => {
  a.root.position.set(
    [-1.12, 1.12, -2.64, 2.64, 0][i],
    0,
    [-1.87, -2.42, -3.8, -4.4, -6][i],
  );
  a.root.rotation.y = -a.root.position.x * 0.18;
});
obstacles.forEach((o) => (o.root.visible = false));
function place(o, z, x = random(-4, 4)) {
  o.hit = false;
  o.root.visible = true;
  o.root.position.set(x, 0, z);
}
function play() {
  if (!audio && window.AudioContext) audio = new AudioContext();
  audio?.resume();
  if (mode !== "paused") {
    distance = time = slow = 0;
    score.textContent = "0 m";
    bunny.root.position.set(0, 0, 0);
    bunny.root.rotation.set(0, Math.PI, 0);
    resetChase();
    obstacles.forEach((o, i) =>
      place(o, -22 - i * 16, i === 0 ? 3.51 : i === 1 ? 0 : undefined),
    );
  }
  mode = "running";
  resize();
  warning.hidden = !attacker;
  el("main").hidden = true;
  pause.hidden = score.hidden = false;
  drum(0.3);
}
const keys = new Set();
function release() {
  drag = null;
  steer = 0;
  stick.hidden = true;
}
function stop(caught) {
  mode = caught ? "over" : "paused";
  release();
  warning.hidden = true;
  keys.clear();
  if (caught) {
    best = Math.max(best, Math.floor(distance));
    el("#best").textContent = best + " m";
    try {
      localStorage.bunnyBest = best;
    } catch {}
    rush(0.79, 0.65, 395, 67);
  }
  pause.hidden = score.hidden = el("h1").hidden = true;
  el("main").hidden = el("section").hidden = false;
  el("strong").textContent = caught ? "호랑이에게 잡혔어요!" : "잠시 쉬는 중";
  el("#result").textContent = score.textContent;
  start.textContent = caught ? "다시 달리기" : "계속 달리기";
}
start.onclick = play;
pause.onclick = () => stop(false);
el("#sound").onclick = () => {
  sound = !sound;
  el("#sound").setAttribute("aria-pressed", sound);
  el("#waves").setAttribute(
    "d",
    sound ? "M15 8q4 4 0 8M18 5q7 7 0 14" : "M16 9l6 6m0-6-6 6",
  );
  tone(550, 760);
};
addEventListener("blur", () => {
  if (mode === "running") stop(false);
});
addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    if (!e.repeat && mode !== "running") play();
  } else if (e.code === "Escape" && mode === "running") stop(false);
  else keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
const canvas = el("canvas");
canvas.onpointerdown = (e) => {
  if (mode !== "running" || drag) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX };
  stick.style.left = drag.x + "px";
  stick.style.top = e.clientY + "px";
  stick.hidden = false;
  el("#stick i").style.marginLeft = "0";
};
canvas.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  steer = clamp((e.clientX - drag.x) / 38, 1);
  if (Math.abs(steer) === 1) {
    drag.x = e.clientX - steer * 38;
    stick.style.left = drag.x + "px";
  }
  el("#stick i").style.marginLeft = steer * 39 + "px";
};
canvas.onlostpointercapture = (e) => {
  if (drag?.id === e.pointerId) release();
};
function hits(o, p, radius) {
  return (
    Math.abs(p.x - o.root.position.x) < o.width + radius &&
    Math.abs(p.z - o.root.position.z) < 0.58 + radius
  );
}
let velocity = 0,
  stridePhase = 0,
  impact = 0,
  delay = 0,
  attacker = null,
  breath = 0;
const warning = el("#warning"),
  danger = el("#danger");
const zone = new T.Mesh(
  new T.PlaneGeometry(1.86, 4.4),
  new T.MeshBasicMaterial({
    color: 0xff4316,
    opacity: 0.37,
    transparent: true,
    depthWrite: false,
  }),
);
zone.rotation.x = -Math.PI / 2;
zone.visible = false;
scene.add(zone);
const lanes = [-3.06, -1.65, 0, 1.65, 3.06];
const trailing = [3.55, 2.84, 4.65, 3.22, 3.84];
function resetChase() {
  velocity = stridePhase = impact = breath = 0;
  for (const mote of dust) mote.age = 1;
  delay = 1.35;
  attacker = null;
  zone.visible = false;
  danger.style.opacity = 0;
  warning.hidden = true;
  for (const [i, a] of pack.entries()) {
    a.root.position.set(lanes[i], 0, trailing[i]);
    a.root.rotation.set(0, Math.PI, 0);
    a.fall = a.leap = a.crouch = 0;
  }
  camera.position.set(0, 3.6, 7.56);
  camera.rotation.set(-0.255, 0, 0);
}
// Shape short gusts and snarls from the same noise buffer.
let noise;
function rush(duration, volume, startHz, endHz) {
  if (!audio || !sound) return;
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
  }
  const t = audio.currentTime,
    src = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain();
  src.buffer = noise;
  filter.type = "bandpass";
  filter.Q.value = 1;
  filter.frequency.setValueAtTime(startHz, t);
  filter.frequency.exponentialRampToValueAtTime(endHz, t + duration);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + duration * 0.19);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain).connect(audio.destination);
  src.start();
  src.stop(t + duration);
}
function drum(volume) {
  if (!audio || !sound) return;
  const t = audio.currentTime,
    osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.setValueAtTime(127, t);
  osc.frequency.exponentialRampToValueAtTime(38, t + 0.135);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + 0.19);
}
function finishAttack() {
  zone.visible = false;
  warning.hidden = true;
  attacker = null;
  delay = Math.max(0.75, 1.57 - distance / 505) + random(0, 0.65);
}
function charge(a, p) {
  const t = a.root.position;
  const windup =
    Math.max(0.48, 0.79 - distance / 1800) + Math.max(0, 0.19 - distance / 640);
  attacker = { a, x: p.x, remaining: windup, windup, startX: t.x, startZ: t.z };
  zone.visible = true;
  zone.position.set(p.x, 0.029, 1.32);
  warning.textContent =
    p.x > 2.3
      ? "← 왼쪽으로 피해요!"
      : p.x < -2.3
        ? "오른쪽으로 피해요! →"
        : "←  덮친다!  →";
  warning.hidden = false;
  drum(0.4);
}
// Commit to a fixed target so a last-second swerve can beat a faster tiger.
function pounce(a, p, dt) {
  const t = a.root.position,
    attack = attacker;
  const before = attack.remaining;
  attack.remaining -= dt;
  if (before > 0.27 && attack.remaining <= 0.27) drum(0.56);
  if (attack.remaining > 0) {
    const k = 1 - attack.remaining / attack.windup;
    a.crouch = k;
    t.x = mix(attack.startX, attack.x, k);
    t.z = mix(attack.startZ, 2.81, k);
    a.root.rotation.y =
      Math.PI + Math.atan2(attack.startX - attack.x, attack.startZ);
    zone.material.opacity = 0.23 + 0.28 * k;
    return;
  }
  if (before > 0) rush(0.39, 0.42, 760, 115);
  const reach = Math.min(1, -attack.remaining / 0.48);
  a.crouch = 0;
  a.leap = Math.sin(reach * Math.PI);
  a.root.rotation.y = Math.PI;
  t.set(attack.x, a.leap * 0.55, mix(2.81, -0.85, reach));
  if (t.z < 1.03 && t.z > -0.43 && Math.abs(p.x - t.x) < 0.89) {
    finishAttack();
    stop(true);
  } else if (reach >= 1) {
    if (Math.abs(t.x - p.x) < 2.3) {
      breath = 0.23;
      rush(0.26, 0.23, 240, 1450);
    }
    a.leap = 0;
    a.fall = 0.96;
    finishAttack();
  }
}
function pursue(dt, p, advance) {
  delay -= dt;
  let closest = null,
    range = Infinity;
  for (const [i, a] of pack.entries()) {
    const t = a.root.position;
    if (a.fall > 0) {
      a.fall = Math.max(0, a.fall - dt);
      t.z = Math.min(7.6, t.z + advance * 0.69);
      t.y = Math.sin(a.fall * Math.PI) * 0.87;
      a.root.rotation.x = -a.fall * tau;
      continue;
    }
    if (attacker?.a === a) {
      pounce(a, p, dt);
      if (mode !== "running") return;
    } else {
      const flank = lanes[i] + 0.38 * Math.sin(time * 2.45 + i);
      const target = clamp(p.x, 2.45) + flank;
      const lateral = clamp((target - t.x) * 3.7, 6);
      t.x += lateral * dt;
      a.root.rotation.y = Math.PI - lateral * 0.091;
      const gap = trailing[i] + 0.48 * Math.sin(time * 2.9 + i * 4);
      const drag = Math.min(1.68, Math.abs(target - t.x) * 0.51);
      // Keep the rabbit's silhouette clear between lunges.
      const spacing = Math.abs(p.x - t.x) < 1.03 ? 4.42 : gap;
      t.z +=
        clamp((spacing + drag - (slow > 0 ? 0.77 : 0) - t.z) * 2.74, 7) * dt;
    }
    if (obstacles.some((o) => hits(o, t, 0.31))) {
      if (attacker?.a === a) finishAttack();
      a.crouch = a.leap = 0;
      a.fall = 1;
      drum(0.18);
      continue;
    }
    const gap = Math.hypot(t.x - p.x, t.z);
    if (gap < range && t.z < 5.2) {
      range = gap;
      closest = a;
    }
  }
  if (!attacker && delay <= 0 && closest) charge(closest, p);
}
function runSpeed() {
  return 13.6 + Math.min(8, distance / 92);
}
function run(dt) {
  const move =
    steer ||
    Number(keys.has("ArrowRight") || keys.has("KeyD")) -
      Number(keys.has("ArrowLeft") || keys.has("KeyA"));
  const p = bunny.root.position;
  velocity = mix(velocity, move * 9.45, 1 - Math.exp(-18 * dt));
  p.x = clamp(p.x + velocity * dt, 4.63);
  if (Math.abs(p.x) >= 4.63) velocity = 0;
  bunny.root.rotation.y = Math.PI - 0.062 * velocity;
  const speed = runSpeed();
  slow = Math.max(0, slow - dt);
  impact = Math.max(0, impact - dt);
  const advance = dt * speed * (slow > 0 ? 0.43 : 1);
  distance += advance;
  if (Math.floor(distance) !== Math.floor(distance - advance))
    score.textContent = Math.floor(distance) + " m";
  for (const o of obstacles) {
    o.root.position.z += advance;
    if (o.root.position.z > 11) place(o, o.root.position.z - 96);
    if (!o.hit && hits(o, p, 0.21)) {
      o.hit = true;
      slow = 0.56;
      impact = 0.31;
      delay = Math.min(0.16, delay);
      drum(0.61);
    }
  }
  const oldPhase = stridePhase;
  stridePhase = (stridePhase + advance / 5.65) % 1;
  if (oldPhase < 0.57 && stridePhase >= 0.57) drum(0.063);
  if (oldPhase > stridePhase) {
    drum(0.1);
    rush(0.13, 0.064, 2200, 290);
    kickDust();
  }
  bunny.root.position.y = impact
    ? Math.sin((Math.PI * impact) / 0.31) * 0.81
    : 0;
  bunny.root.rotation.z = impact ? Math.sin(impact * 23) * 0.21 : 0;
  pursue(dt, p, advance);
}
function follow(dt) {
  const p = bunny.root.position;
  const speed = runSpeed();
  const threat = attacker ? 1 : impact > 0 ? 0.72 : 0;
  const pulse = Number(danger.style.opacity) || 0;
  danger.style.opacity = mix(pulse, threat, 1 - Math.exp(-9 * dt));
  const focus = 1 - Math.exp(-7 * dt);
  const portrait = camera.aspect < 0.8;
  const yawLag = portrait ? 0.96 : 0.84;
  const swing = portrait ? 0.77 : 1.42;
  camera.position.x = mix(
    camera.position.x,
    p.x * yawLag + swing,
    1 - Math.exp(-11 * dt),
  );
  camera.position.y = mix(
    camera.position.y,
    (portrait ? 3.47 : 3.04) +
      0.029 * Math.cos(stridePhase * tau) +
      impact * 0.32 * Math.sin(time * 76),
    focus,
  );
  camera.position.z = mix(
    camera.position.z,
    (portrait ? 6.28 : 6.75) + threat * 0.53,
    focus,
  );
  camera.rotation.x = mix(
    camera.rotation.x,
    (portrait ? -0.256 : -0.219) + impact * 0.052 * Math.cos(time * 71),
    focus,
  );

  camera.rotation.y = mix(camera.rotation.y, Math.atan(swing / 6.9), focus);
  camera.rotation.z = mix(camera.rotation.z, velocity * 0.0042, focus);
  camera.fov = mix(
    camera.fov,
    (portrait ? 64 : 48) + (speed - 13.6) * 0.86 + threat * 6,
    focus,
  );
  camera.updateProjectionMatrix();
}
// Keep the dust pool fixed-size even on very long runs.
const dirt = new T.InstancedMesh(
  rock,
  new T.MeshBasicMaterial({
    color: 0xe9b472,
    transparent: true,
    opacity: 0.59,
    depthWrite: false,
  }),
  16,
);
dirt.frustumCulled = false;
scene.add(dirt);
const dust = Array.from({ length: dirt.count }, () => ({ age: 1 }));
function kickDust() {
  const p = bunny.root.position;
  for (const mote of dust) {
    mote.age = 0;
    mote.x = p.x + random(-0.19, 0.19);
    mote.z = mode === "intro" ? -0.65 : 0.65;
    mote.dx = random(-2.35, 2.35);
    mote.dy = random(0.9, 3.1);
  }
}
function scatter(dt) {
  for (const [i, mote] of dust.entries()) {
    mote.age += dt;
    const age = mote.age;
    if (age < 0.24) {
      const sign = mode === "intro" ? -1 : 1;
      speck.position.set(
        mote.x + age * mote.dx,
        Math.max(0, mote.dy * age - 6 * age * age),
        mote.z + sign * age * 8,
      );
      speck.scale.setScalar((0.24 - age) * 0.24);
      speck.rotation.set(i, age * 8, i);
    } else speck.scale.setScalar(0);
    speck.updateMatrix();
    dirt.setMatrixAt(i, speck.matrix);
  }
  dirt.instanceMatrix.needsUpdate = true;
}
let last = performance.now();
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (mode === "intro" || mode === "running") {
    let remaining = elapsed;
    while (remaining > 0 && mode === "running") {
      const step = Math.min(1 / 90, remaining);
      breath = Math.max(0, breath - step);
      const dt = step * (breath > 0 ? 0.52 : 1);
      time += dt;
      run(dt);
      remaining -= step;
    }
    if (mode === "intro") {
      time += elapsed;
      const previous = stridePhase;
      stridePhase = (time * 1.27) % 1;
      if (previous > stridePhase) kickDust();
    } else follow(elapsed);
    scatter(elapsed);
    bound(bunny, stridePhase, velocity / 9.45);
    pack.forEach((a, i) => {
      a.root.visible = a.root.position.z < camera.position.z - 0.31;
      gallop(
        a,
        time * (mode === "intro" ? 8 : 13) + i * 2.5,
        a.crouch || 0,
        a.leap || 0,
      );
    });
    const travel = mode === "intro" ? -time * 5.6 : distance;
    strips.forEach(
      (g, i) => (g.position.z = (((travel % 24) + 24) % 24) + 8 - i * 24),
    );
    leaves(travel);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
