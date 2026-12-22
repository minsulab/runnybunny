import { newRun, stepRun } from "./chase.js?v=3";
import * as T from "./assets/three.js?v=2";
let race = newRun();
const el = (s) => document.querySelector(s);
const renderer = new T.WebGLRenderer({
  canvas: el("canvas"),
  antialias: true,
  alpha: true,
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 110);
scene.fog = new T.Fog(0xd4edec, 10, 69);
scene.add(new T.HemisphereLight(0xf2f8ff, 0xffdfb5, 1.74));
const sun = new T.DirectionalLight(0xffe7bc, 2.92);
sun.position.set(9, 15, -7);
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
function bone(mesh, x, y, z, endY, endZ, dx) {
  mesh.position.set(x, y, z);
  mesh.rotation.x = Math.atan2(endZ - z, endY - y);
  const length = Math.hypot(endY - y, endZ - z);
  mesh.rotation.z = -Math.atan2(dx, length);
  mesh.scale.y = Math.hypot(length, dx);
}
function bound(b, phase, turn, spread = 0) {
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
    const dx = side * spread * 0.159;
    bone(upper, x, y, z, jointY, jointZ, dx);
    bone(shin, x + dx, jointY, jointZ, toeY, toeZ, dx);
    foot.position.set(x + 2 * dx, toeY, toeZ);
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
  const contact = shadow(root, 0.51, 1.14);
  part(body, ball, amber, 0, 0.688, -0.053, 0.451, 0.399, 1.075);
  part(body, ball, cream, 0, 0.594, 0.55, 0.38, 0.395, 0.426);
  part(head, ball, amber, 0, 0, 0, 0.526, 0.425, 0.478);
  part(head, ball, ink, 0, -0.206, 0.389, 0.211, 0.169, 0.121);
  const tongue = group(head, 0, -0.244, 0.486);
  part(tongue, ball, 0xff536b, 0, -0.098, 0, 0.091, 0.161, 0.047);
  bake(tongue);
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
    part(head, ball, 0xfff8ee, s * 0.195, 0.107, 0.416, 0.132, 0.151, 0.089);
    part(head, ball, ink, s * 0.154, 0.123, 0.5, 0.043, 0.056, 0.027);
    part(head, ball, 0xffffff, s * 0.148, 0.14, 0.528, 0.013, 0.013, 0.01);
    part(
      head,
      ball,
      ink,
      s * 0.22,
      0.283,
      0.304,
      0.124,
      0.025,
      0.046,
    ).rotation.z = s * 0.31;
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
  return { root, body, legs, tail, head, contact, tongue };
}
// Keep the feet and contact patch on the trail while the model turns
// about its belly. A nose-first landing shouldn't pivot around the toes.
function puppet(animal) {
  const pivot = group(animal.root, 0, 0.68, 0);
  const rig = group(pivot, 0, -0.68, 0);
  for (const part of [...animal.root.children]) {
    if (part.isGroup && part !== pivot) rig.add(part);
  }
  animal.pivot = pivot;
  animal.rig = rig;
  return animal;
}

function placeActor(actor, state, yaw) {
  actor.root.position.set(state.x, 0, state.z);
  actor.root.rotation.y = Math.PI + yaw;
  actor.pivot.position.y = 0.68 + state.y;
  actor.pivot.rotation.set(state.pitch, 0, state.roll);
  actor.contact.material.opacity = 0.22 / (1 + state.y * 3);
}

function gallop(a, phase, stand, reach, flop) {
  // Pivot the torso towards upright as a tiger gets excited. Its front
  // paws then reach over its head while the back paws keep pedalling.
  const lean = -1.19 * stand + 0.09 * Math.cos(phase);
  const lift = 0.09 + 0.105 * Math.sin(phase) + 0.51 * stand;
  a.body.rotation.set(lean, 0, stand * 0.115 * Math.sin(phase * 0.5));
  a.body.position.set(
    0,
    lift + 0.688 * (1 - Math.cos(lean)),
    -0.688 * Math.sin(lean),
  );
  a.head.rotation.set(
    -lean * 0.92 + 0.31 * flop * Math.cos(phase),
    0.18 * flop * Math.sin(phase),
    0.12 * Math.sin(phase * 0.73) + flop * 0.45 * Math.cos(phase * 0.54),
  );
  a.tongue.rotation.x = 0.48 + 0.54 * Math.cos(phase * 1.21);
  a.tongue.rotation.z = 0.32 * Math.sin(phase);
  for (const { joint, s, end } of a.legs) {
    const arm = end > 0;
    const swing = phase + s * (arm ? 0.54 : 1.34) + (arm ? 0 : 1.8);
    const normal = 0.96 * Math.cos(swing);
    const sprint = arm
      ? -1.23 + 0.84 * Math.sin(swing + phase * 0.43)
      : 1.18 + normal;
    const grasp = arm ? -1.42 : 1.38;
    const kick = Math.sin(phase * (arm ? 1.11 : 0.73) + end + s) * 1.3;
    joint.rotation.x = mix(
      mix(mix(normal, sprint, stand), grasp, reach),
      kick,
      flop,
    );
    joint.rotation.z =
      s *
      (stand * (arm ? 0.83 : 0.24) + flop * (1.41 + 0.48 * Math.cos(swing)));
    joint.position.y = 0.71 - 0.085 * Math.abs(Math.cos(swing));
  }
  a.tail.forEach((link, i) => {
    link.rotation.x =
      (i === 0 ? 0.24 : -0.059) +
      0.105 * Math.sin(phase - i * 0.62) +
      (i === 0 ? 1.38 * stand : 0);
    link.rotation.y = (0.112 + 0.17 * flop) * Math.sin(phase * 0.52 - i * 0.54);
  });
}

const bunny = puppet(rabbit());
const pack = Array.from({ length: race.tigers.length }, (_, i) => {
  const a = puppet(tiger());
  a.coat = paint.clone();
  a.rig.traverse((mesh) => {
    if (mesh.isMesh) mesh.material = a.coat;
  });
  a.root.scale.setScalar([0.91, 0.85, 1, 0.94, 0.87, 0.96][i]);
  return a;
});

// Only fade a tiger if it crosses the sightline between the camera
// and the rabbit. Flung tigers remain solid as they fly past the sides.
function keepRabbitVisible(a, t, dt) {
  const b = race.rabbit;
  const eye = camera.position;
  const fraction = t.z / eye.z;
  const x = mix(b.x, eye.x, fraction);
  const y = mix(b.y + 0.67, eye.y, fraction);
  const centre = t.y + 0.85 + 0.58 * a.stand;
  const blocked =
    t !== race.catcher &&
    fraction > 0 &&
    Math.abs(t.x - x) < 0.83 &&
    Math.abs(centre - y) < 0.85 + 0.44 * a.stand + 0.43 * a.flop;
  a.coat.opacity = mix(
    a.coat.opacity,
    blocked ? 0.16 : 1,
    1 - Math.exp(-dt * (blocked ? 38 : 15)),
  );
  const transparent = a.coat.opacity < 0.985;
  if (a.coat.transparent !== transparent) {
    a.coat.transparent = transparent;
    a.coat.needsUpdate = true;
  }
}

function posePack(dt, photo) {
  pack.forEach((a, i) => {
    const t = race.tigers[i];
    const chasing = t.state === "chase";
    const reaching = t.state === "reach";
    const flailing =
      t.state === "tumble" || t.state === "skid" || t === race.catcher;
    const airborne = t.state === "dive";
    const near =
      chasing &&
      t.z < 5.5 &&
      i % 3 !== 2 &&
      Math.abs(t.x - race.rabbit.x) > 0.83;
    // Blend from all fours to a two-legged scramble to a full belly flop.
    const blend = 1 - Math.exp(-dt * 16);
    a.stand = mix(a.stand, reaching ? 1 : near ? 0.86 : 0, blend);
    a.reach = mix(a.reach, airborne ? 1 : 0, blend);
    a.flop = mix(a.flop, flailing ? 1 : 0, blend);
    a.root.visible = t.z < camera.position.z - 1.15;
    if (!a.root.visible) return;
    placeActor(a, t, t.yaw);
    keepRabbitVisible(a, t, dt);
    // Keep a half-faded foreground runner out of the freeze frame.
    if (mode === "over" && t !== race.catcher && a.coat.transparent) {
      a.root.visible = false;
      return;
    }
    const phase =
      race.time * (flailing ? 18 : reaching ? 21 : 13 + i * 0.39) + t.phase;
    if (t === race.catcher && photo > 0) {
      gallop(a, 0, photo, 0, 1 - photo);
      a.head.rotation.x = 1.18 * photo;
      for (const { joint, s, end } of a.legs) {
        if (end < 0) {
          joint.rotation.x = mix(joint.rotation.x, 1.1, photo);
          continue;
        }
        joint.rotation.x = mix(joint.rotation.x, 0.44, photo);
        joint.rotation.z = mix(joint.rotation.z, -s * 0.34, photo);
      }
    } else gallop(a, phase, a.stand, a.reach, a.flop);
    if (t.state === "skid") {
      const flat = Math.min(1, Math.max(0, t.timer) * 8);
      a.pivot.scale.y = 1 - flat * 0.53;
      a.pivot.position.y *= a.pivot.scale.y;
    } else a.pivot.scale.y = 1;
  });
}

// Paint a tile of packed soil, grass, gravel and leaf litter once on load.
function trail() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 1024;
  const ctx = tile.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 1024, 0);
  for (const [at, color] of [
    [0, "#618739"],
    [0.21, "#96bc3c"],
    [0.34, "#b3c854"],
    [0.5, "#c1c854"],
    [0.66, "#b3c854"],
    [0.79, "#96bc3c"],
    [1, "#618739"],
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
      i % 2 ? (rim ? "#d6c737" : "#ebee98") : rim ? "#194121" : "#569222";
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
const ground = new T.Mesh(
  new T.PlaneGeometry(150, 125),
  new T.MeshLambertMaterial({ color: 0x62873a }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.035, -26);
scene.add(ground);
const hills = group(scene);
for (let i = -10; i <= 10; i++) {
  const h = random(8, 17) + Math.abs(i) * 1.32;
  part(
    hills,
    rock,
    0x527d75,
    i * 6,
    -6,
    -random(58, 67),
    12,
    h,
    11,
  ).rotation.z = random(-0.55, 0.55);
  part(
    hills,
    rock,
    0x5b9159,
    i * 6,
    -7,
    -random(43, 53),
    9,
    h * 0.76,
    7,
  ).rotation.z = random(-0.47, 0.47);
  if (i % 3 === 0 && i !== 0) {
    const y = random(8, 16);
    for (let j = -1; j <= 1; j++)
      part(
        hills,
        ball,
        0xfffffa,
        i * 6 + j * 3,
        y,
        -46,
        4,
        j === 0 ? 2.12 : 1.2,
        3,
      );
  }
}
bake(hills);
function meadow() {
  const strip = group(scene);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = -i * 4,
        x = side * 6.7;
      part(strip, box, 0x844622, x, 0.69, z, 0.18, 1.38, 0.18).rotation.z =
        random(-0.13, 0.13);
      for (const y of [0.41, 1.02]) {
        part(strip, box, 0xa26538, x, y, z - 2, 0.12, 0.149, 4.21).rotation.x =
          random(-0.059, 0.059);
      }
    }
    for (let i = 0; i < 13; i++) {
      const z = random(-24, 0),
        x = side * random(9.7, 25);
      const height = random(3, 10);
      const color = [0xe88a17, 0xffc333, 0x92c141, 0x569735, 0xf6612b][i % 5];
      part(
        strip,
        tube,
        0x562d2c,
        x,
        height * 0.32,
        z,
        0.26,
        height * 0.65,
        0.26,
      );
      for (let j = -1; j <= 1; j++) {
        part(
          strip,
          rock,
          color,
          x + j * 1.35,
          height * 0.84 - Math.abs(j),
          z + random(-1, 1),
          1.86,
          height * 0.39,
          1.82,
        );
      }
      part(strip, rock, 0x6b9228, x, 0.2, z, 2.2, 1.62, 2.5);
    }
  }
  bake(strip);
  const grass = group(strip);
  const blade = new T.ConeGeometry(1, 1, 3);
  for (let i = 0; i < 340; i++) {
    const x = random(3.4, 8.5) * (i % 2 ? -1 : 1),
      z = random(-24, 0);
    const h = (Math.abs(x) - 2.95) * random(0.03, 0.18);
    const color = [0x97bb39, 0x778f1b, 0xd8d949, 0xc8d635, 0x788d25][i % 5];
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
      ).rotation.z = -0.54 * j;
    if (i % 4 === 0) {
      part(
        grass,
        rock,
        i % 8 ? 0xffba24 : 0xfffaf0,
        x,
        h * 0.69,
        z,
        0.11,
        0.08,
        0.108,
      );
    }
  }
  for (let i = 0; i < 168; i++) {
    const x = random(-6, 6),
      z = random(-24, 0);
    const size = random(0.031, 0.133);
    part(
      grass,
      rock,
      [0x799625, 0xeac746, 0xafc435, 0x88a227][i % 4],
      x,
      0.014,
      z,
      size,
      0.021,
      size * 1.6,
    ).rotation.y = random(-2, 2);
  }
  bake(grass);
  grass.children[0].castShadow = false;
  strip.add(trail());
  return strip;
}

const strip = meadow();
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

function barrier({ type }) {
  const carrier = group(scene);
  const root = group(carrier);
  const log = type === "log";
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
  } else if (type === "cap") {
    part(root, tube, cream, 0, 0.29, 0, 0.337, 0.58, 0.337);
    part(root, ball, cream, 0, 0.43, 0, 0.98, 0.168, 0.98);
    part(root, ball, 0xf43616, 0, 0.59, 0, 1.08, 0.414, 1.08);
    part(root, ball, cream, 0, 0.989, 0, 0.196, 0.039, 0.196);
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * tau;
      const dot = part(
        root,
        ball,
        cream,
        Math.sin(angle) * 0.793,
        0.869,
        Math.cos(angle) * 0.793,
        0.151,
        0.043,
        0.142,
      );
      dot.rotation.order = "YXZ";
      dot.rotation.y = angle;
      dot.rotation.x = 0.41;
    }
  } else {
    part(root, rock, 0x625555, 0, 0.39, 0, 1, 0.97, 0.81);
    part(root, rock, 0x998078, 0.54, 0.2, 0.39, 0.6, 0.54, 0.48);
  }
  bake(root);
  shadow(carrier, log ? 1.72 : 1.12, 0.83);
  return { root: carrier, model: root };
}
const obstacles = race.objects.map(barrier);
let stridePhase = 0;
const start = el("#start"),
  score = el("#score"),
  stick = el("#stick"),
  pause = el("#pause");
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));
let mode = "intro",
  time = 0,
  best = 0,
  steer = 0,
  drag = null,
  audio,
  sound = true;
try {
  best = Number(localStorage.bunnyBest) || 0;
} catch {}
el("#best").textContent = best + " m";
function tone(hz, end, duration = 0.23) {
  if (!audio || !sound) return;
  const osc = audio.createOscillator(),
    volume = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + duration);
  volume.gain.setValueAtTime(0.1, t);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.07);
  osc.connect(volume).connect(audio.destination);
  osc.start();
  osc.stop(t + duration + 0.08);
}
function resize() {
  const aspect = innerWidth / innerHeight;
  const pixelBudget = Math.sqrt(1800000 / (innerWidth * innerHeight));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, pixelBudget));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = aspect;
  camera.fov =
    mode === "intro" ? 48 : race.catcher ? 43 : aspect < 0.8 ? 63 : 49;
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
    [-1.19, 1.16, -2.64, 2.64, -0.5, 0.83][i],
    0,
    [-2.19, -2.54, -3.77, -4.4, -6, -7.4][i],
  );
  a.root.rotation.y = -a.root.position.x * 0.18;
});
obstacles.forEach((o) => (o.root.visible = false));

function play() {
  if (!audio && window.AudioContext) audio = new AudioContext();
  audio?.resume();
  if (mode !== "paused") {
    time = stridePhase = 0;
    score.textContent = "0 m";
    resetChase();
  }
  mode = "running";
  resize();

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

  keys.clear();
  if (caught) {
    rush(0.1, 0.82, 5400, 800);
    score.textContent = Math.floor(race.distance) + " m";
    best = Math.max(best, Math.floor(race.distance));
    el("#best").textContent = best + " m";
    try {
      localStorage.bunnyBest = best;
    } catch {}
  }
  pause.hidden = score.hidden = el("h1").hidden = true;
  el("main").hidden = el("section").hidden = false;
  el("strong").textContent = caught ? "결국 잡혔다!" : "잠시 쉬는 중";
  el("section").classList.toggle("photo", caught);
  el("#falls").textContent = caught
    ? "호랑이 체면 손상 " + race.falls + "회"
    : "";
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
const portraitView = { height: 11.8, distance: 14.6, pitch: -0.66 };
const landscapeView = { height: 10.4, distance: 13.1, pitch: -0.64 };

function resetChase() {
  race = newRun();
  for (const mote of dust) mote.age = 1;
  for (const a of pack) {
    a.stand = a.reach = a.flop = 0;
    a.coat.opacity = 1;
    a.pivot.scale.y = 1;
  }
  const view = camera.aspect < 0.8 ? portraitView : landscapeView;
  camera.position.set(0, view.height, view.distance);
  camera.rotation.set(view.pitch, 0, 0);
  for (const prop of obstacles) prop.root.visible = true;
  updateProps();
}
function updateProps() {
  race.objects.forEach((o, i) => {
    const prop = obstacles[i];
    // Sink props that would get between the lens and the finish photo.
    const inFront = o.z > -0.75 && o.z < 5 && Math.abs(o.x - race.rabbit.x) < 5;
    const sink = inFront ? Math.min(1, race.finishTime * 2.6) : 0;
    prop.root.position.set(o.x, -sink * 1.8, o.z);
    if (o.type === "cap") {
      const spring = Math.sin(o.squash * 26) * o.squash;
      prop.model.scale.set(1 - spring * 0.6, 1 + spring, 1 - spring * 0.6);
    }
  });
}

let lastBoing = 0;
function playHit(effect) {
  if (!sound || !audio) return;
  switch (effect) {
    case "gasp":
      rush(0.28, 0.26, 450, 1150);
      break;
    case "caught":
      rush(0.54, 0.48, 510, 64);
      tone(285, 59, 0.62);
      break;
    case "bump":
      drum(0.62);
      tone(180, 73, 0.28);
      break;
    case "spring":
      tone(126, 1420, 0.47);
      break;
    case "thud":
      drum(0.12);
      break;
    case "trip":
      if (audio.currentTime - lastBoing < 0.105) return;
      lastBoing = audio.currentTime;
      tone(random(360, 730), random(75, 155), random(0.12, 0.26));
      drum(0.22);
      break;
  }
}
function playStep(dt) {
  const move =
    steer ||
    Number(keys.has("ArrowRight") || keys.has("KeyD")) -
      Number(keys.has("ArrowLeft") || keys.has("KeyA"));
  race.closeCall = Math.max(0, race.closeCall - dt);
  const step = race.closeCall > 0 ? dt * 0.58 : dt;
  const oldPhase = stridePhase;
  stepRun(race, move, step, playHit);
  time = race.time;
  stridePhase = (race.distance / 5.35) % 1;
  if (!race.catcher && race.rabbit.y < 0.04) {
    if (oldPhase < 0.57 && stridePhase >= 0.57) drum(0.063);
    if (oldPhase > stridePhase) {
      drum(0.1);
      rush(0.13, 0.064, 2200, 290);
      kickDust();
    }
  }
  if (race.finishTime >= 1.19) stop(true);
}

function follow(dt) {
  const b = race.rabbit;
  const portrait = camera.aspect < 0.8;
  const focus = 1 - Math.exp(-7 * dt);
  if (race.catcher) {
    // Keep the final scrum in frame while the pack piles onto it.
    const side = race.side;
    camera.position.x = mix(camera.position.x, b.x + side * 3.34, focus);
    camera.position.y = mix(camera.position.y, 2.34, focus);
    camera.position.z = mix(camera.position.z, 4.73, focus);
    camera.lookAt(b.x, b.y + (portrait ? 0.85 : 1.08), 0);
    camera.fov = mix(camera.fov, 43, focus);
  } else {
    const view = portrait ? portraitView : landscapeView;
    const shake = race.smash;
    camera.position.x = mix(
      camera.position.x,
      b.x * 0.92,
      1 - Math.exp(-8.2 * dt),
    );
    camera.position.y = mix(
      camera.position.y,
      view.height + b.y * 0.55 + shake * 0.44 * Math.sin(time * 78),
      focus,
    );
    camera.position.z = mix(
      camera.position.z,
      view.distance + race.boost * 0.47,
      focus,
    );
    camera.rotation.x = mix(
      camera.rotation.x,
      view.pitch + b.y * 0.034 + shake * 0.056 * Math.cos(time * 67),
      focus,
    );
    camera.rotation.y = mix(camera.rotation.y, -b.x * 0.014, focus);
    camera.rotation.z = mix(camera.rotation.z, b.vx * 0.005, focus);
    camera.fov = mix(
      camera.fov,
      (portrait ? 63 : 49) + (race.speed - 12) * 0.82,
      focus,
    );
  }
  camera.updateProjectionMatrix();
}

function showChase(dt) {
  const b = race.rabbit;
  follow(dt);
  const turn = clamp(b.vx / 9.7, 1);
  const photo = Math.max(0, Math.min(1, (race.finishTime - 0.51) * 4.8));
  const height = Math.min(1, b.y * 1.6);
  const yaw = race.catcher
    ? photo * (race.side * 0.61 - Math.PI)
    : -0.65 * turn;
  placeActor(bunny, b, yaw);
  const phase = (stridePhase + photo * (0.91 - stridePhase)) % 1;
  bound(bunny, phase, turn, height);
  if (height > 0) {
    bunny.contact.material.opacity = 0.21 / (1 + b.y * 1.2);
    bunny.ears.forEach(
      (ear, i) => (ear.rotation.z += height * (i ? -0.72 : 0.72)),
    );
  }
  if (photo) {
    bunny.pivot.rotation.x -= 0.84 * photo;
    bunny.pivot.position.y += 0.34 * photo;
    bunny.head.rotation.x = 0.71 * photo;
    bunny.ears.forEach((ear, i) => {
      ear.rotation.x = mix(ear.rotation.x, 0.28, photo);
      ear.rotation.z = mix(ear.rotation.z, i ? -0.69 : 0.69, photo);
    });
  }
  posePack(dt, photo);
  updateProps();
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
  const elapsed = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  if (mode === "intro" || mode === "running") {
    let remaining = elapsed;
    while (remaining > 0 && mode === "running") {
      const step = Math.min(1 / 90, remaining);
      playStep(step);
      remaining -= step;
    }
    if (mode === "intro") {
      time += elapsed;
      const previous = stridePhase;
      stridePhase = (time * 1.27) % 1;
      if (previous > stridePhase) kickDust();
      bound(bunny, stridePhase, 0);
      pack.forEach((a, i) => {
        const phase = time * 11 + i * 2.5;
        const trip = (time + 1.76 * i) % 5;
        const flight = i % 2 === 0 && trip > 3.94 ? (trip - 3.94) / 1.06 : 0;
        const stumble = 4 * flight * (1 - flight);
        a.pivot.position.y = 0.68 + stumble * 1.73;
        a.pivot.rotation.x = flight * tau;
        a.pivot.rotation.z = stumble * 0.56;
        gallop(a, phase, i === 1 || i === 3 ? 0.86 : 0, 0, stumble);
      });
    } else {
      showChase(elapsed);
      if (!race.catcher) score.textContent = Math.floor(race.distance) + " m";
    }
    scatter(elapsed);
    const travel = mode === "intro" ? -time * 5.6 : race.distance;
    strips.forEach(
      (g, i) => (g.position.z = (((travel % 24) + 24) % 24) + 13 - i * 24),
    );
    leaves(travel);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
