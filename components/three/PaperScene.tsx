"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
} from "three";
import { createStage, damp } from "@/lib/three/stage";
import { createPaperTexture, papers } from "@/lib/three/paperTextures";

/** 揃った時の位置。手前から 志望理由書・活動報告書・自由記述・任意提出資料 */
const REST = [
  { p: [-1.3, -1.15, 1.2], r: [0, 0, 0.05] },
  { p: [-0.45, -0.3, 0.45], r: [0, 0, 0.0] },
  { p: [0.45, 0.66, -0.3], r: [0, 0, -0.05] },
  { p: [1.4, 1.62, -1.05], r: [0, 0, -0.1] },
] as const;

/** 登場する前の、散らばった位置 */
const SCATTER = [
  { p: [-1.6, -2.8, 2], r: [0.9, -0.8, 0.7] },
  { p: [-1.6, 3.6, -1], r: [-0.8, 0.6, -0.9] },
  { p: [2.4, -3, 0.6], r: [0.7, 0.9, -0.8] },
  { p: [2.8, 3.6, -3], r: [-0.6, -0.9, 0.9] },
] as const;

export default function PaperScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const camera = new PerspectiveCamera(30, 1, 0.1, 60);
    const group = new Group();
    const pointer = { x: 0, y: 0 };
    const progress = papers.map(() => 0);
    const materials: MeshStandardMaterial[] = [];

    const stage = createStage({
      container,
      camera,
      onResize: (w, h) => {
        camera.aspect = w / h;
        // 縦長でも横長でも、4枚が収まる距離まで下がる
        camera.position.set(0, 0, Math.max(13.2, 12.4 / camera.aspect));
        camera.updateProjectionMatrix();
      },
      onFrame: (dt, time) => {
        group.rotation.y = damp(group.rotation.y, -0.42 + pointer.x * 0.08, 4, dt);
        group.rotation.x = damp(group.rotation.x, -0.1 + pointer.y * 0.07, 4, dt);
        group.children.forEach((sheet, i) => {
          if (dt > 1 || time > 0.15 + i * 0.14) progress[i] = damp(progress[i], 1, 2.6, dt);
          const k = progress[i];
          // 枠の端で切れて見えないよう、枠内に入ってから浮かび上がらせる
          materials[i].opacity = Math.min(1, Math.max(0, (k - 0.45) / 0.35));
          const a = SCATTER[i];
          const b = REST[i];
          const bob = Math.sin(time * 0.8 + i * 1.3) * 0.05;
          sheet.position.set(
            a.p[0] + (b.p[0] - a.p[0]) * k,
            a.p[1] + (b.p[1] - a.p[1]) * k + bob,
            a.p[2] + (b.p[2] - a.p[2]) * k
          );
          sheet.rotation.set(
            a.r[0] + (b.r[0] - a.r[0]) * k,
            a.r[1] + (b.r[1] - a.r[1]) * k,
            a.r[2] + (b.r[2] - a.r[2]) * k
          );
        });
      },
    });
    if (!stage) return;

    // 平らな板に見えないよう、紙をわずかに反らせる
    const geometry = new PlaneGeometry(2.6, 3.677, 24, 32);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 1.3;
      const y = pos.getY(i) / 1.84;
      pos.setZ(i, 0.1 * x * x + 0.07 * Math.max(0, -y) ** 2 * (1 + x));
    }
    geometry.computeVertexNormals();

    const key = new DirectionalLight("#fff1d6", 4.6);
    key.position.set(-9, 7, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.bias = -0.002;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
    const rim = new DirectionalLight("#e8b04a", 1.6);
    rim.position.set(6, 2, -3);
    stage.scene.add(group, key, rim, new AmbientLight("#8fa3d6", 0.9));

    let cancelled = false;

    const build = async () => {
      const family = getComputedStyle(document.body).fontFamily;
      const nextFont = getComputedStyle(document.documentElement).getPropertyValue("--font-sans").trim();
      const font = nextFont ? `${nextFont}, ${family}` : family;
      // フォントが届く前に描くと、別の字形で焼き付くため待つ
      await document.fonts.load(`700 84px ${font}`, papers.map((p) => p.title).join("")).catch(() => {});
      if (cancelled) return;
      for (const spec of papers) {
        const material = new MeshStandardMaterial({
          map: createPaperTexture(spec, font),
          roughness: 0.9,
          side: DoubleSide,
          transparent: true,
          opacity: 0,
        });
        materials.push(material);
        const sheet = new Mesh(geometry, material);
        sheet.castShadow = true;
        sheet.receiveShadow = true;
        group.add(sheet);
      }
      stage.invalidate();
    };
    build();

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || stage.reducedMotion) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", onPointer);
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      geometry.dispose();
      stage.dispose();
    };
  }, []);

  return <div ref={ref} className="w-full h-full" aria-hidden="true" />;
}
