"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { use, useState, useEffect, useTransition } from "react";
import {
  getCourse,
  getLoomEmbedUrl,
  getSlidesEmbedUrl,
} from "@/data/courses";
import { ExternalLink, Play, Presentation } from "lucide-react";
import { Art, ArtTile } from "@/components/Art";
import PageHero from "@/components/PageHero";
import { TINTS, lessonArt } from "@/lib/art";
import { FadeIn } from "@/components/PageMotion";
import { toggleLessonProgress, getCompletedLessons, migrateLocalStorageProgress } from "@/app/actions/progress";

const PROGRESS_KEY = "shonan_juku_progress";
const MIGRATED_KEY = "shonan_juku_migrated";

export default function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = use(params);
  const [isDone, setIsDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  // "{courseId}-{lessonId}" 形式のキー
  const fullLessonId = `${courseId}-${lessonId}`;

  // 初回マウント時: localStorageマイグレーション → DB取得
  useEffect(() => {
    const migrate = async () => {
      const migrated = localStorage.getItem(MIGRATED_KEY);
      if (!migrated) {
        try {
          const local: string[] = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "[]");
          if (local.length > 0) {
            await migrateLocalStorageProgress(local);
          }
          localStorage.setItem(MIGRATED_KEY, "1");
        } catch {}
      }
    };

    const fetchCompleted = async () => {
      await migrate();
      const ids = await getCompletedLessons();
      setIsDone(ids.includes(fullLessonId));
    };

    fetchCompleted();
  }, [fullLessonId]);

  const toggleComplete = () => {
    startTransition(async () => {
      const result = await toggleLessonProgress(fullLessonId);
      if (!result.error) {
        setIsDone(result.completed);
      }
    });
  };

  const course = getCourse(courseId);
  if (!course) notFound();

  const lessonIndex = course.lessons.findIndex((l) => l.id === lessonId);
  if (lessonIndex === -1) notFound();
  const lesson = course.lessons[lessonIndex];

  const prevLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex < course.lessons.length - 1
      ? course.lessons[lessonIndex + 1]
      : null;

  const loomEmbedUrl = lesson.loomUrl ? getLoomEmbedUrl(lesson.loomUrl) : "";
  const slidesEmbedUrl = lesson.slidesUrl
    ? getSlidesEmbedUrl(lesson.slidesUrl)
    : "";
  return (
    <div>
      <PageHero
        back={`/courses/${courseId}`}
        backLabel={`${course.shortTitle}のレッスン一覧`}
        eyebrow={`No.${String(lesson.number).padStart(2, "0")}　${lesson.phaseLabel}`}
        title={lesson.title}
        lead={lesson.description}
        arts={[lessonArt(courseId, lessonId)]}
        tint={TINTS[courseId]}
      />

      <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <FadeIn>
        {/* Loom Video */}
        {loomEmbedUrl && (
          <FadeIn delay={0.1} className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Play className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white">解説動画</h2>
            </div>
            <div className="video-container shadow-2xl shadow-black/50">
              <iframe
                src={loomEmbedUrl}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title={`No.${lesson.number} ${lesson.title}`}
              />
            </div>
            {lesson.loomUrl && (
              <a
                href={lesson.loomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-2 text-[11px] text-white/65 hover:text-white/50 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Loomで開く
              </a>
            )}
          </FadeIn>
        )}

        {/* No video placeholder */}
        {!loomEmbedUrl && (
          <FadeIn delay={0.1} className="mb-6 rounded-xl border border-dashed border-white/10 bg-white/2 flex flex-col items-center justify-center py-14 text-center">
            <Art name={lessonArt(courseId, lessonId)} className="w-32 mb-3" />
            <p className="text-sm text-white/75">動画は準備中です。下のまとめで先に学べます。</p>
          </FadeIn>
        )}

        {/* Google Slides */}
        {slidesEmbedUrl && (
          <FadeIn delay={0.2} className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Presentation className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-bold text-white">スライド資料</h2>
            </div>
            <div className="video-container shadow-2xl shadow-black/50">
              <iframe
                src={slidesEmbedUrl}
                allow="autoplay"
                allowFullScreen
                title={`Slides ${lesson.title}`}
              />
            </div>
            <a
              href={lesson.slidesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-[11px] text-white/65 hover:text-white/50 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Google Slidesで開く
            </a>
          </FadeIn>
        )}

        {/* Details — detailed explanation per point */}
        {lesson.details && lesson.details.length > 0 && (
          <FadeIn delay={0.25} className="mb-6">
            <h2 className="display text-xl text-white mb-4 mt-10">
              詳細解説
            </h2>
            <div className="space-y-3">
              {lesson.details.map((d, i) => (
                <div
                  key={i}
                  className="bg-[#111b46] p-5 border-l-4"
                  style={{ borderColor: `${course.accentColor}` }}
                >
                  <p className="text-sm font-semibold text-white/90 mb-1.5">{d.point}</p>
                  <p className="text-sm text-white/80 leading-relaxed">{d.explanation}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        )}

        {/* Key Points */}
        {lesson.keyPoints.length > 0 && (
          <FadeIn delay={0.3} className="mb-8">
            <h2 className="display text-xl text-white mb-4 mt-10">
              まとめ
            </h2>
            <div className="bg-[#111b46] p-5 md:p-6 space-y-4">
              {lesson.keyPoints.map((point, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center mt-0.5 shrink-0"
                    style={{ background: `${course.accentColor}25` }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: course.accentColor }}>{i + 1}</span>
                  </div>
                  <p className="text-[15px] text-white/90 leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        )}

        {/* 完了と前後のレッスン */}
        <FadeIn delay={0.35} className="mt-12 flex flex-col items-center gap-4 bg-(image:--brand) px-5 py-8 text-center">
          {isDone && <span className="hanko w-20 text-4xl" aria-hidden="true">済</span>}
          <p className="display text-xl text-white">{isDone ? "このレッスンは完了！" : "見終わったら、スタンプを押そう"}</p>
          <button type="button" onClick={toggleComplete} disabled={isPending} className={`btn-arrow disabled:opacity-60 ${isDone ? "" : "light"}`}>
            {isPending ? "保存中..." : isDone ? "未完了に戻す" : "完了にする"}
          </button>
        </FadeIn>

        <nav aria-label="前後のレッスン" className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            { lesson: prevLesson, label: "前のレッスン" },
            { lesson: nextLesson, label: "次のレッスン" },
          ].map(({ lesson: l, label }) =>
            l ? (
              <Link
                key={label}
                href={`/courses/${courseId}/${l.id}`}
                className="group flex items-stretch border border-white/15 bg-[#111b46] transition-colors hover:border-white/50 focus-visible:outline-3 focus-visible:outline-[#ffe76a]"
              >
                <ArtTile name={lessonArt(courseId, l.id)} tint={TINTS[courseId]} className="w-24 shrink-0" />
                <span className="min-w-0 flex-1 p-4">
                  <span className="block text-xs font-bold text-[#ffe76a]">{label}</span>
                  <span className="mt-1 block text-[15px] font-bold leading-snug text-white">No.{l.number} {l.title}</span>
                </span>
              </Link>
            ) : (
              <span key={label} className="hidden sm:block" />
            )
          )}
        </nav>
      </FadeIn>
      </div>
    </div>
  );
}
