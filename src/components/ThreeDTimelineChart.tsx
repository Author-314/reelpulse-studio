"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Box, Layers, Move3d, RotateCcw } from "lucide-react";
import type { DailyMetricPoint, PlatformFilter } from "@/lib/types";
import { formatCompact, formatNumber } from "@/lib/format";

type CameraPreset = "stage" | "iso" | "side";

export function ThreeDTimelineChart({
  data,
  platformFilter,
}: {
  data: DailyMetricPoint[];
  platformFilter: PlatformFilter;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>("stage");
  const [hovered, setHovered] = useState<{
    point: DailyMetricPoint;
    x: number;
    y: number;
    maxLeft: number;
  } | null>(null);
  const [webglError, setWebglError] = useState(false);

  const cameraTargetRef = useRef({ theta: 0.42, phi: 0.92, radius: 22 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, theta: 0.42, phi: 0.92 });

  useEffect(() => {
    if (preset === "stage") {
      cameraTargetRef.current = { theta: 0.36, phi: 0.94, radius: 21.5 };
    } else if (preset === "iso") {
      cameraTargetRef.current = { theta: 0.72, phi: 0.68, radius: 23.5 };
    } else {
      cameraTargetRef.current = { theta: 0.03, phi: 1.28, radius: 21.5 };
    }
  }, [preset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || data.length === 0) return;

    // Downsample evenly to keep 3D skyline crisp & readable (max 28 columns)
    const maxCols = 28;
    const step = Math.max(1, Math.ceil(data.length / maxCols));
    const sampled: DailyMetricPoint[] = [];
    for (let i = 0; i < data.length; i += step) {
      sampled.push(data[i]);
    }
    if (sampled[sampled.length - 1]?.date !== data[data.length - 1]?.date) {
      sampled.push(data[data.length - 1]);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const lookAt = new THREE.Vector3(0, 2.2, 0);

    // Studio lighting rig
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(10, 18, 12);
    scene.add(keyLight);

    const ytRim = new THREE.PointLight(0xff3b5c, 4.2, 34, 1.4);
    ytRim.position.set(-10, 7, 6);
    scene.add(ytRim);

    const fbRim = new THREE.PointLight(0x38bdf8, 4.0, 34, 1.4);
    fbRim.position.set(10, 8, -8);
    scene.add(fbRim);

    const igRim = new THREE.PointLight(0xf97316, 2.8, 28, 1.5);
    igRim.position.set(0, 5, 10);
    scene.add(igRim);

    // Reflective obsidian plinth & subtle glowing grid
    const spanX = 18.5;
    const depthZ = 5.4;
    const baseGeo = new THREE.BoxGeometry(spanX + 2.2, 0.28, depthZ + 2.2);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1220,
      metalness: 0.65,
      roughness: 0.25,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.16;
    scene.add(baseMesh);

    const grid = new THREE.GridHelper(24, 24, 0x334155, 0x1e293b);
    grid.position.y = -0.01;
    const gMat = grid.material as THREE.Material;
    gMat.transparent = true;
    gMat.opacity = 0.45;
    scene.add(grid);

    // Subtle edge glow bar around plinth
    const edgeGeo = new THREE.EdgesGeometry(baseGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
    });
    const edgeLine = new THREE.LineSegments(edgeGeo, edgeMat);
    edgeLine.position.y = -0.16;
    scene.add(edgeLine);

    // Compute scale
    const activePlatforms: Array<"youtube" | "instagram" | "facebook"> =
      platformFilter === "all" ? ["youtube", "instagram", "facebook"] : [platformFilter];

    const maxVal = Math.max(
      1,
      ...sampled.flatMap((d) => activePlatforms.map((p) => d[p]))
    );
    const maxBarHeight = 6.2;

    const palette: Record<"youtube" | "instagram" | "facebook", { color: number; emissive: number; z: number }> = {
      youtube: { color: 0xff3b5c, emissive: 0x881337, z: 1.5 },
      instagram: { color: 0xf97316, emissive: 0x7c2d12, z: 0 },
      facebook: { color: 0x38bdf8, emissive: 0x0c4a6e, z: -1.5 },
    };

    const barWidth = Math.min(0.46, (spanX / Math.max(sampled.length, 1)) * 0.62);
    const barDepth = activePlatforms.length === 1 ? 1.15 : 0.72;
    const barsGroup = new THREE.Group();
    const interactiveMeshes: THREE.Mesh[] = [];

    // Share geometries & cap material across all bars to reduce WebGL allocations
    const sharedBarGeo = new THREE.BoxGeometry(barWidth, 1, barDepth);
    sharedBarGeo.translate(0, 0.5, 0);
    const sharedCapGeo = new THREE.BoxGeometry(barWidth * 1.02, 0.06, barDepth * 1.02);
    const sharedCapMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
    });

    sampled.forEach((point, idx) => {
      const t = sampled.length === 1 ? 0.5 : idx / (sampled.length - 1);
      const x = (t - 0.5) * spanX;

      activePlatforms.forEach((plat) => {
        const val = point[plat];
        const targetH = Math.max(0.14, (val / maxVal) * maxBarHeight);
        const cfg = palette[plat];
        const z = activePlatforms.length === 1 ? 0 : cfg.z;

        const mat = new THREE.MeshPhysicalMaterial({
          color: cfg.color,
          emissive: cfg.emissive,
          emissiveIntensity: 0.45,
          metalness: 0.32,
          roughness: 0.22,
          clearcoat: 0.9,
          clearcoatRoughness: 0.14,
          transparent: true,
          opacity: 0.92,
        });

        const mesh = new THREE.Mesh(sharedBarGeo, mat);
        mesh.position.set(x, 0, z);
        mesh.scale.set(1, 0.05, 1);
        mesh.userData = {
          point,
          platform: plat,
          targetHeight: targetH,
          baseEmissive: 0.45,
          delay: idx * 0.025,
        };
        barsGroup.add(mesh);
        interactiveMeshes.push(mesh);

        const cap = new THREE.Mesh(sharedCapGeo, sharedCapMat);
        cap.position.y = 1.0;
        mesh.add(cap);
      });
    });

    scene.add(barsGroup);

    // Subtle floating telemetry particles
    const partCount = 70;
    const positions = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 0.8 + Math.random() * 7.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.08,
      transparent: true,
      opacity: 0.35,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let currentHoveredDate: string | null = null;

    const currentCam = { ...cameraTargetRef.current };
    const startTime = performance.now();
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDraggingRef.current) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        cameraTargetRef.current.theta = dragStartRef.current.theta - dx * 0.007;
        cameraTargetRef.current.phi = Math.max(
          0.35,
          Math.min(1.38, dragStartRef.current.phi - dy * 0.006)
        );
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        const pt = hitMesh.userData.point as DailyMetricPoint;
        currentHoveredDate = pt.date;
        setHovered({
          point: pt,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          maxLeft: Math.max(12, rect.width - 236),
        });
        renderer.domElement.style.cursor = "pointer";
      } else {
        currentHoveredDate = null;
        setHovered(null);
        renderer.domElement.style.cursor = isDraggingRef.current ? "grabbing" : "grab";
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        theta: cameraTargetRef.current.theta,
        phi: cameraTargetRef.current.phi,
      };
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
      renderer.domElement.style.cursor = "grab";
    };

    const onPointerLeave = () => {
      isDraggingRef.current = false;
      currentHoveredDate = null;
      setHovered(null);
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const elapsed = (now - startTime) / 1000;

      // Smooth damped camera orbit
      const sway = prefersReduced || isDraggingRef.current ? 0 : Math.sin(elapsed * 0.25) * 0.04;
      currentCam.theta += (cameraTargetRef.current.theta + sway - currentCam.theta) * 0.08;
      currentCam.phi += (cameraTargetRef.current.phi - currentCam.phi) * 0.08;
      currentCam.radius += (cameraTargetRef.current.radius - currentCam.radius) * 0.08;

      camera.position.set(
        currentCam.radius * Math.sin(currentCam.phi) * Math.sin(currentCam.theta),
        currentCam.radius * Math.cos(currentCam.phi) + 1.4,
        currentCam.radius * Math.sin(currentCam.phi) * Math.cos(currentCam.theta)
      );
      camera.lookAt(lookAt);

      // Animate rising 3D bars + hover highlight
      for (const mesh of interactiveMeshes) {
        const u = mesh.userData as {
          point: DailyMetricPoint;
          targetHeight: number;
          baseEmissive: number;
          delay: number;
        };
        const prog = prefersReduced ? 1 : Math.min(1, Math.max(0, (elapsed - u.delay) * 1.9));
        const eased = 1 - Math.pow(1 - prog, 3);
        const isHot = currentHoveredDate === u.point.date;
        const h = u.targetHeight * eased * (isHot ? 1.04 : 1);
        mesh.scale.y = Math.max(0.05, h);

        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        const targetEm = isHot ? 1.15 : currentHoveredDate ? 0.16 : u.baseEmissive;
        const targetOp = isHot ? 1 : currentHoveredDate ? 0.45 : 0.92;
        mat.emissiveIntensity += (targetEm - mat.emissiveIntensity) * 0.16;
        mat.opacity += (targetOp - mat.opacity) * 0.16;
      }

      if (!prefersReduced) {
        particles.rotation.y = elapsed * 0.025;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geos.add(mesh.geometry);
        if (Array.isArray(mesh.material)) mesh.material.forEach((x) => mats.add(x));
        else if (mesh.material) mats.add(mesh.material);
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [data, platformFilter]);

  return (
    <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Move3d className="h-4 w-4 text-[#38BDF8]" />
            <h2 className="font-display text-lg font-semibold text-white">
              3D Cross-Platform Views Skyline
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Drag to orbit in 3D · Hover any column for daily YouTube, Instagram &amp; Facebook breakdown
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-[11px] sm:flex">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#FF3B5C] shadow-[0_0_8px_#FF3B5C]" />
              YouTube
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#F97316] shadow-[0_0_8px_#F97316]" />
              Instagram
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
              Facebook
            </span>
          </div>

          <div className="flex items-center rounded-xl border border-white/10 bg-[#070B13]/80 p-1 text-[11px]">
            {(
              [
                { id: "stage", label: "3D Stage", icon: Box },
                { id: "iso", label: "Isometric", icon: Layers },
                { id: "side", label: "Front", icon: RotateCcw },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreset(id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                  preset === id
                    ? "bg-white/12 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {webglError ? (
        <div className="flex h-[320px] items-center justify-center rounded-2xl border border-white/10 bg-[#080C15] text-sm text-slate-400">
          WebGL is disabled in this browser. Switch to Analytics Studio for 2D charts.
        </div>
      ) : (
        <div className="studio-grid-bg relative h-[320px] w-full overflow-hidden rounded-2xl border border-white/[0.06] sm:h-[370px]">
          <div ref={containerRef} className="h-full w-full touch-none" />

          {hovered && (
            <div
              className="pointer-events-none absolute z-20 w-56 rounded-2xl border border-white/15 bg-[#080D18]/92 p-3.5 text-xs shadow-2xl backdrop-blur-xl"
              style={{
                left: Math.min(Math.max(hovered.x + 14, 12), hovered.maxLeft),
                top: Math.max(hovered.y - 120, 12),
              }}
            >
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="font-display font-semibold text-white">
                  {hovered.point.label}
                </span>
                <span className="tabular-nums font-semibold text-emerald-400">
                  {formatCompact(hovered.point.total)}
                </span>
              </div>
              <div className="space-y-1.5 tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" /> YouTube
                  </span>
                  <span className="font-medium text-white">
                    {formatNumber(hovered.point.youtube)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-[#F97316]" /> Instagram
                  </span>
                  <span className="font-medium text-white">
                    {formatNumber(hovered.point.instagram)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Facebook
                  </span>
                  <span className="font-medium text-white">
                    {formatNumber(hovered.point.facebook)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1.5 text-[11px] text-slate-400">
                  <span>Watch time</span>
                  <span>{hovered.point.watchHours} h</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
