"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { TrafficSourceItem } from "@/lib/types";
import { formatCompact } from "@/lib/format";

export function ThreeDTrafficRing({
  sources,
}: {
  sources: TrafficSourceItem[];
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);
  const active = sources.find((s) => s.key === selectedKey) ?? sources[0] ?? null;
  const hoveredKeyRef = useRef<string | null>(active?.key || null);

  useEffect(() => {
    hoveredKeyRef.current = active?.key || null;
  }, [active]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || sources.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const w = container.clientWidth || 320;
    const h = container.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(0, 4.4, 8.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xcbd5e1, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(5, 10, 8);
    scene.add(key);
    const back = new THREE.PointLight(0x38bdf8, 3.2, 24);
    back.position.set(-6, 3, -5);
    scene.add(back);

    const ringGroup = new THREE.Group();
    const total = sources.reduce((a, s) => a + s.views, 0) || 1;
    const meshes: THREE.Mesh[] = [];
    let angle = 0;
    const innerR = 1.65;
    const outerR = 2.65;
    const gap = 0.045;

    sources.slice(0, 8).forEach((src) => {
      const sweep = Math.max(0.12, (src.views / total) * Math.PI * 2 - gap);
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, angle, angle + sweep, false);
      shape.absarc(0, 0, innerR, angle + sweep, angle, true);
      shape.closePath();

      const depth = 0.42 + (src.views / total) * 0.72;
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.04,
        bevelSegments: 3,
        curveSegments: 24,
      });
      geo.rotateX(-Math.PI / 2);

      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(src.color),
        emissive: new THREE.Color(src.color),
        emissiveIntensity: 0.28,
        metalness: 0.35,
        roughness: 0.2,
        clearcoat: 0.9,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { src };
      ringGroup.add(mesh);
      meshes.push(mesh);
      angle += sweep + gap;
    });

    scene.add(ringGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);

    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const s = (hits[0].object as THREE.Mesh).userData.src as TrafficSourceItem;
        hoveredKeyRef.current = s.key;
        setSelectedKey(s.key);
        renderer.domElement.style.cursor = "pointer";
      } else {
        renderer.domElement.style.cursor = "default";
      }
    };
    renderer.domElement.addEventListener("pointermove", onMove);

    const onResize = () => {
      const nw = container.clientWidth || 320;
      const nh = container.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const t0 = performance.now();
    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const t = (now - t0) / 1000;
      if (!prefersReduced) ringGroup.rotation.y = t * 0.2;
      for (const m of meshes) {
        const s = m.userData.src as TrafficSourceItem;
        const isHot = s.key === hoveredKeyRef.current;
        const targetY = isHot ? 0.34 : 0;
        m.position.y += (targetY - m.position.y) * 0.14;
        const mat = m.material as THREE.MeshPhysicalMaterial;
        mat.emissiveIntensity += ((isHot ? 0.85 : 0.22) - mat.emissiveIntensity) * 0.14;
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onMove);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      renderer.dispose();
    };
  }, [sources]);

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-center">
      <div className="relative h-[290px] w-full lg:col-span-5">
        {webglError ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-white/10 bg-[#080C15] px-4 text-center text-xs text-slate-400">
            WebGL unavailable — select any traffic source on the right.
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full" />
        )}
        {active && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
            <div className="rounded-xl border border-white/12 bg-[#070B13]/85 px-3.5 py-2 text-center backdrop-blur-md">
              <div className="text-[11px] text-slate-400">{active.label}</div>
              <div className="font-display tabular-nums text-lg font-bold text-white">
                {active.sharePct}%{" "}
                <span className="text-xs font-normal text-slate-400">
                  ({formatCompact(active.views)})
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2.5 lg:col-span-7">
        {sources.map((src) => {
          const isHot = active?.key === src.key;
          return (
            <button
              key={src.key}
              type="button"
              onMouseEnter={() => {
                hoveredKeyRef.current = src.key;
                setSelectedKey(src.key);
              }}
              onClick={() => {
                hoveredKeyRef.current = src.key;
                setSelectedKey(src.key);
              }}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                isHot
                  ? "border-white/20 bg-white/[0.08]"
                  : "border-white/[0.06] bg-white/[0.025] hover:bg-white/[0.05]"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: src.color,
                      boxShadow: `0 0 10px ${src.color}`,
                    }}
                  />
                  <span className="font-medium text-white">{src.label}</span>
                  <span className="hidden text-[11px] text-slate-500 sm:inline">
                    {src.description}
                  </span>
                </div>
                <div className="tabular-nums flex items-center gap-2.5 shrink-0">
                  <span className="text-slate-400">{formatCompact(src.views)}</span>
                  <span className="font-semibold text-white">{src.sharePct}%</span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(2, src.sharePct)}%`,
                    backgroundColor: src.color,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
