"use client";

// three.js objects (mixer, bones, group) and the control bridge are mutated imperatively inside
// effects and the render loop by design; the immutability rule does not apply to that style.
/* eslint-disable react-hooks/immutability */

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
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
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FoxMood } from "./fox";
import type { Trick } from "./use-fox-motion";

export type Trick3D = Trick | "jump" | "land";
export type Gait = "idle" | "walk" | "run";

/** Imperative bridge between the DOM mascot (position, drag, tour) and the 3D scene. */
export type FoxControl = {
  gait: Gait;
  /** Travel direction: 1 right, -1 left, 0 facing the visitor. */
  heading: -1 | 0 | 1;
  held: boolean;
  mood: FoxMood;
  canPlay: () => boolean;
  trick: (t: Trick3D) => void;
};

export const createFoxControl = (): FoxControl => ({
  gait: "idle",
  heading: 0,
  held: false,
  mood: "idle",
  canPlay: () => false,
  trick: () => {},
});

/** Everything model-specific lives here, so another rigged GLB only needs this block changed. */
const MODEL = {
  url: "/models/fox.glb",
  /** Longest side of the model in scene units. */
  size: 1.25,
  /** Added to the yaw so the model's front faces the camera at yaw 0. */
  forwardYaw: 0,
  clips: { idle: "Survey", walk: "Walk", run: "Run" },
  bones: {
    head: "b_Head_05",
    neck: "b_Neck_04",
    tail: ["b_Tail01_012", "b_Tail02_013", "b_Tail03_014"],
  },
};

const REST_YAW = 0.4; // three-quarter view toward the visitor
const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

type TrickState = { name: Trick3D; start: number; dur: number } | null;
const TRICK_MS: Record<Trick3D, number> = {
  wave: 1.5,
  look: 1.4,
  hop: 0.9,
  ears: 0.7,
  stretch: 1.2,
  tail: 1.3,
  jump: 0.44,
  land: 0.7,
};
const TRICKS: Trick[] = ["wave", "look", "hop", "ears", "stretch", "tail"];

function FoxModel({
  control,
  still,
}: {
  control: RefObject<FoxControl>;
  still: boolean;
}) {
  const gltf = useLoader(GLTFLoader, MODEL.url);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const root = useRef<THREE.Group>(null);

  const rig = useMemo(() => {
    const { scene, animations } = gltf;
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = MODEL.size / Math.max(size.x, size.z);
    const mixer = new THREE.AnimationMixer(scene);
    const action = (name: string) => {
      const clip = animations.find((c) => c.name === name) ?? animations[0];
      return mixer.clipAction(clip);
    };
    const actions = {
      idle: action(MODEL.clips.idle),
      walk: action(MODEL.clips.walk),
      run: action(MODEL.clips.run),
    };
    const bone = (n: string) => scene.getObjectByName(n) ?? null;
    return {
      scene,
      scale,
      offset: new THREE.Vector3(
        -center.x,
        -box.min.y,
        -center.z,
      ).multiplyScalar(scale),
      mixer,
      actions,
      head: bone(MODEL.bones.head),
      neck: bone(MODEL.bones.neck),
      tails: MODEL.bones.tail
        .map(bone)
        .filter((b): b is THREE.Object3D => b !== null),
    };
  }, [gltf]);

  const s = useRef({
    current: "idle" as Gait,
    yaw: REST_YAW,
    lookX: 0,
    lookY: 0,
    tx: 0,
    ty: 0,
    sleepW: 0,
    scaleTime: 1,
    trick: null as TrickState,
  });

  // Start the idle clip; in still mode show one pose and stop.
  useEffect(() => {
    const { actions, mixer } = rig;
    actions.idle.play();
    if (still) {
      actions.idle.time = 0.6;
      mixer.update(0);
      if (root.current) root.current.rotation.y = REST_YAW;
      invalidate();
    }
    return () => {
      mixer.stopAllAction();
    };
  }, [rig, still, invalidate]);

  // Pointer -> where the fox looks. Passive, one listener.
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

  // Trick entry point and random trick scheduler.
  useEffect(() => {
    const c = control.current;
    const clock = { now: () => performance.now() / 1000 };
    c.trick = (name) => {
      if (still) return;
      s.current.trick = { name, start: clock.now(), dur: TRICK_MS[name] };
    };
    let timer = 0;
    const next = () => {
      if (c.canPlay() && !document.hidden)
        c.trick(TRICKS[Math.floor(Math.random() * TRICKS.length)]);
      timer = window.setTimeout(next, 7000 + Math.random() * 7000);
    };
    if (!still) timer = window.setTimeout(next, 6000);
    return () => {
      window.clearTimeout(timer);
      c.trick = () => {};
    };
  }, [control, still]);

  useFrame((state, rawDt) => {
    if (still || !root.current) return;
    const dt = Math.min(rawDt, 0.05);
    const c = control.current;
    const st = s.current;
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;
    const sleeping = c.mood === "sleep";
    const { actions, mixer, head, neck, tails } = rig;

    // Pick the clip: walk or run while travelling, survey otherwise.
    const want: Gait = sleeping
      ? "idle"
      : c.held
        ? "run"
        : c.gait === "idle"
          ? "idle"
          : c.gait;
    if (want !== st.current) {
      const from = actions[st.current];
      const to = actions[want];
      to.reset().play();
      from.crossFadeTo(to, 0.25, false);
      st.current = want;
    }
    const targetScale = sleeping
      ? 0
      : want === "walk"
        ? 1.15
        : want === "run"
          ? c.held
            ? 0.7
            : 1.1
          : 1;
    st.scaleTime = damp(st.scaleTime, targetScale, 6, dt);
    mixer.timeScale = st.scaleTime;
    mixer.update(dt);

    // Smoothed look target and sleep blend.
    st.lookX = damp(st.lookX, c.heading === 0 && !sleeping ? st.tx : 0, 6, dt);
    st.lookY = damp(st.lookY, c.heading === 0 && !sleeping ? st.ty : 0, 6, dt);
    st.sleepW = damp(st.sleepW, sleeping ? 1 : 0, 3, dt);

    // Body yaw: side-on while travelling, three-quarter and cursor-aware at rest.
    const targetYaw =
      c.heading !== 0
        ? c.heading * (Math.PI / 2)
        : REST_YAW + st.lookX * 0.5 * (1 - st.sleepW);
    st.yaw = damp(st.yaw, targetYaw, 7, dt);
    const g = root.current;
    g.rotation.y = st.yaw + MODEL.forwardYaw;

    // Trick envelope.
    let hop = 0;
    let squash = 0;
    let wag = 0;
    let headTilt = 0;
    let yawKick = 0;
    const tr = st.trick;
    if (tr) {
      const p = (now - tr.start) / tr.dur;
      if (p >= 1) st.trick = null;
      else {
        const arc = Math.sin(p * Math.PI);
        if (tr.name === "hop") {
          hop = arc * 0.22;
          squash = p < 0.15 ? p / 0.15 : 0;
        } else if (tr.name === "jump") hop = arc * 0.16;
        else if (tr.name === "land")
          squash = Math.exp(-p * 5) * Math.cos(p * Math.PI * 4) * 0.8;
        else if (tr.name === "stretch") squash = Math.sin(p * Math.PI) * 0.7;
        else if (tr.name === "wave") {
          wag = arc;
          headTilt = Math.sin(p * Math.PI * 6) * arc;
        } else if (tr.name === "tail") wag = arc * 1.2;
        else if (tr.name === "ears")
          headTilt = Math.sin(p * Math.PI * 8) * arc * 0.6;
        else if (tr.name === "look") yawKick = Math.sin(p * Math.PI * 2) * 0.6;
      }
    }

    // Bob, hop, squash and stretch; lower and curl when asleep; tilt when held.
    const bob = Math.sin(t * 2.2) * 0.012 * (1 - st.sleepW);
    g.position.y = bob + hop - st.sleepW * 0.02;
    g.rotation.y += yawKick;
    g.rotation.z = damp(g.rotation.z, c.held ? 0.28 : 0, 8, dt);
    g.scale.set(
      1 + squash * 0.1,
      1 - squash * 0.14 - st.sleepW * 0.07,
      1 + squash * 0.1,
    );

    // Procedural bones on top of the baked clip: lively tail, head follows the cursor.
    const amp = (want === "idle" ? 0.22 : 0.12) + wag * 0.45;
    tails.forEach((b, i) => {
      b.rotation.z += Math.sin(t * 5 - i * 0.8) * amp * (0.5 + i * 0.35);
    });
    if (neck) {
      neck.rotation.y += st.lookX * 0.35;
      neck.rotation.x += st.lookY * 0.12 + st.sleepW * 0.35;
    }
    if (head) {
      head.rotation.y += st.lookX * 0.3;
      head.rotation.z += headTilt * 0.25;
      head.rotation.x += st.lookY * 0.1 + st.sleepW * 0.3;
    }
  });

  return (
    <group ref={root}>
      <group scale={rig.scale} position={rig.offset}>
        <primitive object={rig.scene} />
      </group>
    </group>
  );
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

/** The mascot's 3D body: a transparent canvas showing the rigged fox. */
export default function Fox3D({
  control,
  onError,
}: {
  control: RefObject<FoxControl>;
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
        camera={{ position: [0, 0.55, 3.2], fov: 30 }}
        onCreated={({ camera }) => camera.lookAt(0, 0.3, 0)}
        style={{ pointerEvents: "none", background: "transparent" }}
      >
        <hemisphereLight args={["#ffffff", "#8a94a6", 1.5]} />
        <directionalLight position={[2.5, 4, 4]} intensity={2.2} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
          <circleGeometry args={[0.5, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.18} />
        </mesh>
        <Suspense fallback={null}>
          <FoxModel control={control} still={still} />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
