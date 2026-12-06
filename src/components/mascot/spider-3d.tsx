"use client";

// three.js objects (groups, materials) and the control bridge are mutated imperatively inside
// effects and the render loop by design; the immutability rule does not apply to that style.
/* eslint-disable react-hooks/immutability */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
import type { HeroMood } from "./spider-2d";

export type Trick3D =
  | "wave"
  | "look"
  | "hop"
  | "flip"
  | "crouch"
  | "shoot"
  | "tingle"
  | "crush"
  | "jump"
  | "land";
export type Gait = "idle" | "walk" | "swing";

/** Imperative bridge between the DOM mascot (position, drag, tour) and the 3D scene. */
export type SpiderControl = {
  gait: Gait;
  /** Travel direction: 1 right, -1 left, 0 facing the visitor. */
  heading: -1 | 0 | 1;
  held: boolean;
  /** Sleep hanging upside-down from a web. */
  hang: boolean;
  /** Sipping a can while the page scrolls. */
  drinking: boolean;
  /** Cola left in the can, 1 full to 0 empty. */
  canLevel: number;
  /** Which way the tingle dodge goes: -1 left, 1 right. */
  dodge: -1 | 1;
  mood: HeroMood;
  canPlay: () => boolean;
  trick: (t: Trick3D) => void;
};

export const createSpiderControl = (): SpiderControl => ({
  gait: "idle",
  heading: 0,
  held: false,
  hang: false,
  drinking: false,
  canLevel: 1,
  dodge: 1,
  mood: "idle",
  canPlay: () => false,
  trick: () => {},
});

/** An original web-slinging character: brand blue suit, white eyes and gloves, navy accents. No logo. */
const PALETTE = {
  suit: "#1e88e5",
  suitTop: "#34a3f5",
  suitDark: "#0b2a4a",
  line: "#cfeaff",
  white: "#ffffff",
  outline: "#0a0f1a",
  pink: "#ff8fb8",
};

const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;
const lerp = THREE.MathUtils.lerp;

const TRICK_SECONDS: Record<Trick3D, number> = {
  wave: 1.6,
  look: 1.5,
  hop: 0.8,
  flip: 1.0,
  crouch: 1.2,
  shoot: 1.0,
  tingle: 0.6,
  crush: 0.9,
  jump: 0.42,
  land: 0.6,
};
const RANDOM_TRICKS: Trick3D[] = [
  "wave",
  "look",
  "hop",
  "flip",
  "crouch",
  "shoot",
];
const REST_YAW = 0.3; // slight turn toward the visitor's side

/** Web pattern painted onto the head: meridians meeting at the poles with sagging arcs between. */
function webTexture() {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, PALETTE.suitTop);
  grad.addColorStop(1, PALETTE.suit);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = PALETTE.line;
  g.lineWidth = 3;
  g.lineCap = "round";
  g.globalAlpha = 0.85;
  const meridians = 16;
  for (let i = 0; i < meridians; i++) {
    const x = (i * W) / meridians;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  const rings = 7;
  for (let k = 1; k <= rings; k++) {
    const y = (k * H) / (rings + 1);
    const sag = (H / (rings + 1)) * 0.22;
    for (let i = 0; i < meridians; i++) {
      const x0 = (i * W) / meridians;
      const x1 = ((i + 1) * W) / meridians;
      g.beginPath();
      g.moveTo(x0, y);
      g.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Generic red cola can: white wave stripe, no logo or name. */
function canTexture() {
  const W = 256;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d62828";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.moveTo(0, 50);
  for (let x = 0; x <= W; x += 4)
    g.lineTo(x, 50 + Math.sin((x / W) * Math.PI * 2) * 12);
  for (let x = W; x >= 0; x -= 4)
    g.lineTo(x, 84 + Math.sin((x / W) * Math.PI * 2) * 12);
  g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildHero() {
  const mat = (color: string, roughness = 0.55) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  const suit = mat(PALETTE.suit);
  const dark = mat(PALETTE.suitDark);
  const white = mat(PALETTE.white, 0.45);
  const outline = new THREE.MeshBasicMaterial({ color: PALETTE.outline });
  const eyeWhite = new THREE.MeshBasicMaterial({ color: PALETTE.white });
  const tex = webTexture();
  const headMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.5,
  });

  const spin = new THREE.Group(); // pivots around the body centre: flips, roll, yaw
  spin.position.y = 0.55;
  const root = new THREE.Group(); // origin at the feet: squash and stretch
  root.position.y = -0.55;
  spin.add(root);

  const capsule = (r: number, len: number, m: THREE.Material) =>
    new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m);
  const ball = (r: number, m: THREE.Material, sx = 1, sy = 1, sz = 1) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  };

  // Legs
  const leg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.22, 0);
    const l = capsule(0.05, 0.06, dark);
    l.position.y = -0.065;
    const boot = ball(0.068, white, 1, 0.8, 1.35);
    boot.position.set(0, -0.135, 0.02);
    pivot.add(l, boot);
    root.add(pivot);
    return pivot;
  };
  const legL = leg(-0.065);
  const legR = leg(0.065);

  // Torso
  const torso = capsule(0.13, 0.1, suit);
  torso.position.y = 0.4;
  const hips = ball(0.13, dark, 1.05, 0.72, 0.9);
  hips.position.y = 0.27;
  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.014, 8, 28),
    white,
  );
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.315;
  root.add(torso, hips, belt);

  // Arms: pivot at the shoulder, glove at the end; the right glove carries the web flick.
  const flick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 1, 6).translate(0, -0.5, 0),
    new THREE.MeshBasicMaterial({ color: PALETTE.line }),
  );
  flick.visible = false;
  const arm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.465, 0);
    const a = capsule(0.038, 0.1, suit);
    a.position.y = -0.075;
    const glove = ball(0.054, white);
    glove.position.y = -0.155;
    pivot.add(a, glove);
    root.add(pivot);
    return { pivot, glove, limb: a };
  };
  const armL = arm(-0.165);
  const armR = arm(0.165);
  armR.glove.add(flick);

  // The cola can lives on the right glove and is only shown while drinking.
  const canTex = canTexture();
  const can = new THREE.Group();
  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.11, 20),
    new THREE.MeshStandardMaterial({ map: canTex, roughness: 0.35 }),
  );
  const silver = new THREE.MeshStandardMaterial({
    color: "#d9dde3",
    roughness: 0.25,
    metalness: 0.6,
  });
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.036, 0.012, 20),
    silver,
  );
  lid.position.y = 0.061;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.031, 0.01, 20),
    silver,
  );
  base.position.y = -0.06;
  can.add(canBody, lid, base);
  can.visible = false;
  armR.glove.add(can);

  // Head: big web-patterned sphere, side nubs, big angled white eyes with thick outlines.
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.52;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 48, 32), headMat);
  head.position.y = 0.3;
  headPivot.add(head);
  [-1, 1].forEach((s) => {
    const nub = ball(0.05, suit);
    nub.position.set(s * 0.355, 0.3, 0);
    headPivot.add(nub);
  });

  const eyes = [-1, 1].map((s) => {
    const dir = new THREE.Vector3(s * 0.4, 0.1, 0.91).normalize();
    const center = new THREE.Vector3(0, 0.3, 0);
    const place = new THREE.Group();
    place.position.copy(dir).multiplyScalar(0.352).add(center);
    // Face outward from the head centre so the eye lies flat on the sphere.
    place.lookAt(place.position.clone().add(dir));
    const slant = new THREE.Group();
    slant.rotation.z = s * 0.4; // inner ends low: the "angry" slant
    const scale = new THREE.Group();
    const edge = ball(1, outline, 0.136, 0.094, 0.03);
    const white2 = ball(1, eyeWhite, 0.118, 0.078, 0.036);
    white2.position.z = 0.006;
    scale.add(edge, white2);
    slant.add(scale);
    place.add(slant);
    headPivot.add(place);
    return { scale, slant, side: s };
  });
  const sweat = ball(
    0.035,
    new THREE.MeshBasicMaterial({ color: "#7fd6ff" }),
    0.8,
    1.25,
    0.8,
  );
  sweat.visible = false;
  headPivot.add(sweat);
  root.add(headPivot);

  const dispose = () => {
    spin.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });
    [suit, dark, white, outline, eyeWhite, headMat, tex, canTex].forEach((x) =>
      x.dispose(),
    );
    canBody.material.dispose();
    [lid, base].forEach((m) => m.geometry.dispose());
    silver.dispose();
  };

  return {
    spin,
    root,
    headPivot,
    armL,
    armR,
    legL,
    legR,
    eyes,
    sweat,
    eyeWhite,
    flick,
    can,
    dispose,
  };
}

type TrickState = { name: Trick3D; start: number; dur: number } | null;

function HeroModel({
  control,
  still,
}: {
  control: RefObject<SpiderControl>;
  still: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const rig = useMemo(() => buildHero(), []);

  useEffect(() => () => rig.dispose(), [rig]);

  const s = useRef({
    yaw: REST_YAW,
    lookX: 0,
    lookY: 0,
    tx: 0,
    ty: 0,
    sleepW: 0,
    swingW: 0,
    walkW: 0,
    heldW: 0,
    roll: 0,
    trick: null as TrickState,
    blinkAt: 2,
    pink: 0,
    anxW: 0,
    hangW: 0,
    drinkW: 0,
    dodge: 1 as -1 | 1,
  });

  // Static pose for reduced motion.
  useEffect(() => {
    if (!still) return;
    rig.spin.rotation.y = REST_YAW;
    invalidate();
  }, [still, rig, invalidate]);

  // Pointer: where the hero looks.
  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => {
      const box = gl.domElement.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      s.current.tx = clamp(dx / 320, -1, 1);
      s.current.ty = clamp(dy / 320, -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl, still]);

  // Trick entry point and random scheduler.
  useEffect(() => {
    const c = control.current;
    c.trick = (name) => {
      if (still) return;
      s.current.trick = {
        name,
        start: performance.now() / 1000,
        dur: TRICK_SECONDS[name],
      };
      if (name === "tingle") s.current.dodge = c.dodge;
    };
    let timer = 0;
    const next = () => {
      if (c.canPlay() && !document.hidden)
        c.trick(
          RANDOM_TRICKS[Math.floor(Math.random() * RANDOM_TRICKS.length)],
        );
      timer = window.setTimeout(next, 7000 + Math.random() * 7000);
    };
    if (!still) timer = window.setTimeout(next, 6000);
    return () => {
      window.clearTimeout(timer);
      c.trick = () => {};
    };
  }, [control, still]);

  useFrame((state, rawDt) => {
    if (still) return;
    const dt = Math.min(rawDt, 0.05);
    const c = control.current;
    const st = s.current;
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;
    const sleeping = c.mood === "sleep";
    const h = c.heading;
    const {
      spin,
      root,
      headPivot,
      armL,
      armR,
      legL,
      legR,
      eyes,
      sweat,
      flick,
    } = rig;

    // Blend weights for the poses.
    st.sleepW = damp(st.sleepW, sleeping ? 1 : 0, 3, dt);
    st.swingW = damp(st.swingW, !sleeping && c.gait === "swing" ? 1 : 0, 9, dt);
    st.walkW = damp(st.walkW, !sleeping && c.gait === "walk" ? 1 : 0, 9, dt);
    st.heldW = damp(st.heldW, c.held ? 1 : 0, 10, dt);
    st.hangW = damp(st.hangW, sleeping && c.hang ? 1 : 0, 4, dt);
    st.anxW = damp(st.anxW, c.mood === "anxious" ? 1 : 0, 10, dt);
    const crushing = st.trick?.name === "crush";
    st.drinkW = damp(
      st.drinkW,
      (c.drinking || crushing) && !sleeping && st.swingW < 0.5 ? 1 : 0,
      10,
      dt,
    );
    const idleW = Math.max(0, 1 - st.swingW - st.walkW - st.heldW);
    const awake = 1 - st.sleepW;

    // Look target.
    const looking = h === 0 && !sleeping && !c.held;
    st.lookX = damp(st.lookX, looking ? st.tx : 0, 6, dt);
    st.lookY = damp(st.lookY, looking ? st.ty : 0, 6, dt);

    // Trick envelope.
    let hop = 0;
    let squash = 0;
    let flipAngle = 0;
    let waveW = 0;
    let shootW = 0;
    let crouchW = 0;
    let lookKick = 0;
    let surprise = 0;
    let tingle = 0;
    let crushP = 0;
    const tr = st.trick;
    if (tr) {
      const p = (now - tr.start) / tr.dur;
      if (p >= 1) st.trick = null;
      else {
        const arc = Math.sin(p * Math.PI);
        switch (tr.name) {
          case "hop":
            hop = arc * 0.2;
            surprise = arc;
            break;
          case "jump":
            hop = arc * 0.14;
            break;
          case "flip":
            hop = arc * 0.32;
            flipAngle = -p * Math.PI * 2;
            surprise = arc;
            break;
          case "land":
            squash = Math.exp(-p * 5) * Math.cos(p * Math.PI * 4) * 0.8;
            break;
          case "crouch":
            crouchW = Math.min(1, arc * 2.2);
            break;
          case "wave":
            waveW = Math.min(1, arc * 3);
            break;
          case "shoot":
            shootW = Math.min(1, arc * 2.5);
            break;
          case "look":
            lookKick = Math.sin(p * Math.PI * 2) * 0.9;
            break;
          case "crush":
            crushP = p;
            break;
          case "tingle":
            tingle = arc;
            surprise = arc * 1.6;
            lookKick = Math.sin(p * Math.PI * 7) * 0.5 * arc;
            break;
        }
      }
    }

    // Body yaw / roll: faces the visitor at rest, leans into the travel direction on a swing.
    const moving = st.swingW + st.walkW;
    const targetYaw =
      h !== 0
        ? h * 0.9 * clamp(moving + st.heldW * 0.0, 0, 1)
        : REST_YAW + st.lookX * 0.35 * awake;
    st.yaw = damp(st.yaw, targetYaw, 7, dt);
    st.roll = damp(st.roll, -h * 0.5 * st.swingW + st.heldW * 0.12, 8, dt);
    const hangSway = Math.sin(t * 1.1) * 0.09 * st.hangW;
    spin.rotation.set(
      flipAngle + Math.PI * st.hangW,
      st.yaw,
      st.roll + hangSway - st.dodge * 0.45 * tingle,
    );
    spin.position.x = st.dodge * 0.2 * tingle;
    spin.position.y =
      0.55 +
      hop +
      0.08 * st.hangW +
      Math.sin(t * 2.2) * 0.012 * idleW * awake * (1 - st.hangW);

    // Squash and crouch.
    const crouch = Math.max(crouchW * 0.22, st.sleepW * 0.24 * (1 - st.hangW));
    root.scale.set(
      1 + squash * 0.1 + crouch * 0.25,
      1 - squash * 0.14 - crouch,
      1 + squash * 0.1 + crouch * 0.25,
    );

    // Head follows the cursor; droops when asleep.
    headPivot.rotation.y =
      st.lookX * 0.7 + lookKick + Math.sin(t * 8) * 0.45 * st.anxW;
    headPivot.rotation.x =
      st.lookY * 0.35 +
      st.sleepW * 0.55 -
      st.drinkW * (0.22 + Math.max(0, Math.sin(t * 7)) * 0.08);
    headPivot.rotation.z =
      Math.sin(t * 1.3) * 0.03 * awake + waveW * Math.sin(t * 10) * 0.06;

    // Limbs: idle sway, walk cycle, swing pose, dangling when held, plus trick overrides.
    const sway = Math.sin(t * 1.6) * 0.1;
    const stride = Math.sin(t * 9);
    const raiseR = h >= 0 ? 1 : 0; // raise the arm on the side we are swinging toward
    const swingArmR = raiseR ? Math.PI * 0.82 : -0.45;
    const swingArmL = raiseR ? 0.45 : -Math.PI * 0.82;
    const dangle = Math.sin(t * 7) * 0.25;

    let armRz =
      idleW * (0.12 + sway) +
      st.walkW * (0.15 + stride * 0.5) +
      st.swingW * swingArmR +
      st.heldW * (Math.PI * 0.72 + dangle);
    let armLz =
      idleW * (-0.12 - sway) +
      st.walkW * (-0.15 + stride * 0.5) +
      st.swingW * swingArmL +
      st.heldW * (-Math.PI * 0.72 - dangle);
    // Folded in when asleep.
    armRz = lerp(armRz, 0.35, st.sleepW);
    armLz = lerp(armLz, -0.35, st.sleepW);
    // Wave / shoot with the right arm.
    const upRight = Math.PI * 0.62;
    armRz = lerp(
      armRz,
      upRight + Math.sin(t * 14) * 0.25 * waveW,
      Math.max(waveW, shootW),
    );
    // Hanging upside-down: arms dangle toward the ground (up in his own frame).
    armRz = lerp(armRz, Math.PI * 0.92, st.hangW);
    armLz = lerp(armLz, -Math.PI * 0.92, st.hangW);
    // Drinking: the right arm stretches out to the face (chibi arms are short), left hand on hip.
    const dW = st.drinkW;
    const reach = 1 + 1.1 * dW;
    armR.limb.scale.y = reach;
    armR.limb.position.y = -0.075 * reach;
    armR.glove.position.y = -0.155 * reach;
    const sip = c.drinking ? Math.sin(t * 7) * 0.08 : 0;
    armR.pivot.rotation.set(lerp(0, -1.7 + sip, dW), 0, lerp(armRz, -0.62, dW));
    armL.pivot.rotation.set(0, 0, lerp(armLz, -0.55, dW));

    // The can: tilts back further as it empties; crushed and tossed when it runs out.
    const { can } = rig;
    can.visible = dW > 0.05;
    can.position.set(0, 0, 0);
    can.rotation.set(Math.PI / 2 - 0.35 - 0.5 * (1 - c.canLevel), 0, 0);
    can.scale.setScalar(Math.min(1, dW * 1.6) * 1.5);
    if (crushP > 0) {
      const q = clamp(crushP / 0.3, 0, 1);
      can.scale.set(1 + 0.3 * q, 1 - 0.7 * q, 1 + 0.3 * q);
      if (crushP > 0.3) {
        const u = (crushP - 0.3) / 0.7;
        can.position.set(0.05 * u, 0.3 * u - 0.35 * u * u, 0.1 * u);
        can.rotation.z += u * 9;
        can.scale.multiplyScalar(1 - u);
      }
    }

    const legTuck =
      0.9 * st.swingW + 0.5 * st.heldW + 0.6 * st.sleepW * (1 - st.hangW);
    legL.rotation.x = st.walkW * stride * 0.7 + legTuck + crouch * 0.6;
    legR.rotation.x = -st.walkW * stride * 0.7 + legTuck + crouch * 0.6;

    // Web flick during "shoot": the line grows out of the glove, then fades.
    if (shootW > 0.05 && tr) {
      const p = (now - tr.start) / tr.dur;
      flick.visible = true;
      flick.scale.y = Math.max(0.001, clamp((p - 0.15) * 1.6, 0, 1) * 0.75);
      (flick.material as THREE.MeshBasicMaterial).opacity =
        1 - clamp((p - 0.7) * 3, 0, 1);
      (flick.material as THREE.MeshBasicMaterial).transparent = true;
    } else {
      flick.visible = false;
    }

    // Eyes: blink, happy squint, closed when asleep, pink pulse when in love, wide on surprise.
    if (t > st.blinkAt + 0.14) st.blinkAt = t + 2.2 + Math.random() * 3;
    const blink = t > st.blinkAt && t < st.blinkAt + 0.12 ? 0.1 : 1;
    const happy = c.mood === "happy" ? 0.42 : 1;
    const love = c.mood === "love" ? 1 + Math.sin(t * 9) * 0.1 : 1;
    const eyeY = lerp(
      blink *
        happy *
        love *
        (1 + surprise * 0.25 + st.anxW * 0.3) *
        (1 - 0.4 * st.drinkW),
      0.08,
      st.sleepW,
    );
    eyes.forEach((e) => {
      e.scale.scale.y = damp(e.scale.scale.y, eyeY, 20, dt);
      e.scale.scale.x = 1 + surprise * 0.08 + st.anxW * 0.15;
      // Angry slant normally, worried (flipped) slant when anxious.
      e.slant.rotation.z = e.side * (0.4 - 0.8 * st.anxW);
    });
    sweat.visible = st.anxW > 0.1;
    sweat.position.set(0.27, 0.66 - ((t * 1.3) % 1) * 0.2, 0.22);
    st.pink = damp(st.pink, c.mood === "love" ? 1 : 0, 6, dt);
    rig.eyeWhite.color
      .set(PALETTE.white)
      .lerp(new THREE.Color(PALETTE.pink), st.pink);
  });

  return <primitive object={rig.spin} />;
}

class Boundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The mascot's 3D body: a transparent canvas showing the chibi web-slinger. */
export default function Spider3D({
  control,
  onError,
}: {
  control: RefObject<SpiderControl>;
  onError: () => void;
}) {
  const [still] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <Boundary onError={onError}>
      <Canvas
        flat
        dpr={[1, 2]}
        frameloop={still || hidden ? "demand" : "always"}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0.6, 3.1], fov: 30 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.56, 0)}
        style={{ pointerEvents: "none", background: "transparent" }}
      >
        <hemisphereLight args={["#ffffff", "#8a94a6", 1.6]} />
        <directionalLight position={[2.5, 4, 4]} intensity={2.0} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
          <circleGeometry args={[0.36, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.2} />
        </mesh>
        <Suspense fallback={null}>
          <HeroModel control={control} still={still} />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
