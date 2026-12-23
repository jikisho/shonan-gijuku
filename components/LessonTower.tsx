"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const LessonTowerScene = dynamic(() => import("@/components/three/LessonTowerScene"), { ssr: false });

export interface TowerCourse {
  id: string;
  title: string;
  accent: string;
  /** key は "{courseId}-{lessonId}" */
  lessons: { key: string; href: string; number: number; title: string; done: boolean }[];
}

/** 1レッスンを1枚の板として積み、学習の進み具合を見せる */
export default function LessonTower({ courses }: { courses: TowerCourse[] }) {
  const router = useRouter();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const all = courses.flatMap((c) => c.lessons.map((l) => ({ ...l, course: c })));
  const doneCount = all.filter((l) => l.done).length;
  const next = all.find((l) => !l.done) ?? null;
  const selected = all.find((l) => l.key === selectedKey) ?? null;
  const shown = selected ?? next;
  const label = selected ? (selected.done ? "完了済み" : "未完了") : doneCount === 0 ? "ここから始める" : "次のレッスン";

  return (
    <section className="tower-panel relative overflow-hidden rounded-2xl border border-white/10 mb-8 md:mb-10 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="p-5 md:p-8 flex flex-col">
        <p className="text-sm text-white/60">完了したレッスン</p>
        <p className="mt-1 font-bold text-white leading-none tabular-nums">
          <span className="text-6xl md:text-7xl">{doneCount}</span>
          <span className="text-xl text-white/45 ml-2">/ {all.length}</span>
        </p>

        <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-2.5">
          {courses.map((c) => (
            <li key={c.id} className="flex items-center gap-2 text-xs text-white/65">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: c.accent }} />
              <span className="flex-1 whitespace-nowrap">{c.title}</span>
              <span className="tabular-nums text-white/45">
                {c.lessons.filter((l) => l.done).length}/{c.lessons.length}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 md:mt-auto md:pt-8">
          {shown ? (
            <Link
              href={shown.href}
              className="group flex items-center gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 hover:bg-amber-500/15 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <span className="flex-1 min-w-0">
                <span className="block text-[11px] text-amber-400">
                  {label}｜{shown.course.title} No.{shown.number}
                </span>
                <span className="block text-sm font-medium text-white truncate mt-0.5">{shown.title}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : (
            <p className="text-sm text-amber-400">全レッスンを完了しました。</p>
          )}
        </div>
      </div>

      <div className="h-64 md:h-[23rem]">
        <LessonTowerScene
          courses={courses}
          selectedKey={selectedKey}
          nextKey={next?.key ?? null}
          onSelect={setSelectedKey}
          onOpen={(key) => {
            const lesson = all.find((l) => l.key === key);
            if (lesson) router.push(lesson.href);
          }}
        />
      </div>
    </section>
  );
}
