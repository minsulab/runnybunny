import { chaseRate, newRun, stepRun } from "./chase.js?v=1.0.0";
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
scene.fog = new T.Fog(0xc2e4fa, 19, 94);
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
    limbs = [];
  const contact = shadow(root, 0.345, 0.64);
  part(back, ball, cream, 0, 0, 0, 0.285, 0.275, 0.575);
  part(back, ball, 0xfff5db, 0, 0.048, -0.29, 0.325, 0.345, 0.39);
  part(back, ball, 0xffffff, 0, 0.15, -0.667, 0.156, 0.157, 0.165);
  part(head, ball, cream, 0, 0, 0, 0.355, 0.346, 0.355);
  part(head, ball, 0xffffff, 0, -0.085, 0.212, 0.252, 0.205, 0.205);
  part(head, ball, 0xc65455, 0, -0.054, 0.414, 0.047, 0.032, 0.026);
  for (const side of [-1, 1]) {
    part(head, ball, 0xffffff, side * 0.084, -0.115, 0.35, 0.098, 0.081, 0.062);
    part(head, ball, ink, side * 0.207, 0.007, 0.278, 0.06, 0.081, 0.054);
    part(head, ball, 0xffffff, side * 0.215, 0.032, 0.324, 0.017, 0.017, 0.011);
    const base = group(head, side * 0.15, 0.205, -0.06);
    part(base, ball, cream, 0, 0.391, 0, 0.156, 0.512, 0.099);
    part(base, ball, 0xff879c, 0, 0.422, 0.051, 0.105, 0.397, 0.063);
    part(head, ball, 0xffadb0, side * 0.255, -0.074, 0.23, 0.068, 0.037, 0.041);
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
  return { root, back, head, ears, limbs, contact };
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
    ear.rotation.x = -0.73 + 0.39 * Math.cos(angle + 0.35 + i * 0.64);
    ear.rotation.z =
      (i ? -1 : 1) * (0.39 + 0.15 * Math.sin(angle + i)) + turn * 0.25;
  });
}
// Model a fan of three hooked claws once, in the paw's local frame.
function makeClaws() {
  const shapes = [];
  for (const toe of [-1, 0, 1]) {
    const length = toe === 0 ? 0.56 : 0.46;
    const claw = new T.ConeGeometry(0.066, length, 8, 5);
    const pos = claw.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const t = pos.getY(i) / length + 0.5;
      pos.setXYZ(
        i,
        toe * (0.102 + 0.12 * t) - pos.getX(i),
        -length * t,
        pos.getZ(i) + 0.14 * t * t,
      );
      const color = new T.Color(t < 0.21 ? 0x312439 : 0xfff8dc);
      color.toArray(colors, colors.length);
    }
    claw.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    shapes.push(claw);
  }
  const mesh = new T.Mesh(
    T.mergeGeometries(shapes),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  mesh.position.set(0, -0.65, 0.11);
  mesh.visible = false;
  return mesh;
}
const clawModel = makeClaws();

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
      bake(leg);
      const claws = end > 0 ? clawModel.clone() : null;
      if (claws) leg.add(claws);
      legs.push({ joint: leg, s, end, claws });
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
  return animal;
}

function placeActor(actor, state, yaw) {
  actor.root.position.set(state.x, 0, state.z);
  actor.root.rotation.y = Math.PI + yaw;
  // Lift straight up in world space even while the feet follow a slope.
  const incline = gradeAt(race.distance - state.z);
  const lift = state.y / actor.root.scale.y;
  const offset = lift * Math.sin(incline);
  actor.pivot.position.set(
    offset * Math.sin(actor.root.rotation.y),
    0.68 + lift * Math.cos(incline),
    -offset * Math.cos(actor.root.rotation.y),
  );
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
bunny.root.scale.setScalar(0.78);
const pack = race.tigers.map(({ size }) => {
  const a = puppet(tiger());
  a.root.scale.setScalar(size);
  return a;
});

// Only the tiger in the finish photo needs the open jaw.
const jaw = new T.Group();
part(jaw, ball, cream, 0, -0.17, -0.056, 0.267, 0.242, 0.114);
part(jaw, ball, 0x401222, 0, -0.156, 0.02, 0.241, 0.214, 0.074);
part(jaw, ball, 0xf35670, 0, -0.263, 0.081, 0.148, 0.08, 0.027);
for (const side of [-1, 1]) {
  part(
    jaw,
    cone,
    0xfffce9,
    side * 0.15,
    -0.064,
    0.091,
    0.052,
    0.174,
    0.049,
  ).rotation.z = Math.PI;
}
bake(jaw);
jaw.position.set(0, -0.195, 0.493);

function posePack(dt, photo) {
  pack.forEach((a, i) => {
    const t = race.tigers[i];
    const chasing = t.state === "chase";
    const reaching = t.state === "reach";
    const flailing =
      t.state === "stuck" ||
      t.state === "tumble" ||
      t.state === "skid" ||
      t === race.catcher;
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
    // Keep foreground runners out of the final photo.
    a.root.visible =
      mode === "over"
        ? t === race.catcher || t.z < 0
        : !race.catcher || t.z < camera.position.z - 1.15;
    if (!a.root.visible) return;
    placeActor(a, t, t.yaw);
    if (t.state === "stuck") a.pivot.position.y = 0.29;
    const phase =
      race.time * (flailing ? 18 : reaching ? 21 : 12 + t.pulse * 1.4) +
      t.phase;
    if (t === race.catcher && photo > 0) {
      gallop(a, 0, photo, 0, 1 - photo);
      a.head.rotation.x = 1.06 * photo;
      if (jaw.parent !== a.head) a.head.add(jaw);
      jaw.scale.y = photo;
      a.tongue.visible = false;
      for (const { joint, s, end } of a.legs) {
        if (end < 0) {
          joint.rotation.x = mix(joint.rotation.x, 1.1, photo);
          continue;
        }
        joint.rotation.x = mix(joint.rotation.x, 0.44, photo);
        joint.rotation.z = mix(joint.rotation.z, -s * 0.34, photo);
      }
    } else gallop(a, phase, a.stand, a.reach, a.flop);
    // Brace both wrists before launch, then keep the claws out through the dive.
    const extension = race.catcher
      ? 0
      : airborne
        ? 1
        : reaching
          ? Math.min(1, Math.max(0, (t.clawLead - t.timer) / 0.052))
          : 0;
    for (const { joint, claws, s } of a.legs) {
      if (!claws) continue;
      claws.visible = extension > 0;
      if (!claws.visible) continue;
      claws.scale.set(1, 1 - (1 - extension) ** 3, extension);
      joint.rotation.x = mix(
        joint.rotation.x,
        airborne ? -1.65 : -1.22,
        extension,
      );
      joint.rotation.z = mix(
        joint.rotation.z,
        s * (airborne ? 0.55 : 0.97),
        extension,
      );
    }
    if (t.state === "skid") {
      const flat = Math.min(1, Math.max(0, t.timer) * 8);
      a.pivot.scale.y = 1 - flat * 0.53;
      a.pivot.position.y *= a.pivot.scale.y;
    } else a.pivot.scale.y = 1;
  });
}

// The same periodic profile drives the rock surface, feet and obstacles.
// Each section is built once and wraps by a whole mountain length.
const span = 24,
  count = 5,
  period = span * count,
  grade = 0.44;
function swell(d) {
  return (
    0.94 * Math.cos((tau * d * 3) / period) +
    0.23 * Math.cos((tau * d * 7) / period)
  );
}
function elevation(d) {
  return -grade * d + swell(d);
}
function gradeAt(d) {
  return Math.atan((elevation(d + 0.1) - elevation(d - 0.1)) * 5);
}
function terrainY(z, travel) {
  return z * grade + swell(travel - z) - swell(travel);
}
function onGround(root, travel) {
  if (!root.visible) return;
  const z = root.position.z;
  root.position.y += terrainY(z, travel);
  root.rotation.x = gradeAt(travel - z);
}

// Angular bands of granite, scree and patches of alpine turf.
const stoneColors = [0x686072, 0x504e63, 0x796b73, 0x8e7980, 0x585568];
function pine(g, x, y, z, h) {
  part(g, tube, 0x473540, x, y + h * 0.22, z, 0.09, h * 0.54, 0.09);
  const tones =
    Math.random() < 0.5
      ? [0x153d46, 0x246054, 0x398563]
      : [0x173747, 0x205358, 0x347271];
  for (let j = 0; j < 3; j++) {
    const w = h * (0.235 - j * 0.046);
    part(g, cone, tones[j], x, y + h * (0.42 + 0.19 * j), z, w, h * 0.52, w);
  }
}

function ridge(index) {
  const start = index * span;
  const strip = group(scene);
  const face = group(strip);
  // Rows span the whole playable ridge, then fall sharply into the ravine.
  const xs = [
    -18, -10, -7.6, -6.35, -5, -3, -1, 1, 3, 5, 6.35, 7.6, 10, 18,
  ].reverse();
  const geo = new T.PlaneGeometry(1, 1, xs.length - 1, 32);
  const pos = geo.attributes.position;
  const colors = [];
  for (let row = 0; row <= 32; row++) {
    const d = (span * row) / 32;
    const s = start + d;
    const base = elevation(s) - elevation(start);
    for (let col = 0; col < xs.length; col++) {
      const x = xs[col],
        r = Math.abs(x);
      const edge =
        Math.sin(((tau * s) / period) * 5 + x) +
        0.5 * Math.cos(((tau * s) / period) * 9 + x);
      const drop =
        r > 15
          ? -32
          : r > 9
            ? -10 + edge * 3
            : r > 7
              ? -0.8 + edge * 0.62
              : r > 6
                ? 0.06 + edge * 0.14
                : 0;
      const px = x + edge * (r > 6 ? 0.36 : 0.32);
      pos.setXYZ(row * xs.length + col, px, base + drop, -d);
      const moss =
        Math.sin(0.8 * x + (tau * s * 4) / period) +
        Math.cos((tau * s * 7) / period - 0.47 * x) +
        edge * 0.53;
      const color = new T.Color(
        r > 7
          ? 0x414c52
          : moss > 0.96
            ? 0x718c37
            : moss > 0.18
              ? 0x91a14a
              : moss > -0.46
                ? 0x87934e
                : moss > -1.34
                  ? 0x887347
                  : 0x755546,
      );
      color.multiplyScalar(1 + 0.095 * edge + random(-0.085, 0.085));
      colors.push(color.r, color.g, color.b);
    }
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const floor = new T.Mesh(geo, paint);
  floor.receiveShadow = true;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const d = i * 2 + random(0, 1.5),
        z = -d,
        y = elevation(start + d) - elevation(start);
      const wall = Math.sin(((start + d) * tau * 2) / period) * side;
      const h = wall > 0.54 ? random(2, 4) + wall * 4 : random(0.25, 1.3);
      const w = random(1.2, 3);
      const x = side * (random(6.75, 9.2) + w);
      const crag = part(
        strip,
        rock,
        stoneColors[i % 5],
        x,
        y - 3,
        z,
        w,
        h + 3,
        random(2.2, 4),
      );
      crag.rotation.y = random(-0.25, 0.25);
      crag.rotation.z = side * 0.075;
      if (h > 4) {
        part(
          strip,
          rock,
          0xb5998b,
          x + side * 0.75,
          y + h * 0.57,
          z,
          w * 0.66,
          h * 0.48,
          2.1,
        ).rotation.z = side * 0.13;
      } else {
        part(strip, rock, 0x525269, side * 10, y - 14, z, 3, 14, 3);
        if (Math.random() < 0.68)
          pine(strip, side * random(7.1, 9), y - 0.95, z, random(4, 9));
      }
      if (i % 2 === 0) {
        const foot = side * random(12, 15);
        part(strip, rock, 0x455165, foot, y - 19, z, 4, 13, 4);
        pine(strip, foot, y - 7.8, z, random(6, 12));
      }
      if (Math.random() < 0.33) {
        const bx = side * random(6.25, 7);
        pine(strip, bx, y - 0.44, z, random(3.6, 7.4));
        for (let j = 0; j < 4; j++)
          part(
            strip,
            rock,
            0x477334,
            bx + random(-0.55, 0.55),
            y + 0.14,
            z + 0.33 * j,
            0.66,
            0.51,
            0.75,
          );
      }
      for (let j = 0; j < 3; j++) {
        const radius = random(0.12, 0.59);
        part(
          strip,
          rock,
          stoneColors[j % 5],
          side * random(6.34, 8.7),
          y + 0.02,
          z - j * 0.14,
          radius * 1.21,
          radius,
          radius,
        ).rotation.x = -0.42;
      }
      for (let j = 0; j < 10; j++) {
        const bx = side * random(4.1, 7.15);
        const h = random(0.16, 0.68);
        part(
          face,
          cone,
          j % 3 ? 0xa2a840 : 0xe4a932,
          bx,
          y + 0.11,
          z,
          0.09,
          h,
          0.085,
        ).rotation.z = random(-0.62, 0.62);
      }
    }
  }
  // Low ferns, roots and fallen leaves extend through the playable area.
  for (let i = 0; i < 96; i++) {
    const d = random(0, span),
      x = random(-6, 6),
      y = elevation(start + d) - elevation(start);
    const h = random(0.08, 0.32);
    for (let j = -2; j <= 2; j++) {
      part(
        face,
        cone,
        j % 2 ? 0x526f34 : 0xa0b642,
        x + j * h * 0.25,
        y + h * 0.28,
        -d,
        0.054,
        h * 1.42,
        0.055,
      ).rotation.z = -0.58 * j;
    }
    if (i % 6 === 0)
      part(face, ball, 0xffbf32, x, y + h, -d, 0.078, 0.056, 0.078);
  }
  // Fractured, flush slabs break up the loose gravel at the shoulders.
  for (let i = 0; i < 48; i++) {
    const d = random(0, span),
      x = (i % 2 ? 1 : -1) * random(3.3, 6.1);
    const y = elevation(start + d) - elevation(start);
    const slab = part(
      face,
      rock,
      i % 3 ? 0x726753 : 0x89816e,
      x,
      y - 0.029,
      -d,
      random(0.25, 1.07),
      0.061,
      random(0.13, 0.54),
    );
    slab.rotation.set(gradeAt(start + d), random(-0.7, 0.7), 0);
  }
  for (let i = 0; i < 475; i++) {
    const d = random(0, span),
      x = random(-6, 6);
    const y = elevation(start + d) - elevation(start);
    const w = random(0.028, 0.13) * (Math.abs(x) > 4 ? 1.6 : 1);
    part(
      face,
      rock,
      [0x66732f, 0xb2ad52, 0xb57d35, 0x58612f, 0xc59344][i % 5],
      x,
      y,
      -d,
      w,
      0.036,
      w * 1.4,
    ).rotation.x = gradeAt(start + d);
  }
  bake(strip);
  strip.add(floor);
  bake(face);
  face.children[0].castShadow = false;
  return strip;
}
const strips = Array.from({ length: count }, (_, i) => ridge(i));
function descend(travel) {
  strips.forEach((strip, i) => {
    const offset = travel - i * span;
    const z = offset - period * Math.ceil((offset - 40) / period);
    strip.position.set(0, terrainY(z, travel), z);
  });
}
// Uneven stone ribs with a broken snow line on the far summits.
const peaks = group(scene);
function peak(x, z, top, width, snow) {
  const grid = new T.PlaneGeometry(1, 1, 12, 3);
  const pos = grid.attributes.position;
  const lean = random(-0.4, 0.4) * width;
  for (let i = 0; i < 12; i++) {
    const angle = (-tau * i) / 12;
    const rib = random(0.66, 1.22);
    const ice = random(0.14, 0.33),
      foot = random(0.44, 0.61);
    for (const col of i === 0 ? [0, 12] : [i]) {
      for (const [j, v] of [0, ice, foot, 1].entries()) {
        const radius = width * v * rib * (j === 2 ? 1.24 : 1);
        pos.setXYZ(
          13 * j + col,
          lean * (1 - v) + Math.cos(angle) * radius,
          top - (top + 54) * v,
          Math.sin(angle) * radius,
        );
      }
    }
  }
  const geo = grid.toNonIndexed();
  geo.computeVertexNormals();
  geo.clearGroups();
  const granite = new T.MeshLambertMaterial({
    color: snow ? 0x435775 : 0x344b60,
  });
  if (snow) {
    geo.addGroup(0, 72, 0);
    geo.addGroup(72, 144, 1);
  }
  const m = new T.Mesh(
    geo,
    snow ? [new T.MeshLambertMaterial({ color: 0xf8fbff }), granite] : granite,
  );
  m.position.set(x, 0, z);
  peaks.add(m);
}
for (let i = -5; i <= 5; i++) {
  peak(i * 13, -random(63, 77), random(4, 16), random(22, 33), true);
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 6; i++) {
    peak(side * random(26, 36), -i * 12, random(-12, 4), random(13, 23), false);
  }
}
const flecks = new T.InstancedMesh(
  rock,
  new T.MeshBasicMaterial({ color: 0xffdfac }),
  52,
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
      terrainY(z, travel) + 2.2 + Math.cos(i * 3 + time * 0.7) * 2,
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

function barrier(type) {
  const carrier = new T.Group();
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
  } else if (type === "pine") {
    part(root, tube, 0x442e22, 0, 0.94, 0, 0.32, 1.98, 0.32);
    for (let i = 0; i < 3; i++) {
      const w = 1.04 - i * 0.19;
      part(
        root,
        cone,
        [0x153e32, 0x206442, 0x478542][i],
        i * 0.09,
        1.52 + i * 0.62,
        0,
        w,
        1.6,
        w,
      );
    }
    for (let i = -1; i <= 1; i++)
      part(root, rock, 0x576531, i * 0.42, 0.1, 0, 0.36, 0.31, 0.44);
  } else if (type === "pit") {
    part(root, ball, 0x20161b, 0, 0.028, 0, 1.22, 0.063, 0.94);
    part(root, ball, 0x0b1015, 0, 0.057, 0, 0.99, 0.047, 0.71);
    for (let i = 0; i < 18; i++) {
      const a = (tau * i) / 18;
      part(
        root,
        rock,
        i % 3 ? 0x63442c : 0x935e37,
        1.19 * Math.cos(a),
        0.06,
        0.91 * Math.sin(a),
        0.24,
        random(0.13, 0.24),
        0.21,
      );
    }
  } else if (type === "roller") {
    part(root, tube, 0x633221, 0, 0, 0, 0.5, 2.93, 0.5).rotation.x =
      Math.PI / 2;
    for (const sign of [-1, 1]) {
      part(
        root,
        tube,
        0xffbd71,
        0,
        0,
        1.47 * sign,
        0.45,
        0.035,
        0.45,
      ).rotation.x = Math.PI / 2;
      part(
        root,
        tube,
        0xb06835,
        0,
        0,
        1.49 * sign,
        0.26,
        0.038,
        0.26,
      ).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 7; i++) {
      const a = (tau * i) / 7;
      part(
        root,
        tube,
        i % 2 ? 0x9d562b : 0x48291e,
        0.46 * Math.cos(a),
        0.46 * Math.sin(a),
        0,
        0.066,
        2.83,
        0.066,
      ).rotation.x = Math.PI / 2;
    }
  } else if (type === "tree") {
    part(root, tube, 0x533022, 0, 2.35, 0, 0.32, 4.7, 0.32);
    for (let i = 0; i < 4; i++) {
      part(
        root,
        cone,
        i % 2 ? 0x316348 : 0x195444,
        0,
        3.52 + i * 0.41,
        0,
        1.03 - i * 0.19,
        1.34,
        1.03 - i * 0.19,
      );
    }
    for (const sign of [-1, 1])
      part(
        root,
        tube,
        0x66371b,
        0,
        2.12,
        0.42 * sign,
        0.11,
        1.1,
        0.11,
      ).rotation.x = 0.98 * sign;
  } else if (type === "boar") {
    part(root, ball, 0x54342b, 0, 0.79, 0, 0.82, 0.57, 0.5);
    part(root, ball, 0x312331, -0.14, 1.15, 0, 0.57, 0.33, 0.19);
    part(root, ball, 0x764530, 0.61, 0.75, 0, 0.51, 0.49, 0.45);
    part(root, ball, 0xd38364, 1.03, 0.63, 0, 0.18, 0.205, 0.28);
    for (const sign of [-1, 1]) {
      part(
        root,
        cone,
        0x372028,
        0.45,
        1.21,
        0.28 * sign,
        0.17,
        0.44,
        0.14,
      ).rotation.x = 0.53 * sign;
      part(root, ball, cream, 0.87, 0.89, 0.331 * sign, 0.11, 0.112, 0.087);
      part(root, ball, ink, 0.924, 0.893, 0.369 * sign, 0.065, 0.072, 0.06);
      part(root, ball, ink, 1.19, 0.66, 0.105 * sign, 0.023, 0.052, 0.05);
      part(
        root,
        cone,
        cream,
        0.998,
        0.6,
        0.336 * sign,
        0.105,
        0.57,
        0.088,
      ).rotation.z = -0.51;
      for (const end of [-1, 1]) {
        const leg = group(root, 0.47 * end, 0.53, 0.27 * sign);
        part(leg, tube, 0x452621, 0, -0.21, 0, 0.108, 0.42, 0.109);
        part(leg, ball, ink, 0, -0.44, 0, 0.148, 0.11, 0.12);
        bake(leg);
      }
    }
  } else if (type === "fall") {
    part(root, rock, 0x474355, 0, 0, 0, 1.07, 1.07, 0.96);
    part(root, rock, 0x827379, 0.38, 0.44, 0, 0.66, 0.59, 0.77);
  } else {
    part(root, rock, 0x625555, 0, 0.39, 0, 1, 0.97, 0.81);
    part(root, rock, 0x998078, 0.54, 0.2, 0.39, 0.6, 0.54, 0.48);
  }
  bake(root);
  if (type !== "pit")
    shadow(
      carrier,
      log ? 1.72 : type === "roller" ? 0.57 : 1.12,
      type === "roller" ? 1.5 : 0.83,
    );
  return carrier;
}
// Reuse each slot's meshes when its obstacle changes on the next pass.
const templates = new Map();
const obstacles = race.objects.map(() => ({
  root: group(scene),
  models: new Map(),
}));
function selectModel(prop, type) {
  if (prop.type === type) return;
  if (prop.current) prop.current.visible = false;
  if (!prop.models.has(type)) {
    if (!templates.has(type)) templates.set(type, barrier(type));
    const instance = templates.get(type).clone();
    if (type === "fall")
      instance.children[1].material = instance.children[1].material.clone();
    prop.models.set(type, instance);
    prop.root.add(instance);
  }
  prop.type = type;
  prop.current = prop.models.get(type);
  prop.current.visible = true;
  prop.model = prop.current.children[0];
}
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
function tone(hz, end, duration = 0.23, delay = 0) {
  if (!audio || !sound) return;
  const osc = audio.createOscillator(),
    volume = audio.createGain(),
    t = audio.currentTime + delay;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + duration);
  volume.gain.setValueAtTime(0.1, t);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.07);
  osc.connect(volume).connect(audio.destination);
  osc.start(t);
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
camera.position.set(0, 3.12, 4.97);
bunny.root.rotation.y = 0.43;
camera.rotation.order = "YXZ";
camera.rotation.x = -0.42;
pack.forEach((a, i) => {
  a.root.rotation.y = -race.tigers[i].lane * 1.17 * 0.18;
});
obstacles.forEach((o) => (o.root.visible = false));

// One seamless four-bar loop at 150 BPM. The audio clock keeps the beat
// independent of rendering speed, including on slower phones.
let musicBuffer, musicSource, musicGain, bellGain;
let musicTime = 0;
let musicRate = 1;
let musicOffset = 0;
fetch(new URL("./assets/hop.wav", import.meta.url))
  .then((response) => response.arrayBuffer())
  .then(async (data) => {
    if (!window.AudioContext) return;
    const decoder = new OfflineAudioContext(1, 1, 32000);
    const theme = await decoder.decodeAudioData(data);
    // Two tracks on one source keep every bell strike aligned at any speed.
    musicBuffer = decoder.createBuffer(2, theme.length, theme.sampleRate);
    musicBuffer.copyToChannel(theme.getChannelData(0), 0);
    const bells = musicBuffer.getChannelData(1);
    const eighth = theme.length / 32;
    for (const beat of [0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 29, 30]) {
      const start = Math.round(beat * eighth);
      const accent = beat % 8 === 0 ? 0.16 : 0.11;
      for (let i = 0; i < eighth; i++) {
        const t = i / theme.sampleRate;
        const ring = Math.sin(tau * 540 * t) + 0.7 * Math.sin(tau * 800 * t);
        bells[start + i] = accent * Math.min(1, t * 500) * Math.exp(-32 * t) * ring;
      }
    }
    syncMusic();
  })
  .catch((error) => console.warn("Music unavailable", error));

function advanceMusic(now) {
  // Integrate elapsed audio time at the previous speed for pause and mute.
  musicOffset = (musicOffset + (now - musicTime) * musicRate) % musicBuffer.duration;
  musicTime = now;
}

function updateTempo(now = audio?.currentTime) {
  if (!musicSource) return;
  advanceMusic(now);
  musicRate = 1 + Math.min(race.distance / 3000, 0.5);
  musicSource.playbackRate.value = musicRate;
  if (race.distance >= 1000 && bellGain.gain.value === 0)
    bellGain.gain.setTargetAtTime(1, now, 0.01);
}

function syncMusic() {
  if (!audio || !musicBuffer) return;
  const now = audio.currentTime;
  if (!sound || mode !== "running" || race.catcher) {
    if (!musicSource) return;
    advanceMusic(now);
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(0, now, 0.008);
    musicSource.stop(now + 0.05);
    musicSource = null;
    return;
  }
  if (musicSource) return;
  musicSource = audio.createBufferSource();
  musicSource.buffer = musicBuffer;
  musicSource.loop = true;
  musicGain = audio.createGain();
  musicGain.gain.setValueAtTime(0, now);
  musicGain.gain.linearRampToValueAtTime(0.21, now + 0.04);
  const tracks = audio.createChannelSplitter(2);
  musicSource.connect(tracks);
  tracks.connect(musicGain, 0);
  bellGain = audio.createGain();
  bellGain.gain.value = race.distance >= 1000 ? 1 : 0;
  tracks.connect(bellGain, 1);
  bellGain.connect(musicGain);
  musicGain.connect(audio.destination);
  musicTime = now;
  updateTempo(now);
  musicSource.start(now, musicOffset);
}

function play() {
  if (!audio && window.AudioContext) audio = new AudioContext();
  audio?.resume();
  if (mode !== "paused") {
    time = stridePhase = 0;
    score.textContent = "0 m";
    resetChase();
    musicOffset = 0;
  }
  mode = "running";
  syncMusic();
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
  syncMusic();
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
  el("strong").textContent = caught ? "결국 잡혀버렸당.." : "잠시 쉬는 중";
  el("section").classList.toggle("photo", caught);
  el("#actions").hidden = !caught;
  el("#share span").textContent = "공유하기";
  el("footer p").hidden = caught;
  el("#result").textContent = score.textContent;
  start.textContent = caught ? "다시 달리기" : "계속 달리기";
}
start.onclick = play;
pause.onclick = () => stop(false);
el("#sound").onclick = () => {
  sound = !sound;
  syncMusic();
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
  if (el("#actions").contains(e.target)) return;
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    if (!e.repeat && mode !== "running") play();
  } else if (e.code === "Escape" && mode === "running") stop(false);
  else keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
const canvas = el("canvas");
// WebGL discards its back buffer between frames. Redraw the frozen
// pose just before copying it, then include only the result text.
let shareNotice;
el("#share").onclick = async () => {
  if (mode !== "over") return;
  const url = el('meta[property="og:url"]').content;
  const text = `호랑이 7마리를 피해 ${el("#result").textContent} 달렸어! 내 기록에 도전해 봐 🐰`;
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, text, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    const label = el("#share span");
    label.textContent = "링크 복사됨";
    clearTimeout(shareNotice);
    shareNotice = setTimeout(() => (label.textContent = "공유하기"), 2000);
  } catch {
    window.prompt("게임 링크를 복사해 주세요.", url);
  }
};
el("#capture").onclick = () => {
  if (mode !== "over") return;
  const photo = document.createElement("canvas");
  photo.width = canvas.width;
  photo.height = canvas.height;
  const ctx = photo.getContext("2d");
  const w = innerWidth,
    h = innerHeight;
  ctx.scale(photo.width / w, photo.height / h);
  ctx.fillStyle = "#c2e4fa";
  ctx.fillRect(0, 0, w, h);
  renderer.render(scene, camera);
  ctx.drawImage(canvas, 0, 0, w, h);
  const wide = camera.aspect >= 0.8;
  const fade = wide
    ? ctx.createLinearGradient(w * 0.47, 0, w, 0)
    : ctx.createLinearGradient(0, h * 0.36, 0, h * 0.83);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(1, "#260f1ae6");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#241123bc";
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 5;
  for (const node of [el("strong"), el("#result")]) {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    ctx.fillStyle = style.color;
    ctx.fillText(
      node.textContent,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2 + (wide ? 0 : h * 0.09),
    );
  }
  const link = document.createElement("a");
  link.download = "RunnyBunny-" + Math.floor(race.distance) + "m.png";
  link.href = photo.toDataURL("image/png");
  link.click();
};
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
const portraitView = { height: 19.7, distance: 11.9, pitch: -1.005 };
const landscapeView = { height: 17.7, distance: 10.7, pitch: -0.99 };

function resetChase() {
  jaw.removeFromParent();
  race = newRun();
  turnDirection = 0;
  for (const mote of dust) mote.age = 1;
  for (const a of pack) {
    a.tongue.visible = true;
    a.stand = a.reach = a.flop = 0;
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
    selectModel(prop, o.type);
    // Sink props that would get between the lens and the finish photo.
    const inFront = o.z > -0.75 && o.z < 5 && Math.abs(o.x - race.rabbit.x) < 5;
    const sink = inFront ? Math.min(1, race.finishTime * 2.6) : 0;
    prop.root.position.set(o.x, -sink * 4, o.z);
    const model = prop.model;
    if (o.type === "pit") {
      model.scale.x = o.width / 1.13;
    } else if (o.type === "pine") {
      model.rotation.z = 0.11 + o.squash * 0.86 * Math.sin(o.squash * 27);
    } else if (o.type === "tree") {
      prop.root.position.x = o.side * 5.9;
      model.rotation.z = o.angle;
      model.position.y = 0.27;
      prop.current.children[1].position.x = o.x - prop.root.position.x;
      prop.current.children[1].scale.x = o.landed ? 2.44 : 0.65;
    } else if (o.type === "roller") {
      model.position.y = 0.52;
      model.rotation.z = o.angle;
    } else if (o.type === "boar") {
      model.rotation.y = o.side === 1 ? Math.PI : 0;
      model.position.y = 0.06 * Math.sin(time * 29);
      model.children.forEach((leg, i) => {
        if (leg.isGroup)
          leg.rotation.z =
            0.78 * Math.sin(time * 17 + (i === 0 || i === 3 ? 0 : Math.PI));
      });
    } else if (o.type === "fall") {
      model.position.x = o.side * o.lift * 0.88;
      model.position.y = 0.94 + o.lift;
      model.rotation.z = 0.38 * o.lift;
      prop.current.children[1].scale.set(1.12, 1.12, 1);
      prop.current.children[1].material.opacity = Math.max(
        0.17,
        0.58 - o.lift * 0.03,
      );
    } else if (o.type === "cap") {
      const spring = Math.sin(o.squash * 26) * o.squash;
      prop.model.scale.set(1 - spring * 0.6, 1 + spring, 1 - spring * 0.6);
    }
  });
}

// A small dead zone keeps tiny thumb movements from retriggering the swish.
let turnDirection = 0;
function playTurn(move) {
  if (Math.abs(move) < 0.06) turnDirection = 0;
  if (Math.abs(move) < 0.18 || Math.sign(move) === turnDirection) return;
  turnDirection = Math.sign(move);
  rush(0.105, 0.23, 950, turnDirection > 0 ? 4800 : 3900);
}

function mushroomBounce() {
  const t = audio.currentTime;
  const pop = audio.createOscillator();
  const envelope = audio.createGain();
  // Compress, spring up, then wobble back down.
  pop.frequency.setValueAtTime(325, t);
  pop.frequency.exponentialRampToValueAtTime(165, t + 0.035);
  pop.frequency.exponentialRampToValueAtTime(880, t + 0.12);
  pop.frequency.exponentialRampToValueAtTime(570, t + 0.19);
  pop.frequency.exponentialRampToValueAtTime(740, t + 0.28);
  envelope.gain.setValueAtTime(0, t);
  envelope.gain.linearRampToValueAtTime(0.14, t + 0.007);
  envelope.gain.linearRampToValueAtTime(0.09, t + 0.12);
  envelope.gain.exponentialRampToValueAtTime(0.0001, t + 0.33);
  pop.connect(envelope).connect(audio.destination);
  pop.start(t);
  pop.stop(t + 0.34);
}

// Keep contact sounds distinct from the warnings before a hazard lands.
function rabbitImpact(type) {
  switch (type) {
    case "log":
      drum(0.32);
      tone(480, 310, 0.075);
      tone(335, 240, 0.1, 0.078);
      break;
    case "stone":
      drum(0.28);
      rush(0.065, 0.36, 4100, 1200);
      tone(1160, 980, 0.15);
      break;
    case "pine":
      tone(245, 125, 0.12);
      rush(0.29, 0.42, 4900, 850);
      break;
    case "cap":
      mushroomBounce();
      break;
    case "pit":
      tone(810, 90, 0.22);
      rush(0.19, 0.31, 1300, 160);
      break;
    case "roller":
      drum(0.29);
      tone(315, 198, 0.12);
      tone(280, 156, 0.12, 0.065);
      tone(225, 103, 0.16, 0.135);
      break;
    case "boar":
      drum(0.36);
      rush(0.18, 0.45, 610, 270);
      tone(420, 1060, 0.095);
      tone(980, 230, 0.21, 0.085);
      break;
    case "tree":
      rush(0.16, 0.51, 3300, 360);
      tone(690, 185, 0.09);
      tone(412, 95, 0.22, 0.053);
      drum(0.44);
      break;
    case "fall":
      drum(0.52);
      rush(0.32, 0.59, 890, 120);
      tone(1580, 820, 0.08, 0.08);
      tone(1140, 670, 0.1, 0.155);
      break;
  }
}

let lastBoing = 0;
function playHit(effect, obstacle) {
  if (effect === "caught") syncMusic();
  if (effect === "dodge") kickDust(1.8);
  if (!sound || !audio) return;
  switch (effect) {
    case "snort":
      rush(0.33, 0.53, 530, 120);
      tone(143, 69, 0.19);
      break;
    case "crack":
      rush(0.12, 0.65, 2900, 350);
      drum(0.24);
      break;
    case "rumble":
      rush(0.57, 0.74, 360, 86);
      break;
    case "claws":
      rush(0.105, 0.45, 1800, 8400);
      tone(1700, 3500, 0.056);
      break;
    case "dodge":
      tone(650, 1650, 0.14);
      rush(0.2, 0.32, 800, 3200);
      break;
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
    case "impact":
      rabbitImpact(obstacle);
      break;
    case "tigerSpring":
      tone(148, 410, 0.18);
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
  if (!race.catcher) playTurn(move);
  const oldPhase = stridePhase;
  stepRun(race, move, dt, playHit);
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
    camera.position.y = mix(
      camera.position.y,
      2.34 + terrainY(4.73, race.distance),
      focus,
    );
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
      view.pitch +
        (gradeAt(race.distance) + Math.atan(grade)) * 0.18 +
        b.y * 0.034 +
        shake * 0.056 * Math.cos(time * 67),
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
  if (b.pitTime > 0 && !race.catcher)
    bunny.pivot.position.y -= 0.58 * Math.sin((Math.PI * b.pitTime) / 0.16);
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
function kickDust(strength = 1) {
  const p = bunny.root.position;
  for (const mote of dust) {
    mote.age = 0;
    mote.x = p.x + random(-0.19, 0.19);
    mote.z = mode === "intro" ? -0.65 : 0.65;
    mote.dx = random(-2.35, 2.35) * strength;
    mote.dy = random(0.9, 3.1) * strength;
  }
}
function scatter(dt, travel) {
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
      speck.position.y += terrainY(speck.position.z, travel);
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
    // Speed up the whole chase so jumps cover the same ground.
    const dt =
      mode === "running" && !race.catcher ? elapsed * chaseRate : elapsed;
    let remaining = dt;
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
      bunny.root.position.y = 0;
      bound(bunny, stridePhase, 0);
      pack.forEach((a, i) => {
        a.root.position.set(race.tigers[i].lane * 1.17, 0, -2.45 - i * 0.96);
        const phase = time * (9 + race.tigers[i].pulse) + i * 2.5;
        const trip = (time + 1.76 * i) % 5;
        const flight = i % 2 === 0 && trip > 3.94 ? (trip - 3.94) / 1.06 : 0;
        const stumble = 4 * flight * (1 - flight);
        a.pivot.position.y = 0.68 + stumble * 1.73;
        a.pivot.rotation.x = flight * tau;
        a.pivot.rotation.z = stumble * 0.56;
        gallop(a, phase, i === 1 || i === 3 ? 0.86 : 0, 0, stumble);
      });
    } else {
      updateTempo();
      showChase(dt);
      if (!race.catcher) score.textContent = Math.floor(race.distance) + " m";
    }
    const travel = mode === "intro" ? -time * 5.6 : race.distance;
    scatter(dt, travel);
    descend(travel);
    onGround(bunny.root, travel);
    for (const a of pack) onGround(a.root, travel);
    if (mode !== "intro") for (const o of obstacles) onGround(o.root, travel);
    leaves(travel);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
