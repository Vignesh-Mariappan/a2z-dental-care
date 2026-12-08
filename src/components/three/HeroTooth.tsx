"use client";
/**
 * The ONE hero 3D element (owner: brand): a glossy, iridescent tooth in the brand blue → teal →
 * green gradient whose silhouette matches the poster (and echoes the logo mark). Geometry is built
 * procedurally (no model download, no network): the outline is "inflated" into a smooth pillow.
 * Idle, it swings gently side to side (±35°, one cycle every ~9 s) so it always reads as a solid
 * 3D tooth and never turns edge-on into a sliver. Drag (mouse or touch) to rotate it freely, with
 * inertia; the swing eases out while dragging and back in afterwards. It also leans toward the
 * cursor with spring physics and turns a little with page scroll.
 *
 * ONLY ever loaded through HeroToothLoader via next/dynamic (ssr: false), after LCP, on idle, so
 * three.js / R3F never enter the initial bundle. Renders only while on screen; DPR capped.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  MeshPhysicalMaterial,
  PMREMGenerator,
  type Group,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { cn } from "@/lib/utils";
import { TOOTH_OUTLINE } from "./tooth-outline";

export interface HeroToothProps {
  className?: string;
  /** Called once the first frame has rendered (the loader cross-fades the poster out). */
  onReady?: () => void;
}

/* ── Geometry ───────────────────────────────────────────────────────────────────────────── */

const RIM = 0.56; // radius of the rounded rim (scene units)
const THICK = 0.6; // half-thickness at the centre of wide areas (thick enough to read as 3D side-on)

/** Gradient stops along height (0 = bottom of roots, 1 = top of crown). Slightly deeper than the
 * poster because tone mapping + clearcoat reflections lift them to about the same look. */
const STOPS: [number, string][] = [
  [0, "#3FB565"],
  [0.34, "#109A6A"],
  [0.5, "#0E8FBF"],
  [0.72, "#2A74C0"],
  [1, "#5DB0EC"],
];

function gradientAt(t: number, out: Color, a: Color, b: Color): Color {
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0] || i === STOPS.length - 1) {
      const [t0, c0] = STOPS[i - 1];
      const [t1, c1] = STOPS[i];
      const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
      return out.copy(a.set(c0)).lerp(b.set(c1), k);
    }
  }
  return out;
}

interface Hit {
  d: number; // distance to the outline
  qx: number; // nearest outline point
  qy: number;
}

function nearest(px: number, py: number, poly: readonly number[], hit: Hit): Hit {
  let best = Infinity;
  const n = poly.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = poly[j * 2],
      ay = poly[j * 2 + 1];
    const bx = poly[i * 2],
      by = poly[i * 2 + 1];
    const ex = bx - ax,
      ey = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey)));
    const qx = ax + ex * t,
      qy = ay + ey * t;
    const dd = (px - qx) ** 2 + (py - qy) ** 2;
    if (dd < best) {
      best = dd;
      hit.qx = qx;
      hit.qy = qy;
    }
  }
  hit.d = Math.sqrt(best);
  return hit;
}

function inside(px: number, py: number, poly: readonly number[]): boolean {
  let c = false;
  const n = poly.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = poly[i * 2],
      yi = poly[i * 2 + 1];
    const xj = poly[j * 2],
      yj = poly[j * 2 + 1];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Distance from (px,py) along unit direction (dx,dy) to the outline (ray cast). */
function rayDistance(px: number, py: number, dx: number, dy: number, poly: readonly number[]) {
  let best = Infinity;
  const n = poly.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = poly[j * 2],
      ay = poly[j * 2 + 1];
    const ex = poly[i * 2] - ax,
      ey = poly[i * 2 + 1] - ay;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((ax - px) * ey - (ay - py) * ex) / den;
    const u = ((ax - px) * dy - (ay - py) * dx) / den;
    if (t > 1e-4 && u >= 0 && u <= 1 && t < best) best = t;
  }
  return best;
}

/**
 * Inflates the outline into a closed, smooth "pillow" mesh: a grid clipped to the outline, with
 * edge vertices snapped onto it, a rounded-rim height profile and analytic normals. Thin parts
 * (roots) use their local half-width so they stay round instead of forming a ridge.
 */
function buildToothGeometry(poly: readonly number[], res = 132): BufferGeometry {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (let i = 0; i < poly.length; i += 2) {
    minX = Math.min(minX, poly[i]);
    maxX = Math.max(maxX, poly[i]);
    minY = Math.min(minY, poly[i + 1]);
    maxY = Math.max(maxY, poly[i + 1]);
  }
  const h = (maxY - minY) / res;
  const nx = Math.ceil((maxX - minX) / h) + 3;
  const ny = res + 3;
  const ox = minX - h,
    oy = minY - h;
  const count = nx * ny;

  const pos = new Float32Array(count * 3);
  const nrm = new Float32Array(count * 3);
  const isIn = new Uint8Array(count);
  const hit: Hit = { d: 0, qx: 0, qy: 0 };

  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const px = ox + i * h,
        py = oy + j * h;
      nearest(px, py, poly, hit);
      const gx0 = px - hit.qx,
        gy0 = py - hit.qy;
      const gl = Math.hypot(gx0, gy0) || 1;
      if (inside(px, py, poly)) {
        isIn[k] = 1;
        const gx = gx0 / gl,
          gy = gy0 / gl; // unit gradient of distance (points inward)
        const half = (hit.d + rayDistance(px, py, gx, gy, poly)) / 2;
        const r = Math.min(RIM, half);
        const hgt = THICK * Math.min(1, half / RIM) ** 0.55;
        const t = Math.min(1, hit.d / r);
        const s = Math.sqrt(Math.max(1e-6, 1 - (1 - t) ** 2));
        const z = hgt * s;
        const slope = t < 1 ? Math.min(40, ((hgt / r) * (1 - t)) / s) : 0;
        pos.set([px, py, z], k * 3);
        const nl = Math.hypot(slope * gx, slope * gy, 1);
        nrm.set([(-slope * gx) / nl, (-slope * gy) / nl, 1 / nl], k * 3);
      } else {
        // Outside: snap onto the outline (used only by edge triangles); normal points outward.
        pos.set([hit.qx, hit.qy, 0], k * 3);
        nrm.set([gx0 / gl, gy0 / gl, 0], k * 3);
      }
    }
  }

  const front: number[] = [];
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i,
        b = a + 1,
        c = a + nx,
        d = c + 1;
      if (isIn[a] || isIn[b] || isIn[d]) front.push(a, b, d);
      if (isIn[a] || isIn[d] || isIn[c]) front.push(a, d, c);
    }
  }

  // Back half: mirrored z, reversed winding.
  const total = count * 2;
  const P = new Float32Array(total * 3);
  const N = new Float32Array(total * 3);
  const Col = new Float32Array(total * 3);
  const tmp = new Color(),
    ca = new Color(),
    cb = new Color();
  for (let k = 0; k < count; k++) {
    const x = pos[k * 3],
      y = pos[k * 3 + 1],
      z = pos[k * 3 + 2];
    P.set([x, y, z], k * 3);
    P.set([x, y, -z], (k + count) * 3);
    N.set([nrm[k * 3], nrm[k * 3 + 1], nrm[k * 3 + 2]], k * 3);
    N.set([nrm[k * 3], nrm[k * 3 + 1], -nrm[k * 3 + 2]], (k + count) * 3);
    gradientAt((y - minY) / (maxY - minY), tmp, ca, cb);
    Col.set([tmp.r, tmp.g, tmp.b], k * 3);
    Col.set([tmp.r, tmp.g, tmp.b], (k + count) * 3);
  }
  const index = new Uint32Array(front.length * 2);
  index.set(front);
  for (let f = 0; f < front.length; f += 3) {
    index[front.length + f] = front[f] + count;
    index[front.length + f + 1] = front[f + 2] + count;
    index[front.length + f + 2] = front[f + 1] + count;
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(P, 3));
  geo.setAttribute("normal", new BufferAttribute(N, 3));
  geo.setAttribute("color", new BufferAttribute(Col, 3));
  geo.setIndex(new BufferAttribute(index, 1));
  geo.computeBoundingSphere();
  return geo;
}

/* ── Scene ──────────────────────────────────────────────────────────────────────────────── */

/** Procedural studio reflections (RoomEnvironment → PMREM); no HDR download. */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    return texture;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  // Attached to the scene root (scene.environment); R3F detaches it on unmount.
  return <primitive object={env} attach="environment" />;
}

/** Drag-to-rotate state shared between the canvas wrapper (pointer events) and the frame loop. */
interface DragState {
  active: boolean;
  yaw: number;
  pitch: number;
  vYaw: number;
  vPitch: number;
}

const MAX_PITCH = 1.1; // radians
const DRAG_SPEED = 0.012; // radians per CSS pixel
const TAP_SPIN = 22; // radians/s fling from a tap: ≈ one full turn (22 / 3.5 decay ≈ 2π)
const TAP_SLOP = 8; // px a finger may wander and still count as a tap
const SWAY = 0.6; // idle swing amplitude, radians (≈ ±35°)
const SWAY_RATE = (Math.PI * 2) / 9; // radians of phase per second: one full swing every 9 s
const SWAY_EASE = 1.2; // 1/s: how quickly the swing fades out on grab and back in on release

function Tooth({ onReady, dragRef }: { onReady?: () => void; dragRef: RefObject<DragState> }) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => buildToothGeometry(TOOTH_OUTLINE), []);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.24,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.55,
        iridescenceIOR: 1.35,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 560,
        envMapIntensity: 0.9,
      }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // Pointer target (normalised −1…1 over the viewport) and spring state.
  const pointer = useRef({ x: 0, y: 0 });
  const spring = useRef({ rx: 0, ry: 0, vx: 0, vy: 0, ready: false });
  // Idle swing: phase and its eased strength (0…1), so it never jumps.
  const sway = useRef({ phase: 0, amount: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;
    const scroll = Math.min(window.scrollY / Math.max(1, window.innerHeight), 1.5);
    const s = spring.current;
    const d = dragRef.current;
    // Released: carry on spinning with the fling velocity, decaying smoothly.
    if (!d.active) {
      const decay = Math.exp(-3.5 * dt);
      d.vYaw *= decay;
      d.vPitch *= decay;
      d.yaw += d.vYaw * dt;
      d.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, d.pitch + d.vPitch * dt));
    }
    // Idle swing: fades out while dragging or flinging, and back in afterwards.
    const w = sway.current;
    const busy = d.active || Math.abs(d.vYaw) > 0.3;
    w.amount += ((busy ? 0 : 1) - w.amount) * (1 - Math.exp(-SWAY_EASE * dt));
    w.phase += SWAY_RATE * dt;
    // Damped spring (stiffness 38, damping 8) toward the dragged rotation plus the idle swing, a
    // subtle lean toward the cursor (off while dragging) and a small scroll-driven turn (kept
    // well under 90° so scrolling never leaves it edge-on).
    const lean = d.active ? 0 : 1;
    const tx = d.pitch + pointer.current.y * 0.25 * lean + scroll * 0.2;
    const ty =
      d.yaw + Math.sin(w.phase) * SWAY * w.amount + pointer.current.x * 0.45 * lean + scroll * 0.5;
    s.vx += ((tx - s.rx) * 38 - s.vx * 8) * dt;
    s.vy += ((ty - s.ry) * 38 - s.vy * 8) * dt;
    s.rx += s.vx * dt;
    s.ry += s.vy * dt;
    g.rotation.set(s.rx, s.ry, Math.sin(t * 0.5) * 0.05);
    g.position.y = Math.sin(t * 0.8) * 0.05 - scroll * 0.2;
    if (!s.ready) {
      s.ready = true;
      onReady?.();
    }
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

export default function HeroTooth({ className, onReady }: HeroToothProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [grabbing, setGrabbing] = useState(false);
  // Touch screens: slightly lower DPR cap (high-DPI phones, small canvas, battery).
  const [coarse] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const drag = useRef<DragState>({ active: false, yaw: 0, pitch: 0, vYaw: 0, vPitch: 0 });
  const last = useRef({ x: 0, y: 0, t: 0 });
  const start = useRef({ x: 0, y: 0, t: 0 });

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current.active = true;
    drag.current.vYaw = drag.current.vPitch = 0;
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    start.current = { ...last.current };
    setGrabbing(true);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    const dt = Math.max(1, e.timeStamp - last.current.t) / 1000;
    d.yaw += dx * DRAG_SPEED;
    d.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, d.pitch + dy * DRAG_SPEED));
    d.vYaw = (dx * DRAG_SPEED) / dt;
    d.vPitch = (dy * DRAG_SPEED) / dt;
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const moved = Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y);
    if (e.type === "pointerup" && moved < TAP_SLOP && e.timeStamp - start.current.t < 400) {
      // A tap (common on phones, where people expect the tooth to respond): spin it once.
      drag.current.vYaw = TAP_SPIN;
      drag.current.vPitch = 0;
    } else if (e.timeStamp - last.current.t > 80) {
      // A pause before release means no fling.
      drag.current.vYaw = drag.current.vPitch = 0;
    }
    drag.current.active = false;
    setGrabbing(false);
  };

  // Pause rendering while the hero is off-screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      data-cursor="hover"
      className={cn(
        className,
        // pan-y: on touch, a horizontal swipe rotates the tooth while a vertical swipe still
        // scrolls the page (the browser then sends pointercancel). touch-none trapped scrolling.
        "touch-pan-y select-none",
        // Native grab cursor only when the custom cursor isn't drawn (it hides the native one).
        grabbing
          ? "[html:not([data-cursor=on])_&]:cursor-grabbing"
          : "[html:not([data-cursor=on])_&]:cursor-grab",
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <Canvas
        frameloop={onScreen ? "always" : "never"}
        dpr={[1, coarse ? 1.5 : 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        // 3.2-unit-tall tooth fills ~88% of the frame height, like the poster.
        camera={{ position: [0, 0, 6.9], fov: 30 }}
        style={{ pointerEvents: "none" }}
      >
        <StudioEnvironment />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <directionalLight position={[-4, -2, 2]} intensity={0.5} color="#00C2CB" />
        <Tooth onReady={onReady} dragRef={drag} />
      </Canvas>
    </div>
  );
}
