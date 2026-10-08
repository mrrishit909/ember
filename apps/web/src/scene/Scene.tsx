"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { minutesAt, mulberry32 } from "@ember/domain";
import type { Data } from "../data";
import { base } from "../data";
import { live, state, useStore } from "../store";

const U = 1 / 100; // 1 scene unit = 100 m
// Palette: Charcoal #11100F, Ash #8C8982, Smoke #34312E, Ember #F04A23, Fire Gold #FFB33A, Forest #233A29, Emergency White #F1EEE7.
const terrainVert = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const terrainFrag = `
uniform float uMinutes; uniform float uWindDir; uniform float uWindSpeed; uniform float uDryness;
varying vec3 vW;
float perimeterR(float angleDeg){
  float baseRate = 0.4 + (uDryness/100.0)*1.6;
  float base = baseRate * pow(max(uMinutes,0.001), 0.75);
  float rel = mod(angleDeg - uWindDir + 360.0, 360.0); float da = min(rel, 360.0-rel);
  float windFactor = 1.0 + (uWindSpeed/40.0) * cos(radians(da));
  return max(5.0, base*windFactor);
}
void main(){
  float dist = length(vW.xz); float angle = degrees(atan(vW.x, vW.z));
  float r = perimeterR(angle);
  vec3 forest = vec3(0.137,0.227,0.161); vec3 ash = vec3(0.549,0.537,0.510); vec3 ember = vec3(0.941,0.29,0.141); vec3 gold = vec3(1.0,0.702,0.227);
  float inside = step(dist, r);
  float edge = 1.0 - smoothstep(0.0, 18.0, abs(dist - r));
  vec3 col = mix(forest, ash, inside);
  col = mix(col, gold, edge * 0.85);
  col = mix(col, ember, edge * smoothstep(0.0, 1.0, 1.0 - dist / max(r,1.0)) * 0.3);
  gl_FragColor = vec4(col, 1.0);
}`;

function Terrain() {
  const geo = useMemo(() => new THREE.PlaneGeometry(2600, 2600, 1, 1).rotateX(-Math.PI / 2), []);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: terrainVert, fragmentShader: terrainFrag, uniforms: { uMinutes: { value: 0 }, uWindDir: { value: 90 }, uWindSpeed: { value: 20 }, uDryness: { value: 60 } } }), []);
  useFrame(() => { const s = state; mat.uniforms.uMinutes.value = minutesAt(s.t); mat.uniforms.uWindDir.value = s.windDir; mat.uniforms.uWindSpeed.value = s.windSpeed; mat.uniforms.uDryness.value = s.dryness; });
  return <group scale={U}><mesh geometry={geo} material={mat} /></group>;
}

function Trees() {
  const gltf = useLoader(GLTFLoader, `${base}/models/tree.glb`);
  const geo = useMemo(() => { let m: THREE.Mesh | null = null; gltf.scene.traverse((o) => { if (!m && o.name === "TreeTier1" && (o as THREE.Mesh).isMesh) m = o as THREE.Mesh; }); return (m as unknown as THREE.Mesh).geometry; }, [gltf]);
  const seeds = useMemo(() => { const r = mulberry32(44), out: { x: number; z: number }[] = []; for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 1100; out.push({ x: Math.sin(a) * d, z: Math.cos(a) * d }); } return out; }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const im = ref.current; if (!im) return; const d = new THREE.Object3D(), white = new THREE.Color(1, 1, 1);
    seeds.forEach((s, i) => { d.position.set(s.x * U, 0, s.z * U); d.scale.setScalar(0.12); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, white); });
    im.instanceMatrix.needsUpdate = true;
  }, [seeds]);
  useFrame(() => {
    const im = ref.current; if (!im || !im.instanceColor) return; const col = new THREE.Color(), s = state, minutes = minutesAt(s.t);
    seeds.forEach((sd, i) => {
      const dist = Math.hypot(sd.x, sd.z), angle = (Math.atan2(sd.x, sd.z) * 180) / Math.PI;
      const rel = (((angle - s.windDir) % 360) + 360) % 360, da = Math.min(rel, 360 - rel);
      const r = Math.max(5, (0.4 + (s.dryness / 100) * 1.6) * Math.pow(Math.max(minutes, 0.001), 0.75) * (1 + (s.windSpeed / 40) * Math.cos((da * Math.PI) / 180)));
      im.setColorAt(i, dist <= r ? col.set("#34312E") : col.set("#233A29"));
    });
    im.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), seeds.length]} frustumCulled={false} />;
}

function Structures({ data }: { data: Data }) {
  const gltf = useLoader(GLTFLoader, `${base}/models/house.glb`);
  const geo = useMemo(() => { let m: THREE.Mesh | null = null; gltf.scene.traverse((o) => { if (!m && o.name === "HouseBody" && (o as THREE.Mesh).isMesh) m = o as THREE.Mesh; }); return (m as unknown as THREE.Mesh).geometry; }, [gltf]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const im = ref.current; if (!im) return; const d = new THREE.Object3D(), white = new THREE.Color(1, 1, 1);
    data.structures.forEach((st, i) => { d.position.set(st.x * U, 0.015, st.z * U); d.scale.setScalar(0.18); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, white); });
    im.instanceMatrix.needsUpdate = true;
  }, [data]);
  useFrame(() => {
    const im = ref.current; if (!im || !im.instanceColor) return; const col = new THREE.Color(), s = state, minutes = minutesAt(s.t);
    data.structures.forEach((st, i) => {
      const dist = Math.hypot(st.x, st.z), angle = (Math.atan2(st.x, st.z) * 180) / Math.PI;
      const rel = (((angle - s.windDir) % 360) + 360) % 360, da = Math.min(rel, 360 - rel);
      const r = Math.max(5, (0.4 + (s.dryness / 100) * 1.6) * Math.pow(Math.max(minutes, 0.001), 0.75) * (1 + (s.windSpeed / 40) * Math.cos((da * Math.PI) / 180)));
      const buffer = 400, outside = Math.min(1, Math.max(0, 1 - (dist - r) / buffer));
      const risk = dist <= r ? 1 : (s.suppression ? outside * 0.5 : outside);
      im.setColorAt(i, col.setHSL(0.33 - risk * 0.33, 0.7, 0.4 + risk * 0.1));
    });
    im.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), data.structures.length]} frustumCulled={false} />;
}

function Rig() {
  const { camera } = useThree(), want = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = state;
    if (!s.introDone) want.set(0.5, 1.2 + live.rise * 10, 2 + live.rise * 3);
    else want.set(0, 4.5, 4.5);
    const k = s.reduced ? 1 : 1 - Math.exp(-dt * 2.4);
    camera.position.lerp(want, k); (camera as THREE.PerspectiveCamera).lookAt(0, 0, 0);
  });
  return null;
}

function Lifecycle() {
  const { setFrameloop, gl } = useThree();
  useEffect(() => {
    const vis = () => setFrameloop(document.hidden ? "never" : "always");
    const lost = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", vis); gl.domElement.addEventListener("webglcontextlost", lost);
    return () => { document.removeEventListener("visibilitychange", vis); gl.domElement.removeEventListener("webglcontextlost", lost); };
  }, [setFrameloop, gl]);
  return null;
}

declare global { interface Window { __emberData?: Data; __emberStats?: () => unknown } }
function Stats() {
  const gl = useThree((s) => s.gl);
  useEffect(() => { window.__emberStats = () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }); }, [gl]);
  return null;
}

export default function Scene({ data }: { data: Data }) {
  useStore();
  window.__emberData = data;
  return (
    <Canvas className="stage" data-testid="stage" dpr={[1, 1.5]} camera={{ fov: 50, near: 0.05, far: 60, position: [0, 10, 10] }} gl={{ antialias: false, powerPreference: "high-performance" }} onCreated={({ gl }) => gl.setClearColor("#11100F")}>
      <ambientLight intensity={0.6} color="#8C8982" /><directionalLight position={[8, 12, 6]} intensity={1.4} color="#F1EEE7" />
      <Rig /><Terrain /><Trees /><Structures data={data} /><Lifecycle /><Stats />
    </Canvas>
  );
}
