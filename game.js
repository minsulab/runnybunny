import * as T from "./assets/three.js";
const el = (s) => document.querySelector(s);
const renderer = new T.WebGLRenderer({
  canvas: el("canvas"),
  antialias: true,
  alpha: true,
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 110);
scene.fog = new T.Fog(0xc3f2ef, 14, 64);
scene.add(new T.HemisphereLight(0xfffaff, 0xffe6cd, 1.85));
const sun = new T.DirectionalLight(0xfff4d6, 2);
sun.position.set(-5, 10, 6);
scene.add(sun);
const ball = new T.SphereGeometry(1, 14, 10),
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
  g.add(new T.Mesh(T.mergeGeometries(shapes), paint));
  return g;
}
const white = 0xfff9eb,
  dark = 0x281c29,
  pink = 0xff7892,
  orange = 0xff8015;
const shade = new T.MeshBasicMaterial({
  color: 0x254119,
  opacity: 0.24,
  transparent: true,
  depthWrite: false,
});
const disk = new T.CircleGeometry(1, 24);
function shadow(g, w, d) {
  const m = new T.Mesh(disk, shade);
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  m.position.y = 0.015;
  g.add(m);
}
function animal(tiger) {
  const root = group(scene),
    body = group(root),
    head = group(body, 0, tiger ? 0.85 : 1, tiger ? 0.57 : 0.12);
  const fur = tiger ? orange : white;
  const legs = [],
    ears = [];
  shadow(root, tiger ? 0.77 : 0.48, tiger ? 1 : 0.42);
  part(
    body,
    ball,
    fur,
    0,
    0.55,
    0,
    tiger ? 0.53 : 0.4,
    0.44,
    tiger ? 0.92 : 0.38,
  );
  part(head, ball, fur, 0, 0, 0, 0.55, 0.48, 0.46);
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.3, 0.3, 0);
    ears.push(ear);
    if (tiger) {
      part(ear, ball, dark, s * 0.085, 0.052, 0, 0.17, 0.17, 0.1);
      part(ear, ball, 0xffb153, s * 0.085, 0.052, 0.04, 0.14, 0.14, 0.08);
      for (let i = -1; i <= 1; i++) {
        part(
          body,
          ball,
          dark,
          s * 0.4,
          0.69,
          i * 0.34,
          0.12,
          0.26,
          0.065,
        ).rotation.z = s * 0.42;
        part(
          head,
          ball,
          dark,
          s * 0.452,
          i * 0.12,
          0.176,
          0.084,
          0.034,
          0.124,
        ).rotation.y = s * 0.68;
      }
      part(head, ball, dark, s * 0.147, 0.37, 0.22, 0.048, 0.102, 0.095);
      part(head, ball, white, s * 0.126, -0.14, 0.41, 0.165, 0.116, 0.11);
    } else {
      part(ear, ball, white, 0, 0.29, 0, 0.14, 0.42, 0.115);
      part(ear, ball, pink, 0, 0.31, 0.058, 0.09, 0.329, 0.076);
      part(head, ball, 0xff9cae, s * 0.334, -0.104, 0.364, 0.085, 0.046, 0.024);
    }
    bake(ear);
    part(head, ball, dark, s * 0.207, 0.018, 0.424, 0.053, 0.081, 0.038);
    part(head, ball, 0xffffff, s * 0.195, 0.05, 0.456, 0.016, 0.021, 0.009);
    if (tiger)
      part(
        head,
        ball,
        dark,
        s * 0.226,
        0.141,
        0.409,
        0.131,
        0.035,
        0.025,
      ).rotation.z = s * 0.42;
    else
      part(
        head,
        ball,
        dark,
        s * 0.039,
        -0.119,
        0.448,
        0.047,
        0.012,
        0.012,
      ).rotation.z = s * 0.52;
    for (const end of [-1, 1]) {
      const leg = group(
        body,
        s * (tiger ? 0.32 : 0.273),
        tiger ? 0.56 : end === 1 ? 0.69 : 0.35,
        end * (tiger ? 0.52 : 0.18),
      );
      part(leg, ball, fur, 0, -0.13, 0, 0.14, 0.237, 0.147);
      part(leg, ball, white, 0, -0.307, 0.076, 0.145, 0.133, 0.186);
      legs.push(bake(leg));
    }
  }
  part(
    head,
    ball,
    tiger ? dark : 0xe85770,
    0,
    -0.075,
    tiger ? 0.516 : 0.464,
    0.071,
    0.046,
    0.035,
  );
  if (tiger) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        part(
          body,
          ball,
          dark,
          s * 0.225,
          0.944 - j * 0.018,
          0.2 - j * 0.29,
          0.202,
          0.034,
          0.05,
        ).rotation.z = -s * 0.37;
    }
    part(head, ball, dark, 0, 0.346, 0.24, 0.043, 0.128, 0.111);
    for (let i = 0; i < 9; i++)
      part(
        body,
        ball,
        i % 3 === 2 ? dark : orange,
        0.22 * Math.sin(i * 0.45),
        0.63 + 0.087 * i,
        -0.8 - i * 0.072,
        0.086,
        0.11,
        0.109,
      );
  } else {
    part(body, ball, white, 0, 0.46, -0.395, 0.195, 0.188, 0.18);
    part(body, tube, 0xef3435, 0, 0.699, 0, 0.422, 0.16, 0.395);
    part(
      body,
      box,
      0xf33d2f,
      -0.43,
      0.66,
      -0.34,
      0.19,
      0.085,
      0.65,
    ).rotation.y = 0.48;
  }
  bake(head);
  bake(body);
  return { root, body, legs, ears, tiger };
}
const bunny = animal(false),
  pack = Array.from({ length: 5 }, () => animal(true));
function stride(a, phase) {
  a.body.position.y =
    0.045 + Math.abs(Math.sin(phase)) * (a.tiger ? 0.13 : 0.225);
  a.legs.forEach(
    (leg, i) =>
      (leg.rotation.x =
        Math.sin(phase + (i % 2) * Math.PI + Math.floor(i / 2) * 0.6) * 0.91),
  );
  a.ears.forEach((ear, i) => {
    ear.rotation.z = (i ? -1 : 1) * (0.26 + 0.11 * Math.sin(phase + i));
    ear.rotation.x = -0.12 + 0.17 * Math.cos(phase);
  });
}
const field = group(scene);
part(field, box, 0x90d348, 0, -0.11, -28, 125, 0.22, 90);
const random = (a, b) => a + Math.random() * (b - a);
for (let i = 0; i < 28; i++) {
  part(
    field,
    rock,
    i % 2 ? 0x4db98b : 0x5bc2ab,
    random(-54, 54),
    0,
    random(-53, -33),
    random(5, 14),
    random(5, 14),
    10,
  );
}
for (let i = 0; i < 19; i++) {
  const x = random(-44, 44),
    y = random(5, 15);
  for (let j = -1; j <= 1; j++)
    part(field, rock, 0xffffff, x + j * 2, y, -32, 2.7, j ? 1 : 1.8, 2);
}
bake(field);
function scenery() {
  const strip = group(scene);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -i * 3,
        x = s * random(7.2, 9),
        h = random(3, 7);
      part(strip, tube, 0x92552d, x, h * 0.24, z, 0.29, h * 0.5, 0.29);
      for (let j = 0; j < 3; j++)
        part(
          strip,
          cone,
          [0x137554, 0x239950, 0x55b83e][j],
          x,
          h * (0.48 + j * 0.194),
          z,
          1.9 - j * 0.33,
          h * 0.52,
          1.9 - j * 0.33,
        );
      part(
        strip,
        rock,
        i % 2 ? 0x60b932 : 0x39993d,
        s * random(6.45, 7.2),
        0.38,
        z,
        1.25,
        random(0.65, 1.45),
        1.6,
      );
    }
    for (let i = 0; i < 48; i++) {
      const x = s * random(2.35, 5.6),
        z = random(-24, 0);
      for (let j = -1; j <= 1; j++)
        part(
          strip,
          cone,
          0x62b131,
          x + j * 0.058,
          0.11,
          z,
          0.055,
          0.32,
          0.065,
        ).rotation.z = -j * 0.5;
      if (i % 2 === 0) {
        const color = [0xfffdf5, 0xffb515, 0xff7390][i % 3];
        for (let j = 0; j < 5; j++)
          part(
            strip,
            rock,
            color,
            x + 0.09 * Math.cos(j * 1.257),
            0.26 + 0.09 * Math.sin(j * 1.257),
            z,
            0.068,
            0.068,
            0.06,
          );
        part(strip, rock, 0xffb917, x, 0.26, z + 0.04, 0.06, 0.06, 0.06);
      }
    }
  }
  for (let i = 0; i < 220; i++)
    part(
      strip,
      box,
      i % 2 ? 0x82c83d : 0xa7db56,
      random(-6, 6),
      0,
      random(-24, 0),
      random(0.07, 0.38),
      0.012,
      random(0.04, 0.14),
    );
  return bake(strip);
}
const strip = scenery();
const strips = [strip, strip.clone(), strip.clone()];
scene.add(...strips);
function barrier(log) {
  const root = group(scene);
  if (log) {
    part(root, tube, 0x924823, 0, 0.41, 0, 0.416, 3, 0.416).rotation.z =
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
    part(root, rock, 0x788599, 0, 0.39, 0, 1, 0.97, 0.81);
    part(root, rock, 0xadb6be, 0.54, 0.2, 0.39, 0.6, 0.54, 0.48);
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = aspect;
  camera.fov = mode === "intro" ? 48 : aspect < 0.8 ? 68 : 54;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
camera.position.set(0, 1.72, 6.45);
camera.rotation.x = -0.064;
pack.forEach((a, i) => {
  a.root.position.set(
    [-1.26, 1.26, -2.64, 2.64, 0][i],
    0,
    [-1.55, -1.8, -3, -3.4, -5][i],
  );
  a.root.rotation.y = -a.root.position.x * 0.18;
});
obstacles.forEach((o) => (o.root.visible = false));
function place(o, z, x = random(-4, 4)) {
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
    pack.forEach((a, i) => {
      a.root.position.set(
        (i - 2) * 1.36,
        0,
        3.05 + [1.9, 0.23, 1.32, 0, 1.6][i],
      );
      a.root.rotation.set(0, Math.PI, 0);
      a.fall = 0;
    });
    obstacles.forEach((o, i) =>
      place(o, -22 - i * 13, i === 0 ? 0 : undefined),
    );
  }
  mode = "running";
  resize();
  el("main").hidden = true;
  pause.hidden = score.hidden = false;
  tone(420, 920);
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
    best = Math.max(best, Math.floor(distance));
    el("#best").textContent = best + " m";
    try {
      localStorage.bunnyBest = best;
    } catch {}
    tone(370, 64);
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
  steer = clamp((e.clientX - drag.x) / 46, 1);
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
function run(dt) {
  const move =
    steer ||
    Number(keys.has("ArrowRight") || keys.has("KeyD")) -
      Number(keys.has("ArrowLeft") || keys.has("KeyA"));
  const p = bunny.root.position;
  p.x = clamp(p.x + move * dt * 7.5, 4.6);
  bunny.root.rotation.y = Math.PI - 0.55 * move;
  camera.position.set(p.x * 0.86, 6.3, 8.1);
  camera.rotation.x = -0.535;
  const speed = 9 + Math.min(6, distance / 110);
  slow = Math.max(0, slow - dt);
  const advance = dt * speed * (slow > 0 ? 0.51 : 1);
  distance += advance;
  score.textContent = Math.floor(distance) + " m";
  for (const o of obstacles) {
    o.root.position.z += advance;
    if (o.root.position.z > 13) place(o, o.root.position.z - 78);
    if (slow === 0 && hits(o, p, 0.22)) {
      slow = 0.46;
      tone(160, 46);
    }
  }
  bunny.body.rotation.z = slow ? Math.sin(time * 28) * 0.32 : 0;
  for (const [i, a] of pack.entries()) {
    const t = a.root.position;
    if (a.fall > 0) {
      a.fall = Math.max(0, a.fall - dt);
      t.z += advance * 0.36;
      t.y = Math.sin(a.fall * Math.PI) * 1.46;
      a.root.rotation.x = a.fall * Math.PI * 2;
      continue;
    }
    const offset = (i - 2) * Math.min(1.45, t.z * 0.39);
    const dx = clamp(p.x + offset, 5.1) - t.x;
    const lateral = clamp(dx * 2.3, 4 + i * 0.34);
    t.x += lateral * dt;
    a.root.rotation.y = Math.PI - lateral * 0.11;
    // A sharp turn costs the pack ground. Recover gradually after a tumble.
    const gain =
      0.47 +
      distance * 0.0016 +
      0.28 * Math.sin(time * 2 + i) +
      Math.max(0, t.z - 3 - [1.6, 0.23, 1.2, 0, 1.4][i]) * 1.1;
    t.z = Math.min(
      6,
      t.z + advance - dt * (speed + gain - Math.min(2.5, Math.abs(dx) * 1.5)),
    );
    if (obstacles.some((o) => hits(o, t, 0.32))) {
      a.fall = 1;
      tone(220, 72);
    } else if (Math.hypot(t.x - p.x, t.z) < 1.06) {
      stop(true);
      return;
    }
    if (t.z < 0.5) t.z = 0.5;
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  if (mode === "intro" || mode === "running") {
    time += dt;
    if (mode === "running") run(dt);
    stride(bunny, time * 10);
    pack.forEach((a, i) => stride(a, time * 11 + i));
    const travel = mode === "intro" ? -time * 4 : distance;
    strips.forEach(
      (g, i) => (g.position.z = (((travel % 24) + 24) % 24) + 8 - i * 24),
    );
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
