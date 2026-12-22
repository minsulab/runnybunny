// Metres in a frame following the rabbit. Positive z is behind it.
// Only the rabbit can steer freely. Tigers have to brake before turning.
export const chaseRate = 1.1;
// Warning and attack intervals in real seconds.
const phases = [
  { until: 300, max: 1, interval: 1.5, warning: 0.5 },
  { until: 600, max: 2, interval: 1, warning: 0.4 },
  { until: 1000, max: 2, interval: 0.7, warning: 0.3 },
  { until: Infinity, max: 3, interval: 0.4, warning: 0 },
];
const gravity = 23;
const edge = 5.55;
const between = (min, max) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);
const limit = (v, max) => Math.max(-max, Math.min(max, v));
const approach = (from, to, step) => from + limit(to - from, step);

function body(x, z) {
  return {
    x,
    y: 0,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    pitch: 0,
    roll: 0,
    spin: 0,
    twist: 0,
  };
}

// Signed lane offsets spread the pack. Lead time anticipates the rabbit's
// next turn, while weave and pulse vary the path and rhythm of each chase.
const pack = [
  {
    size: 1.09,
    lane: -1.12,
    pace: 2.45,
    grip: 18,
    lead: 0.04,
    weave: 0.34,
    pulse: 3.2,
    windup: 0.26,
  },
  {
    size: 1.03,
    lane: 1.24,
    pace: 2.24,
    grip: 24,
    lead: 0.21,
    weave: 0.51,
    pulse: 4.1,
    windup: 0.21,
  },
  {
    size: 1.19,
    lane: -2.15,
    pace: 2.87,
    grip: 13,
    lead: -0.06,
    weave: 0.47,
    pulse: 1.9,
    windup: 0.37,
  },
  {
    size: 1.12,
    lane: 2.32,
    pace: 2.68,
    grip: 17,
    lead: 0.32,
    weave: 0.76,
    pulse: 2.3,
    windup: 0.32,
  },
  {
    size: 1.05,
    lane: -1.64,
    pace: 2.32,
    grip: 22,
    lead: 0.15,
    weave: 1.08,
    pulse: 3.6,
    windup: 0.23,
  },
  {
    size: 1.15,
    lane: 1.75,
    pace: 2.54,
    grip: 15,
    lead: 0.08,
    weave: 0.88,
    pulse: 2.7,
    windup: 0.29,
  },
  {
    size: 1.1,
    lane: 0,
    pace: 2.12,
    grip: 20,
    lead: 0.26,
    weave: 0.31,
    pulse: 4.4,
    windup: 0.34,
  },
];

function tiger(profile, i) {
  const side = Math.sign(profile.lane) || sign();
  return {
    ...body(profile.lane * 1.45, 4.35 + i * 0.65),
    ...profile,
    side,
    aim: profile.lead + between(-0.035, 0.035),
    phase: between(0, Math.PI * 2),
    state: "chase",
    timer: 0,
    grace: 2.38 + i * 0.22 + between(0, 0.54),
    yaw: 0,
  };
}

const props = {
  log: { width: 1.58, height: 0.74 },
  stone: { width: 0.94, height: 1.14 },
  cap: { width: 1.04, height: 0.82 },
  pine: { width: 0.59, height: 2.6 },
  pit: { width: 1.58, height: 0.16, depth: 0.83 },
  roller: { width: 0.5, height: 0.95, depth: 1.44 },
  boar: { width: 1.16, height: 1.21 },
  tree: { width: 2.34, height: 0.82 },
  fall: { width: 0.95, height: 1.68, depth: 0.87 },
};
function obstacle(type, x, z) {
  const side = type === "fall" && x ? Math.sign(x) : sign();
  return {
    type,
    depth: 0.54,
    ...props[type],
    x,
    z,
    side,
    target: x,
    squash: 0,
    hit: false,
    angle: 0,
    lift: 0,
    landed: false,
    alerted: false,
  };
}

// The next obstacle may already be visible before a distance milestone.
// Select it using its position on the mountain, not the current score.
const sections = [
  ["stone", "log", "cap"],
  ["pit", "log", "stone", "cap", "pit", "pine"],
  ["roller", "stone", "pit", "cap", "roller", "pine"],
  ["boar", "pit", "log", "roller", "pine", "cap"],
  ["tree", "roller", "cap", "boar", "pine", "pit"],
];
function nextObstacle(run, last) {
  // Fill the opposite side of the same row without advancing the section.
  if (run.companion) {
    const type = run.companion;
    run.companion = null;
    return obstacle(type, last.x < 0 ? 4.1 : -4.1, last.z);
  }
  const distance = run.distance - last.z;
  let gap = between(9, 13);
  const boundary = (Math.floor((distance + 1e-6) / 100) + 1) * 100;
  if (distance + gap > boundary - 8) gap = boundary - distance;
  const at = distance + gap;
  const stage = Math.floor((at + 1e-6) / 100);
  if (stage !== run.section) {
    run.section = stage;
    run.slot = 0;
  }
  const slot = run.slot++;
  let type;
  if (stage >= 10 && slot < 3) {
    type = "fall";
    if (slot > 0) gap = 6;
  } else if (stage < sections.length) {
    const sequence = sections[stage];
    type = sequence[slot % sequence.length];
  } else {
    const options = sections[4]
      .concat("log", "stone")
      .filter((t) => t !== last.type);
    type = options[Math.floor(Math.random() * options.length)];
  }
  const x =
    type === "fall"
      ? (slot - 1) * 3.55
      : type === "boar"
        ? between(-2.6, 2.6)
        : between(-4.6, 4.6);
  if (stage > 0 && ["log", "stone", "pine", "cap", "pit"].includes(type)) {
    if (++run.staticRows % 3 === 0) {
      const choices = ["stone", "pine", "log", "cap"].filter(
        (other) => other !== type && (other !== "log" || Math.abs(x) > 1.5),
      );
      run.companion = choices[Math.floor(Math.random() * choices.length)];
    }
  }
  return obstacle(type, x, last.z - gap);
}

function animateObstacle(o, sound) {
  const progress = Math.min(1, Math.max(0, 1 + o.z / 18));
  if (o.type === "roller" || o.type === "boar") {
    const speed = o.type === "boar" ? 0.57 : 0.34;
    o.x = limit(o.target - o.side * o.z * speed, 11);
    if (o.type === "boar" && Math.abs(o.x) < 7.8 && !o.alerted) {
      sound("snort");
      o.alerted = true;
    }
    o.angle = -o.x / 0.5;
  } else if (o.type === "tree") {
    if (progress > 0 && !o.alerted) {
      sound("crack");
      o.alerted = true;
    }
    const swing = Math.min(1, progress * 1.6);
    o.angle = (o.side * swing * swing * Math.PI) / 2;
    o.x = o.side * (5.9 - Math.sin(Math.abs(o.angle)) * 2.34);
    if (swing === 1 && !o.landed) {
      o.landed = true;
      sound("thud");
    }
  } else if (o.type === "fall") {
    if (progress > 0 && !o.alerted) {
      sound("rumble");
      o.alerted = true;
    }
    o.lift = 14 * Math.max(0, 1 - (progress * 1.25) ** 2);
    if (!o.lift && !o.landed) {
      o.landed = true;
      sound("bump");
    }
  }
}

export function newRun() {
  const objects = [
    obstacle("log", -2.48, -12),
    obstacle("cap", 0.58, -23),
    obstacle("pine", -3.5, -32),
    obstacle("log", 2.12, -43),
    obstacle("pine", -2.6, -53),
    obstacle("cap", 2.86, -61),
    obstacle("log", between(-4, 4), -73),
    obstacle("stone", between(-4, 4), -81),
    obstacle("stone", -3.88, -43),
    obstacle("pine", -3.9, -61),
    obstacle("pine", 3.88, -34),
    obstacle("stone", 3.92, -56),
  ];
  return {
    rabbit: { ...body(0, 0), pitTime: 0 },
    tigers: pack.map(tiger),
    objects,
    section: 0,
    staticRows: 0,
    companion: null,
    slot: 0,
    distance: 0,
    time: 0,
    speed: 12,
    slow: 0,
    boost: 0,
    smash: 0,
    dodge: 0,
    nextAttack: 0,
    slowFactor: 0,
    protectedUntil: 0,
    catcher: null,
    finishTime: 0,
  };
}

// A ballistic arc can end in several diminishing skips along the ground.
function fly(b, dt) {
  b.y += b.vy * dt - 0.5 * gravity * dt * dt;
  b.vy -= gravity * dt;
  b.pitch += b.spin * dt;
  b.roll += b.twist * dt;
  if (b.y > 0) return false;
  b.y = 0;
  if (b.vy < -5) {
    b.vy *= -0.32;
    b.twist *= -0.6;
    b.spin *= 0.65;
  } else b.vy = 0;
  return true;
}
function straighten(b, dt) {
  b.pitch = approach(
    Math.atan2(Math.sin(b.pitch), Math.cos(b.pitch)),
    0,
    dt * 13,
  );
  b.roll = approach(Math.atan2(Math.sin(b.roll), Math.cos(b.roll)), 0, dt * 13);
}

function trip(run, t, side, lift, sound) {
  t.state = "tumble";
  t.timer = 0;
  t.vy = lift;
  t.vx = side * between(2.4, 5.4) + t.vx * 0.28;
  t.vz = between(-3.8, 1.5);
  t.spin = between(6, 13);
  t.twist = side * between(4, 9);
  t.grace = 0.19;
  sound("trip");
}

function applySlow(run, duration, factor) {
  if (run.time < run.protectedUntil) return;
  run.protectedUntil = run.time + 0.6 * chaseRate;
  run.slow = duration;
  run.slowFactor = factor;
}

function bounceRabbit(run, o, sound) {
  const b = run.rabbit;
  if (o.type === "pit") {
    applySlow(run, 0.83, 0.8);
    run.boost = 0;
    b.pitTime = 0.16;
    b.vy = b.y = 0;
    sound("bump");
    return;
  }
  const spring = o.type === "cap";
  const direction = Math.sign(b.x - o.x) || sign();
  b.vy = spring ? 14.1 : o.type === "log" ? 8.3 : 9.8;
  b.vx += direction * (spring ? 1.5 : 5);
  if (o.type === "boar" || o.type === "roller") {
    b.vx = -o.side * 11;
    b.vy = o.type === "boar" ? 11 : 9;
  }
  b.spin = spring ? 9.2 : between(-6, 4);
  b.twist = direction * (spring ? 4.9 : between(5, 9));
  if (spring) run.slow = 0;
  else applySlow(run, 0.62, 0.7);
  run.boost = spring ? 0.85 : 0;
  run.smash = 0.22;
  sound(spring ? "spring" : "bump");
}

function touches(o, b, radius) {
  return (
    ((o.type !== "tree" && o.type !== "fall") || o.landed) &&
    b.y < o.height &&
    Math.abs(b.z - o.z) < o.depth + radius &&
    Math.abs(b.x - o.x) < o.width + radius
  );
}

function moveProps(run, travel, dt, sound) {
  // Advance every slot before looking up the farthest obstacle.
  for (const o of run.objects) o.z += travel;
  for (const o of run.objects) {
    o.squash = Math.max(0, o.squash - dt);
    if (o.z > 15) {
      const last = run.objects.reduce((a, b) => (a.z < b.z ? a : b));
      Object.assign(o, nextObstacle(run, last));
    }
    animateObstacle(o, sound);
    if (!o.hit && touches(o, run.rabbit, 0.17)) {
      o.hit = true;
      o.squash = 0.4;
      bounceRabbit(run, o, sound);
    }
  }
}

function sprint(run, t, dt, sound) {
  const b = run.rabbit;
  const urgency = Math.min(1, run.distance / 475);
  const sway = Math.sin(run.time * t.pulse + t.phase);
  const aim =
    b.x +
    limit(b.vx * t.aim, 1.45) +
    t.lane * (t.z > 3 ? 1.12 : 0.88) +
    sway * t.weave;
  const dx = aim - t.x;
  t.vx = approach(t.vx, limit(dx * 4, 8.45), t.grip * dt);
  t.yaw = approach(t.yaw, -t.vx * 0.09, dt * 4.2);
  const catchup = Math.max(0, t.z - 5) * 1.16;
  const loss = Math.min(1.95, Math.abs(dx) * 0.48 + t.vx * t.vx * 0.015);
  // Ramp only the pack's closing speed. At 1.1x the opening pace
  // averages (12 + 0.30 * 2.46) * 1.1 = 14.0 m/s.
  const ramp = 0.3 + 0.7 * Math.min(1, run.distance / 200);
  const speed = ramp * (t.pace + catchup + sway * 0.81) + urgency * 2.3 - loss;
  t.vz = approach(t.vz, Math.max(-8, -speed) + run.speed - run.cruise, dt * 14);

  // The front paws come up before takeoff. Momentum fixes the direction
  // of the dive, even when the target turns or launches into the air.
  if (
    run.time >= run.nextAttack &&
    run.time > 2.35 &&
    t.z > 1 &&
    t.z < 3.15 + urgency * 0.62 &&
    t.grace <= 0 &&
    Math.abs(t.x - b.x) < 2.68
  ) {
    const phase = phases.find((p) => run.distance < p.until);
    const active = run.tigers.filter(
      (other) => other.state === "reach" || other.state === "dive",
    );
    if (active.length >= phase.max) return;
    run.nextAttack = run.time + phase.interval * chaseRate;
    t.state = "reach";
    t.clawLead = phase.warning ? 0.29 : 0.16;
    t.timer = phase.warning
      ? (phase.warning + 0.15 * ((t.windup - 0.21) / 0.16)) * chaseRate
      : t.windup + between(-0.03, 0.04);
    t.vz = -0.55;
    t.vx *= 0.54;
    t.yaw = Math.atan2(t.x - b.x, Math.max(1, t.z));
    sound("gasp");
  } else if (t.z < 1.52) {
    t.vz = 2.25;
  }
}

function dive(run, t, dt, sound) {
  const b = run.rabbit;
  if (t.state === "reach") {
    if (t.timer <= 0) {
      const duration = between(0.32, 0.44);
      t.state = "dive";
      t.vx = limit(
        (t.targetX - t.x) / duration +
          t.vx * 0.29 +
          between(-0.55, 0.55),
        9.5,
      );
      t.vz = -(t.z + 0.21) / duration;
      t.vy = between(3.5, 5);
      t.yaw = Math.atan2(-t.vx, -t.vz);
      t.timer = 0;
    }
    return;
  }
  t.y = Math.max(0, t.y + t.vy * dt);
  t.vy -= gravity * dt;
  if (
    t.z < 0.88 &&
    t.z > -0.42 &&
    Math.abs(t.x - b.x) < 0.17 + 0.54 * t.size &&
    b.y < t.y + 0.76
  ) {
    run.catcher = t;
    run.finishTime = 0;
    b.vy = 5.2;
    b.vx = t.vx * 0.45;
    b.twist = sign() * 6;
    b.spin = 8;
    run.side = b.x > 0 ? -1 : 1;
    sound("caught");
  } else if (t.y === 0 && t.vy < 0) {
    if (Math.abs(t.x - b.x) < 1.6 && Math.abs(t.z) < 1.6) {
      run.dodge = 0.8 * chaseRate;
      sound("dodge");
    }
    trip(run, t, Math.sign(t.vx) || sign(), between(3.3, 7.8), sound);
    t.vz = -between(3.2, 6.5);
  }
}

function tumble(t, dt, sound) {
  if (fly(t, dt)) {
    if (t.vy > 0) sound("thud");
    else {
      t.state = "skid";
      t.timer = between(0.23, 0.49) * (t.obstacleTrip ? 1.2 : 1);
      t.obstacleTrip = false;
    }
  }
  t.vz += dt * 7.7;
  t.yaw += t.twist * dt * 0.46;
  t.vx *= Math.exp(-dt * 0.9);
}
function slide(t, dt) {
  t.vz = approach(t.vz, 10, dt * 20);
  t.vx *= Math.exp(-dt * 6);
  if (t.timer < 0.2) {
    straighten(t, dt);
    t.yaw = approach(Math.atan2(Math.sin(t.yaw), Math.cos(t.yaw)), 0, dt * 16);
  }
  if (t.timer <= 0) {
    t.pitch = t.roll = t.yaw = 0;
    t.state = "chase";
    t.grace = 0.42;
    t.vz = 0;
  }
}

function moveTiger(run, t, dt, sound) {
  const previous = t.timer;
  t.timer -= dt;
  if (t.state === "reach" && previous > t.clawLead && t.timer <= t.clawLead) {
    // Commit to the attack direction when the claws appear.
    t.targetX = run.rabbit.x + run.rabbit.vx * t.aim;
    sound("claws");
  }
  t.grace -= dt;
  if (t.state === "stuck") {
    t.z += run.speed * dt;
    t.pitch = 1.55;
    t.roll = 0.3 * Math.sin(run.time * 24);
    if (t.timer <= 0) trip(run, t, t.side, 5, sound);
    return;
  }
  switch (t.state) {
    case "tumble":
      tumble(t, dt, sound);
      break;
    case "skid":
      slide(t, dt);
      break;
    case "chase":
      sprint(run, t, dt, sound);
      break;
    default:
      dive(run, t, dt, sound);
  }
  if (run.catcher) return;
  t.x += t.vx * dt;
  t.z = Math.min(11, t.z + t.vz * dt);
  if (Math.abs(t.x) > edge + 0.38) {
    t.x = limit(t.x, edge + 0.38);
    if (t.state === "dive" || (t.state === "chase" && Math.abs(t.vx) > 5.9)) {
      trip(run, t, -Math.sign(t.x), 8, sound);
    } else t.vx *= -0.7;
  }
  if (t.state === "tumble" || t.state === "skid") return;
  for (const o of run.objects) {
    if (!touches(o, t, 0.35 * t.size)) continue;
    t.obstacleTrip = true;
    if (o.type === "pit") {
      t.state = "stuck";
      t.timer = 0.43 * 1.2;
      t.vx = t.vy = t.vz = t.y = 0;
      t.z = o.z;
      sound("thud");
      break;
    }
    if (o.type === "boar" || o.type === "roller") {
      trip(run, t, -o.side, o.type === "boar" ? 12 : 9, sound);
      t.vx = -o.side * 8;
      break;
    }
    const spring = o.type === "cap";
    // Logs throw runners to the flanks, away from the rabbit's line.
    const side =
      o.type === "log" ? Math.sign(t.x - run.rabbit.x) : Math.sign(t.x - o.x);
    trip(run, t, side || t.side, spring ? 14.3 : between(7.1, 11.4), sound);
    o.squash = 0.4;
    if (spring) sound("tigerSpring");
    break;
  }
}

// Separate jostling runners. A lunging or tumbling body can bowl over
// another runner, which can in turn knock out the next one in the pack.
function collide(run, a, b, sound) {
  if (a.state === "stuck" || b.state === "stuck") return;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const spacing = 0.56 * (a.size + b.size);
  if (
    Math.abs(dx) > spacing ||
    Math.abs(dz) > spacing ||
    Math.abs(a.y - b.y) > 0.95
  )
    return;
  const distance = Math.hypot(dx, dz);
  if (distance >= spacing || distance === 0) return;
  const nx = dx / distance,
    nz = dz / distance;
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  const push = (spacing - distance) * 0.5;
  a.x -= nx * push;
  a.z -= nz * push;
  b.x += nx * push;
  b.z += nz * push;
  if (closing <= 0) return;
  const impulse = closing * 0.66;
  a.vx -= nx * impulse;
  b.vx += nx * impulse;
  a.vz -= nz * impulse;
  b.vz += nz * impulse;
  const hit =
    closing > 7.6 ||
    ((a.state !== "chase" || b.state !== "chase") && closing > 3.1);
  if (!hit) return;
  const side = Math.sign(dx) || sign();
  if (a.grace <= 0 && a.state !== "tumble" && a.state !== "skid")
    trip(run, a, -side, between(6, 9.6), sound);
  if (b.grace <= 0 && b.state !== "tumble" && b.state !== "skid")
    trip(run, b, side, between(6, 9.6), sound);
}

function pileup(run, dt, sound) {
  run.finishTime += dt;
  const b = run.rabbit,
    t = run.catcher;
  if (b.y > 0 || b.vy > 0) fly(b, dt);
  b.x = limit(b.x + b.vx * dt, edge);
  b.vx *= Math.exp(-dt * 3);
  t.y = b.y;
  // After the roll they sit bolt upright for the finish photo.
  if (run.finishTime > 0.51) {
    straighten(b, dt);
    const yaw = run.side * 0.61;
    t.yaw +=
      Math.atan2(
        Math.sin(yaw - Math.PI - t.yaw),
        Math.cos(yaw - Math.PI - t.yaw),
      ) * Math.min(1, dt * 16);
    t.x = approach(t.x, b.x - 0.67 * Math.sin(yaw), dt * 5);
    t.z = approach(t.z, -0.67 * Math.cos(yaw), dt * 5);
  } else {
    t.yaw += dt * 3;
    t.x = b.x + 0.59 * Math.sin(b.roll);
    t.z = 0.64 * Math.cos(b.pitch);
  }
  t.pitch = b.pitch;
  t.roll = b.roll;
  for (const other of run.tigers) {
    if (other === t) continue;
    if (other.state === "tumble") tumble(other, dt, sound);
    else if (other.state !== "skid" && other.z < 1.6)
      trip(run, other, Math.sign(other.x - b.x) || sign(), 8, sound);
    other.z +=
      other.state === "chase" || other.state === "reach"
        ? -dt * 6
        : other.vz * dt;
    other.x += other.vx * dt;
  }
}

export function stepRun(run, move, dt, sound) {
  run.time += dt;
  if (run.catcher) {
    pileup(run, dt, sound);
    return;
  }
  const b = run.rabbit;
  run.cruise = 12 + Math.min(6, run.distance / 98);
  run.slow = Math.max(0, run.slow - dt);
  run.boost = Math.max(0, run.boost - dt);
  run.smash = Math.max(0, run.smash - dt);
  const bonus = run.dodge > 0 ? run.cruise * 0.15 : 0;
  run.dodge = Math.max(0, run.dodge - dt);
  run.speed = run.cruise + bonus + run.boost * 4 - run.slow * 6 * run.slowFactor;
  const travel = run.speed * dt;
  run.distance += travel;
  if (b.pitTime > 0) {
    b.pitTime = Math.max(0, b.pitTime - dt);
    if (!b.pitTime) {
      b.vy = 6;
      b.spin = 10;
      b.twist = 0;
      sound("thud");
    }
  } else if (b.y > 0 || b.vy > 0) {
    if (fly(b, dt)) sound("thud");
  } else straighten(b, dt);
  b.vx = approach(b.vx, move * 9.7, (b.y > 0.1 ? 25 : 65) * dt);
  b.x = limit(b.x + b.vx * dt, edge);
  if (Math.abs(b.x) >= edge) b.vx *= -0.21;
  moveProps(run, travel, dt, sound);
  for (const t of run.tigers) {
    moveTiger(run, t, dt, sound);
    if (run.catcher) return;
  }
  for (let i = 0; i < run.tigers.length; i++)
    for (let j = i + 1; j < run.tigers.length; j++)
      collide(run, run.tigers[i], run.tigers[j], sound);
}
