// "Your Second Heart": the inside-the-body 3D world, all made in three.js.
// Scenes: artery tunnel (down) → vein tunnel (up, against gravity) → the vein between the calf muscles with one-way valves
// → squeeze (vein pinches, blood shoots up) → relax (valves snap shut) → still (pump stops, blood pools) → clot at a valve.
// Colour maps are the creator's GPT textures TX01–TX03; the bump maps are still drawn in code (fine detail).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

// ---------- helpers ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const ease = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const rng = (seed: number) => { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1, color = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
};
// draw a soft blob that wraps around the edges, so the texture tiles
const wrapBlob = (g: CanvasRenderingContext2D, w: number, h: number, x: number, y: number, r: number, col: string) => {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
  }
};

// muscle: fibres run along the texture's Y (the muscle's length)
const muscleTex = (seed: number, bump = false) => canvasTex(512, 512, (g) => {
  const R = rng(seed); g.fillStyle = bump ? "#808080" : "#7d0d12"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) wrapBlob(g, 512, 512, R() * 512, R() * 512, 60 + R() * 120, bump ? "rgba(140,140,140,0.25)" : `rgba(${150 + R() * 60},${20 + R() * 20},${25 + R() * 15},0.35)`);
  for (let i = 0; i < 420; i++) {
    const x = R() * 512, wv = 1 + R() * 3, a = 0.25 + R() * 0.5, ph = R() * 6.28, amp = 2 + R() * 4;
    const l = bump ? 90 + R() * 120 : 0;
    g.strokeStyle = bump ? `rgba(${l},${l},${l},${a})` : `rgba(${150 + R() * 90},${20 + R() * 45},${25 + R() * 30},${a * 0.6})`;
    g.lineWidth = wv; g.beginPath();
    for (let y = 0; y <= 512; y += 16) { const xx = x + Math.sin((y / 512) * 6.283 * 2 + ph) * amp; y === 0 ? g.moveTo(xx, y) : g.lineTo(xx, y); }
    g.stroke();
  }
  if (!bump) for (let i = 0; i < 26; i++) { // white connective streaks
    const x = R() * 512; g.strokeStyle = `rgba(255,235,220,${0.12 + R() * 0.2})`; g.lineWidth = 1 + R() * 2; g.beginPath();
    for (let y = 0; y <= 512; y += 16) { const xx = x + Math.sin((y / 512) * 6.283 * 2 + i) * 3; y === 0 ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke();
  }
});
// vessel lining: base colour, soft blotches, thin capillaries; rings = bands across X (the tube's length)
const vesselTex = (seed: number, base: string, blot: string, cap: string, rings: number, rx: number, ry: number) => canvasTex(512, 512, (g) => {
  const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) wrapBlob(g, 512, 512, R() * 512, R() * 512, 40 + R() * 110, blot);
  if (rings) for (let i = 0; i < rings; i++) { const x = (i / rings) * 512; const gr = g.createLinearGradient(x, 0, x + 512 / rings, 0);
    gr.addColorStop(0, "rgba(0,0,0,0.0)"); gr.addColorStop(0.45, "rgba(255,190,170,0.22)"); gr.addColorStop(0.55, "rgba(60,0,0,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x, 0, 512 / rings, 512); }
  for (let i = 0; i < 18; i++) { let x = R() * 512, y = R() * 512; g.strokeStyle = cap; g.lineWidth = 0.8 + R() * 1.6; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 14; k++) { x += (R() - 0.5) * 40; y += (R() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
}, rx, ry);

// the creator's GPT textures (TX01 muscle, TX02 vein wall, TX03 artery wall), mirrored so the photo tiles without seams
const TEX_KEYS = ["TX01", "TX02", "TX03"];
const IMGS: Record<string, HTMLImageElement> = {};
let texPromise: Promise<void> | null = null;
const loadTex = () => texPromise ??= Promise.all(TEX_KEYS.map((k) => new Promise<void>((res) => {
  const im = new Image(); IMGS[k] = im; im.onload = () => res(); im.onerror = () => res(); im.src = staticFile(`calf/${k}.webp`); }))).then(() => undefined);
// start loading as soon as the bundle runs, and hold rendering until the images are in
if (typeof document !== "undefined") { const h0 = delayRender("calf textures (preload)"); loadTex().then(() => continueRender(h0)); }
// re-renders the scene once the images are decoded, and holds the frame capture until then
const useTexReady = () => {
  const [ready, setReady] = React.useState(() => TEX_KEYS.every((k) => IMGS[k]?.complete && IMGS[k].naturalWidth > 0));
  const [h] = React.useState(() => (ready ? null : delayRender("calf textures")));
  React.useEffect(() => { if (!ready) loadTex().then(() => setReady(true)); }, [ready]);
  React.useEffect(() => { if (ready && h !== null) continueRender(h); }, [ready, h]);
  return ready;
};
const imgTex = (k: string, rx = 1, ry = 1) => {
  const t = new THREE.Texture(IMGS[k]); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true; return t;
};

// soft glow shell (fresnel rim), additive
const rimMat = (col: string, power = 2.2, strength = 1.2) => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color(col) }, p: { value: power }, s: { value: strength } }, transparent: true, depthWrite: false,
  blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 c; uniform float p; uniform float s; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), p); gl_FragColor = vec4(c * f * s, f * s); }`,
});

// a red blood cell: a squashed sphere with a dimple
const cellGeo = (() => { const g = new THREE.SphereGeometry(1, 20, 12); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z); p.setY(i, y * (0.28 + 0.55 * r * r)); }
  g.computeVertexNormals(); return g; })();

// ---------- 1. TUNNELS (artery down, vein up) ----------
const tunnelCurve = (seed: number, len: number) => { const R = rng(seed); const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) pts.push(new THREE.Vector3((R() - 0.5) * 2.2, -i * (len / 14), (R() - 0.5) * 2.2));
  return new THREE.CatmullRomCurve3(pts); };

const Tunnel: React.FC<{ t: number; kind: "artery" | "vein"; dur: number; u?: number; roll?: number }> = ({ t, kind, dur, u: uIn, roll = 0 }) => {
  const { camera, scene } = useThree();
  const art = kind === "artery";
  const curve = useMemo(() => tunnelCurve(art ? 11 : 23, 60), [art]);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 500, 1.05, 64, false), [curve]);
  const ready = useTexReady();
  const mat = useMemo(() => {
    if (!ready) return new THREE.MeshBasicMaterial({ color: "#000" });
    const map = art ? imgTex("TX03", 14, 2) : imgTex("TX02", 12, 2);
    const bump = art ? vesselTex(6, "#777", "rgba(200,200,200,0.3)", "rgba(255,255,255,0.4)", 9, 36, 3)
      : vesselTex(10, "#777", "rgba(200,200,200,0.3)", "rgba(255,255,255,0.5)", 0, 30, 3);
    bump.colorSpace = THREE.NoColorSpace;
    return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 3, roughness: 0.28, metalness: 0.05, side: THREE.BackSide,
      emissive: new THREE.Color(art ? "#3a0206" : "#050b33"), emissiveIntensity: 0.6 });
  }, [art, ready]);
  // cells drifting with the flow
  const N = 260;
  const cells = useMemo(() => { const R = rng(art ? 77 : 99);
    const m = new THREE.InstancedMesh(cellGeo, new THREE.MeshStandardMaterial({ color: art ? "#c4121c" : "#8e0a24", roughness: 0.35, emissive: "#2a0004" }), N);
    const d = Array.from({ length: N }, () => ({ u: R(), a: R() * 6.283, r: 0.45 + R() * 0.45, s: 0.055 + R() * 0.03, rx: R() * 6, ry: R() * 6, sp: 0.6 + R() * 0.8 }));
    return { m, d }; }, [art]);
  // camera: artery = gliding down with the flow; vein = slower, pushing up against gravity (we travel the curve backwards)
  const k = t / dur;
  const u = uIn ?? (art ? 0.04 + k * 0.42 : 0.62 - k * 0.22);
  const ahead = art ? u + 0.03 : u - 0.03;
  const pos = curve.getPointAt(clamp(u)), look = curve.getPointAt(clamp(ahead));
  const wob = Math.sin(t * 1.3) * 0.08;
  camera.position.set(pos.x + wob, pos.y, pos.z + Math.cos(t * 1.1) * 0.08); camera.lookAt(look); camera.rotateZ(roll);
  (camera as THREE.PerspectiveCamera).fov = 62; (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  scene.fog = new THREE.FogExp2(art ? "#1a0003" : "#01031a", art ? 0.11 : 0.12);
  scene.background = new THREE.Color(art ? "#1a0003" : "#01031a");
  const tmp = new THREE.Object3D(); const tg = new THREE.Vector3(), nrm = new THREE.Vector3(), bin = new THREE.Vector3();
  cells.d.forEach((c, i) => {
    const cu = ((c.u + (art ? 1 : -1) * t * 0.012 * c.sp) % 1 + 1) % 1;
    const p = curve.getPointAt(cu); curve.getTangentAt(cu, tg);
    nrm.set(0, 0, 1).cross(tg).normalize(); bin.copy(tg).cross(nrm).normalize();
    tmp.position.copy(p).addScaledVector(nrm, Math.cos(c.a) * c.r).addScaledVector(bin, Math.sin(c.a) * c.r);
    tmp.rotation.set(c.rx + t * 0.9, c.ry + t * 0.7, 0); const dc = tmp.position.distanceTo(camera.position); tmp.scale.setScalar(c.s * 1.6 * smooth((dc - 0.5) / 1.2)); tmp.updateMatrix(); cells.m.setMatrixAt(i, tmp.matrix);
  });
  cells.m.instanceMatrix.needsUpdate = true;
  return <>
    <ambientLight intensity={0.25} />
    <pointLight position={[pos.x, pos.y, pos.z]} intensity={art ? 9 : 10} distance={12} decay={1.4} color={art ? "#ffd0c0" : "#cfe0ff"} />
    <mesh geometry={tube} material={mat} />
    <primitive object={cells.m} />
  </>;
};

// ---------- 2. THE VEIN BETWEEN THE CALF MUSCLES ----------
export const RV = 0.5;                       // vein radius
export const VALVES = [-2.6, 0.2, 3.0];      // valve heights
const VEIN_H = 14;

export type VeinState = {
  sq: number;      // squeeze 0..1 (muscles bulge, vein pinches)
  flow: number;    // how far the blood has travelled up (units), cumulative
  valve: number;   // 1 = open (flaps along the wall), 0 = shut (flaps meet in the middle)
  pool: number;    // 0..1: still legs, cells sink and settle on the valves
  clot: number;    // 0..1: a clot grows in the middle valve's pocket
  cam: [number, number, number]; look: [number, number, number]; fov: number;
};

const Leaflet: React.FC<{ y: number; side: 1 | -1; open: number; mat: THREE.Material; geo: THREE.BufferGeometry }> = ({ y, side, open, mat, geo }) => {
  const a = THREE.MathUtils.degToRad(32 + open * 44); // 32° = shut (tips meet in the middle), 84° = open (lying along the wall)
  return <group position={[side * -RV * 0.98, y, 0]} scale={[side, 1, 1]}><group rotation={[0, 0, a]}>
    <mesh geometry={geo} material={mat} /></group></group>;
};

const Vein: React.FC<{ s: VeinState; t: number }> = ({ s, t }) => {
  const { camera, scene } = useThree();
  const ready = useTexReady();
  const mats = useMemo(() => {
    const mt = ready ? imgTex("TX01", 1, 1) : muscleTex(3), mb = muscleTex(4, true); mb.colorSpace = THREE.NoColorSpace;
    const muscle = new THREE.MeshPhysicalMaterial({ map: mt, bumpMap: mb, bumpScale: 2.2, roughness: 0.38, metalness: 0.0, clearcoat: 0.45, clearcoatRoughness: 0.35, sheen: 0.6, sheenColor: new THREE.Color("#ff9a7a"), emissive: new THREE.Color("#2a0204"), emissiveIntensity: 0.35 });
    const vt = ready ? imgTex("TX02", 1, 2) : vesselTex(9, "#2a4ad8", "rgba(110,150,255,0.35)", "rgba(190,215,255,0.5)", 0, 2, 4);
    const vein = new THREE.MeshStandardMaterial({ map: vt, color: "#7a96ff", transparent: true, opacity: 0.26, roughness: 0.18, side: THREE.DoubleSide, depthWrite: false,
      emissive: new THREE.Color("#0a1a7a"), emissiveIntensity: 0.6 });
    const inner = new THREE.MeshBasicMaterial({ color: "#0c1f86", transparent: true, opacity: 0.9, side: THREE.BackSide, depthWrite: false });
    const leaf = new THREE.MeshStandardMaterial({ color: "#f0cfc2", roughness: 0.3, transparent: true, opacity: 0.78, side: THREE.DoubleSide, emissive: new THREE.Color("#5a3a30"), emissiveIntensity: 0.25 });
    const cell = new THREE.MeshStandardMaterial({ color: "#c0121c", roughness: 0.32, emissive: new THREE.Color("#3a0006") });
    const fib = new THREE.LineBasicMaterial({ color: "#ffe6b0", transparent: true, opacity: 0.0 });
    return { muscle, vein, inner, leaf, cell, fib, rim: rimMat("#7fc4ff", 2.0, 1.4) };
  }, [ready]);
  // the vein: an open tube whose radius pinches where the muscles squeeze
  const tube = useMemo(() => new THREE.CylinderGeometry(RV, RV, VEIN_H, 64, 140, true), []);
  const base = useMemo(() => Float32Array.from((tube.attributes.position as THREE.BufferAttribute).array), [tube]);
  const pinchAt = (y: number) => Math.exp(-((y - 0.0) ** 2) / 2.2) * 0.62 + Math.exp(-((y + 3.6) ** 2) / 1.4) * 0.3;
  const p = tube.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
    const k = 1 - s.sq * pinchAt(y) + Math.sin(y * 3 + t * 2) * 0.012; p.setXYZ(i, x * k, y, z * k); }
  p.needsUpdate = true; tube.computeVertexNormals();
  // leaflet: a half disc hinged on the wall, reaching to the middle when shut
  const leafGeo = useMemo(() => { const L = RV / Math.cos(THREE.MathUtils.degToRad(32)) * 1.02;
    const g = new THREE.CircleGeometry(L, 40, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.scale(1, 1, RV / L * 0.97);
    const q = g.attributes.position as THREE.BufferAttribute; // cup it slightly
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, -0.18 * (z / RV) ** 2 * (x / L)); }
    g.computeVertexNormals(); return g; }, []);
  // muscles: tapered bundles either side, fibres along their length
  const bundles = useMemo(() => {
    const prof = (R: number, H: number) => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push(new THREE.Vector2(R * (0.08 + 0.92 * Math.pow(Math.sin(Math.PI * k), 0.85)), (k - 0.5) * H)); } return pts; };
    const L: { x: number; z: number; y: number; R: number; H: number; tilt: number; geo: THREE.LatheGeometry }[] = [];
    const R0 = rng(41); const spec: number[][] = [];
    for (let row = -3; row <= 3; row++) for (let col = 0; col < 3; col++) spec.push([1.05 + col * 0.75 + R0() * 0.2, -1.05 - col * 0.7 + R0() * 0.3, row * 2.4 + (col % 2) * 1.2 + R0() * 0.6, 0.62 + R0() * 0.32, 4.6 + R0() * 2.2, 10 + R0() * 16]);
    for (const side of [-1, 1]) for (const [x, z, y, R, H, tl] of spec) L.push({ x: side * x, z: z + (side > 0 ? 0.15 : 0), y: y + (side > 0 ? 0.6 : 0), R, H, tilt: side * tl, geo: new THREE.LatheGeometry(prof(R, H), 48) });
    return L;
  }, []);
  // blood cells inside the vein
  const N = 170;
  const cells = useMemo(() => { const R = rng(31);
    const m = new THREE.InstancedMesh(cellGeo, mats.cell, N);
    const d = Array.from({ length: N }, () => ({ y: (R() - 0.5) * VEIN_H, a: R() * 6.283, r: Math.sqrt(R()) * RV * 0.72, rx: R() * 6, ry: R() * 6, w: R(), s: 0.06 + R() * 0.025, c: R() < 0.33 }));
    return { m, d }; }, [mats]);
  const tmp = new THREE.Object3D();
  const half = VEIN_H / 2;
  cells.d.forEach((c, i) => {
    // flowing: travel up by s.flow (with a little per-cell lag), wrap around the vein's length
    let y = ((c.y + s.flow * (0.85 + c.w * 0.3) + half) % VEIN_H + VEIN_H) % VEIN_H - half;
    let r = c.r * (1 - s.sq * pinchAt(y) * 0.9), a = c.a + t * 0.3 * (c.w - 0.5);
    // pooling: sink onto the valve below and stack up in its pockets
    if (s.pool > 0) { const below = [...VALVES].reverse().find((v) => v < y) ?? -half; const rest = below + 0.12 + (c.w * 0.55) * (1 - Math.abs(Math.cos(c.a)) * 0.3);
      y = y + (Math.min(y, rest) - y) * 0 + (rest - y) * s.pool; r = r * (1 - s.pool * 0.15) + s.pool * RV * 0.55 * (0.6 + 0.4 * c.w); }
    // clot: a third of the cells near the middle valve get pulled into one sticky clump in its pocket
    if (s.clot > 0 && c.c) { const cx = -RV * 0.42 + Math.cos(c.a) * 0.18 * c.w, cy = VALVES[1] + 0.22 + c.w * 0.38, cz = Math.sin(c.a) * 0.2 * c.w;
      const k = smooth(clamp(s.clot * 1.6 - c.w * 0.6));
      const x0 = Math.cos(a) * r, z0 = Math.sin(a) * r; tmp.position.set(x0 + (cx - x0) * k, y + (cy - y) * k, z0 + (cz - z0) * k);
    } else tmp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const tumble = s.pool > 0.5 ? 0.15 : 1;
    tmp.rotation.set(c.rx + t * 1.1 * tumble, c.ry + t * 0.8 * tumble, 0); tmp.scale.setScalar(c.s); tmp.updateMatrix(); cells.m.setMatrixAt(i, tmp.matrix);
  });
  cells.m.instanceMatrix.needsUpdate = true;
  // fibrin strands in the clot
  const fibrin = useMemo(() => { const R = rng(55); const pts: number[] = [];
    for (let i = 0; i < 70; i++) { const a = new THREE.Vector3(-RV * 0.42 + (R() - 0.5) * 0.5, VALVES[1] + 0.15 + R() * 0.55, (R() - 0.5) * 0.45);
      const b = a.clone().add(new THREE.Vector3((R() - 0.5) * 0.5, (R() - 0.5) * 0.35, (R() - 0.5) * 0.4)); pts.push(a.x, a.y, a.z, b.x, b.y, b.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); return g; }, []);
  mats.fib.opacity = smooth(clamp(s.clot * 1.4 - 0.25)) * 0.85;
  // camera + world
  const cam = camera as THREE.PerspectiveCamera; cam.fov = s.fov; cam.position.set(...s.cam); cam.lookAt(...s.look); cam.updateProjectionMatrix();
  scene.background = new THREE.Color("#2a0306"); scene.fog = new THREE.Fog("#2a0306", 9, 22);
  return <>
    <ambientLight intensity={0.35} color="#ffd6d0" />
    <directionalLight position={[-3, 6, 5]} intensity={1.9} color="#fff1e6" />
    <directionalLight position={[4, -2, 3]} intensity={1.0} color="#ffb08a" />
    <pointLight position={[0, 1, -2.5]} intensity={12} distance={9} color="#6fb0ff" />
    <pointLight position={[2.5, -2, 4]} intensity={6} distance={10} color="#ff8a70" />
    {bundles.map((b, i) => { const bulge = 1 + s.sq * 0.28 * Math.exp(-((b.y) ** 2) / 30), shift = -Math.sign(b.x) * s.sq * 0.26;
      return <mesh key={i} geometry={b.geo} material={mats.muscle} position={[b.x + shift, b.y, b.z]} rotation={[0.05 * b.tilt / 6, 0, THREE.MathUtils.degToRad(b.tilt)]} scale={[bulge, 1, bulge]} />; })}
    <mesh geometry={tube} material={mats.inner} />
    <primitive object={cells.m} />
    {VALVES.map((v) => <React.Fragment key={v}>
      <Leaflet y={v} side={1} open={s.valve} mat={mats.leaf} geo={leafGeo} />
      <Leaflet y={v} side={-1} open={s.valve} mat={mats.leaf} geo={leafGeo} />
    </React.Fragment>)}
    <lineSegments geometry={fibrin} material={mats.fib} />
    <mesh geometry={tube} material={mats.vein} />
    <mesh geometry={tube} material={mats.rim} scale={[1.02, 1, 1.02]} />
  </>;
};

// ---------- canvases ----------
export const TunnelView: React.FC<{ t: number; kind: "artery" | "vein"; dur: number; u?: number; roll?: number }> = (p) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} camera={{ fov: 62, near: 0.05, far: 60, position: [0, 0, 0] }} gl={{ antialias: true }}><Tunnel {...p} /></ThreeCanvas>;
};
export const VeinView: React.FC<{ s: VeinState; t: number }> = (p) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height} camera={{ fov: 30, near: 0.1, far: 60, position: [0, 0.6, 11] }} gl={{ antialias: true }}><Vein {...p} /></ThreeCanvas>;
};

// ---------- demo reel of the body scenes (timed like the VO beats, without titles) ----------
// 0–6 artery down · 5.3–6.3 opening into the vein · 6–10 vein up · 10–14 valves · 14–21 squeeze + snap shut · 21–25 still, pooling · 25–29 clot
export const BODY_DEMO_FRAMES = 29 * 30;
export const BodyDemo: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  // vein long view state from time
  const sqIn = ease(t, 14.2, 15.6), sqOut = ease(t, 17.6, 18.3); const sq = sqIn * (1 - sqOut);
  const idle = t < 14 ? 0.5 + 0.5 * Math.sin((t - 10) * 1.6) : 0;  // gentle valve breathing while we look
  const valve = t < 14 ? 0.55 + 0.45 * idle : t < 17.6 ? ease(t, 14.4, 15.0) : 1 - ease(t, 17.7, 17.95);
  const flow = (t - 10) * 0.35 + ease(t, 14.4, 17.4) * 4.2 * (t > 14 ? 1 : 0);
  const pool = ease(t, 21.2, 24.2), clot = ease(t, 25.2, 28.6);
  const ps = clamp((t - 10) / 19);
  const cam: [number, number, number] = t < 14 ? [Math.sin(t * 0.4) * 0.4, 0.9 - (t - 10) * 0.06, 9.6 - (t - 10) * 0.35]
    : t < 21 ? [0.25 + Math.sin(t * 0.5) * 0.15, 0.6 - sq * 0.25, 8.2 - sq * 0.8]
    : t < 25 ? [0.1, 0.9 - (t - 21) * 0.4, 7.8 - (t - 21) * 0.4]
    : [-0.5 + (t - 25) * 0.05, VALVES[1] + 0.9, 4.2 - (t - 25) * 0.35];
  const look: [number, number, number] = t < 25 ? [0, t < 21 ? 0 : -1.2 + (1 - pool) * 1.2, 0] : [-RV * 0.4, VALVES[1] + 0.35, 0];
  const s: VeinState = { sq, flow, valve, pool, clot, cam, look, fov: t < 25 ? 30 : 34 };
  void ps;
  const open = clamp((t - 5.3) / 1.0); // circular opening from the artery into the vein
  return <AbsoluteFill style={{ background: "#000" }}>
    {t < 6.3 ? <AbsoluteFill><TunnelView t={t} kind="artery" dur={6.3} /></AbsoluteFill> : null}
    {t >= 5.3 && t < 10 ? <AbsoluteFill style={{ clipPath: `circle(${smooth(open) * 75}% at 50% 47%)` }}><TunnelView t={t - 5.3} kind="vein" dur={4.7} /></AbsoluteFill> : null}
    {t >= 10 ? <AbsoluteFill><VeinView s={s} t={t} /></AbsoluteFill> : null}
    {/* soft vignette like the reference */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>;
};
