"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Raycaster,
  Vector2,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createStage, damp } from "@/lib/three/stage";
import type { TowerCourse } from "@/components/LessonTower";

const THICKNESS = 0.2;
const PITCH = 0.25;
const SPACING = 2.15;
const GOLD = new Color("#f5b82e");
const EMPTY = new Color("#1b2236");

interface Props {
  courses: TowerCourse[];
  selectedKey: string | null;
  nextKey: string | null;
  onSelect: (key: string | null) => void;
  onOpen: (key: string) => void;
}

interface Slab {
  key: string;
  mesh: Mesh<RoundedBoxGeometry, MeshStandardMaterial>;
  restY: number;
  delay: number;
  done: boolean;
}

export default function LessonTowerScene(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    latest.current = props;
    redraw.current();
  });

  const { courses } = props;

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const maxLessons = Math.max(...courses.map((c) => c.lessons.length));
    const towerHeight = maxLessons * PITCH;
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
    camera.position.set(9, 8, 14);
    camera.lookAt(0, towerHeight / 2 - 0.1, 0);

    const group = new Group();
    const slabs: Slab[] = [];
    let sway = 0;

    const stage = createStage({
      container,
      camera,
      onResize: (w, h) => {
        const aspect = w / h;
        const halfH = Math.max(towerHeight / 2 + 1.05, 4.6 / aspect);
        camera.top = halfH;
        camera.bottom = -halfH;
        camera.left = -halfH * aspect;
        camera.right = halfH * aspect;
        camera.updateProjectionMatrix();
      },
      onFrame: (dt, time) => {
        const { selectedKey, nextKey } = latest.current;
        group.rotation.y = damp(group.rotation.y, sway * 0.16, 4, dt);
        for (const slab of slabs) {
          const { mesh } = slab;
          if (dt > 1 || time > slab.delay) {
            mesh.position.y = damp(mesh.position.y, slab.restY, 7, dt);
            mesh.material.opacity = damp(mesh.material.opacity, 1, 8, dt);
          }
          const selected = slab.key === selectedKey;
          mesh.position.z = damp(mesh.position.z, selected ? 0.55 : 0, 12, dt);
          const glow = selected
            ? 0.55
            : slab.key === nextKey
              ? 0.4 + Math.sin(time * 2.6) * 0.2
              : slab.done
                ? 0.22
                : 0;
          mesh.material.emissiveIntensity = damp(mesh.material.emissiveIntensity, glow, 12, dt);
        }
      },
    });
    if (!stage) return;

    const geometry = new RoundedBoxGeometry(1.5, THICKNESS, 1.15, 3, 0.05);
    courses.forEach((course, ci) => {
      const accent = new Color(course.accent);
      course.lessons.forEach((lesson, li) => {
        const isNext = lesson.key === latest.current.nextKey;
        const material = new MeshStandardMaterial({
          color: isNext ? GOLD : lesson.done ? accent : EMPTY.clone().lerp(accent, 0.16),
          emissive: isNext ? GOLD : accent,
          emissiveIntensity: 0,
          roughness: 0.42,
          metalness: 0.1,
          transparent: true,
          opacity: 0,
        });
        const mesh = new Mesh(geometry, material);
        const restY = li * PITCH;
        mesh.position.set((ci - (courses.length - 1) / 2) * SPACING, restY + 2.4, 0);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.key = lesson.key;
        group.add(mesh);
        slabs.push({ key: lesson.key, mesh, restY, delay: 0.1 + ci * 0.12 + li * 0.035, done: lesson.done });
      });
    });

    const key = new DirectionalLight("#fff3dc", 3);
    key.position.set(-5, 9, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
    stage.scene.add(group, key, new AmbientLight("#93a6dc", 1.3));

    redraw.current = stage.invalidate;
    stage.invalidate();

    const raycaster = new Raycaster();
    const ndc = new Vector2();
    const pick = (e: PointerEvent | MouseEvent): string | null => {
      const rect = container.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(group.children)[0]?.object.userData.key ?? null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      sway = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const hit = pick(e);
      container.style.cursor = hit ? "pointer" : "";
      if (hit !== latest.current.selectedKey) latest.current.onSelect(hit);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sway = 0;
      latest.current.onSelect(null);
    };
    // マウスは1クリックで開く。タッチは1回目で選び、2回目で開く
    let touch = false;
    const onDown = (e: PointerEvent) => {
      touch = e.pointerType !== "mouse";
    };
    const onClick = (e: MouseEvent) => {
      const hit = pick(e);
      if (hit && (!touch || hit === latest.current.selectedKey)) latest.current.onOpen(hit);
      else latest.current.onSelect(hit);
    };
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointerdown", onDown);
    container.addEventListener("click", onClick);

    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("click", onClick);
      redraw.current = () => {};
      slabs.forEach((s) => s.mesh.material.dispose());
      geometry.dispose();
      stage.dispose();
    };
  }, [courses]);

  return <div ref={ref} className="w-full h-full" aria-hidden="true" />;
}
