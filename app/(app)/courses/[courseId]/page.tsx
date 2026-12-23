"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { use, useState, useEffect } from "react";
import { getCourse, type Lesson } from "@/data/courses";
import { ArrowRight, Play } from "lucide-react";
import { FadeIn, FadeInList } from "@/components/PageMotion";
import { Art, ArtTile } from "@/components/Art";
import PageHero from "@/components/PageHero";
import { getCompletedLessons } from "@/app/actions/progress";
import { COURSE_ARTS, TINTS, lessonArt } from "@/lib/art";

/** 3列の段に空きが出ないよう、余る分だけ先頭のカードを横長にする */
function cardSpan(index: number, total: number): string {
  if (total === 1) return "xl:col-span-6";
  const wide = total % 3 === 2 ? 2 : total % 3 === 1 ? 4 : 0;
  return index < wide ? "xl:col-span-3" : "xl:col-span-2";
}

export default function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const course = getCourse(courseId);
  if (!course) notFound();

  const [completed, setCompleted] = useState<string[] | null>(null);
  useEffect(() => {
    getCompletedLessons().then((ids) => setCompleted(ids));
  }, []);

  const isDone = (lesson: Lesson) => completed?.includes(`${courseId}-${lesson.id}`) ?? false;
  const doneCount = course.lessons.filter(isDone).length;
  const next = completed ? course.lessons.find((l) => !isDone(l)) : undefined;
  const phases = Array.from(new Set(course.lessons.map((l) => l.phase)));
  const tint = TINTS[courseId];

  return (
    <div className="pb-16">
      <PageHero
        back="/dashboard"
        backLabel="ダッシュボードに戻る"
        title={course.title}
        lead={course.description}
        stats={[
          { value: course.lessons.length, label: "レッスン" },
          { value: course.lessons.filter((l) => l.loomUrl).length, label: "本の解説動画" },
        ]}
        arts={COURSE_ARTS[courseId] ?? ["sheet"]}
        tint={tint}
      />

      <div className="mx-auto max-w-6xl px-4 md:px-8">
        {/* スタンプカード */}
        <FadeIn className="mt-8 grid gap-6 border border-white/15 bg-[#111b46] p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg font-bold text-white">スタンプカード</h2>
              <p className="text-sm text-white/75">
                <span className="num text-4xl text-white">{completed ? doneCount : "–"}</span> / {course.lessons.length} 完了
              </p>
            </div>
            <ol className="mt-4 flex flex-wrap gap-2.5">
              {course.lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/courses/${courseId}/${l.id}`}
                    aria-label={`No.${l.number} ${l.title} ${isDone(l) ? "完了済み" : "未完了"}`}
                    className={`grid h-12 w-12 place-items-center rounded-full transition-colors focus-visible:outline-3 focus-visible:outline-[#ffe76a] ${
                      isDone(l)
                        ? "bg-[#fffdf8]"
                        : l === next
                          ? "border-2 border-[#ffe76a] text-[#ffe76a] hover:bg-white/10"
                          : "border-2 border-dashed border-white/30 text-white/65 hover:border-white/70 hover:text-white"
                    }`}
                  >
                    {isDone(l) ? <span className="hanko w-11 text-lg">済</span> : <span className="num text-xl">{l.number}</span>}
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          {next ? (
            <Link href={`/courses/${courseId}/${next.id}`} className="group flex items-stretch bg-[#fffdf8] text-[#001e62] focus-visible:outline-3 focus-visible:outline-[#ffe76a]">
              <ArtTile name={lessonArt(courseId, next.id)} tint={tint} className="w-28 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
                <span className="text-xs font-bold text-[#c63527]">{doneCount === 0 ? "ここから始める" : "次はこれ"}</span>
                <span className="mt-1 text-[15px] font-bold leading-snug">
                  No.{next.number} {next.title}
                </span>
                <ArrowRight className="mt-2 h-5 w-5 transition-transform group-hover:translate-x-1.5" />
              </span>
            </Link>
          ) : completed ? (
            <div className="flex items-center gap-4 bg-[#fffdf8] px-4 text-[#001e62]">
              <Art name="trophy" className="w-24" />
              <p className="font-bold leading-relaxed">このコースは全部完了。おつかれさま！</p>
            </div>
          ) : (
            <div className="min-h-28 bg-white/5" />
          )}
        </FadeIn>

        {/* レッスン一覧 */}
        {phases.map((phase) => {
          const lessons = course.lessons.filter((l) => l.phase === phase);
          const parts = (lessons[0]?.phaseLabel ?? phase).split("｜");
          const label = parts.pop();
          return (
            <section key={phase} className="mt-12">
              <div className="mb-5 flex items-center gap-4">
                {parts[0] && (
                  <span className="num bg-(image:--brand) py-2 pl-3.5 pr-7 text-lg text-white [clip-path:polygon(0_0,calc(100%-14px)_0,100%_50%,calc(100%-14px)_100%,0_100%)]">
                    {parts[0]}
                  </span>
                )}
                <h2 className="display text-xl text-white md:text-2xl">{label}</h2>
                <span className="hidden h-px flex-1 bg-white/20 sm:block" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-6">
                {lessons.map((lesson, li) => (
                  <FadeInList key={lesson.id} index={li} className={`h-full ${cardSpan(li, lessons.length)}`}>
                    <Link
                      href={`/courses/${courseId}/${lesson.id}`}
                      className="group flex h-full overflow-hidden border border-white/15 bg-[#111b46] transition-colors hover:border-white/50 focus-visible:outline-3 focus-visible:outline-[#ffe76a] sm:flex-col"
                    >
                      <div className="relative w-[7.5rem] shrink-0 sm:w-auto">
                        <ArtTile name={lessonArt(courseId, lesson.id)} tint={tint} className="h-full sm:h-44" />
                        <span className="num absolute left-2 top-1.5 text-2xl text-[#001e62] sm:left-3 sm:top-2.5 sm:text-4xl">
                          {String(lesson.number).padStart(2, "0")}
                        </span>
                        {isDone(lesson) && (
                          <span className="hanko absolute bottom-1.5 right-1.5 w-11 text-lg sm:bottom-3 sm:right-3 sm:w-16 sm:text-2xl" role="img" aria-label="完了済み">
                            済
                          </span>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5">
                        <h3 className="text-[15px] font-bold leading-snug text-white sm:text-lg">{lesson.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/70 sm:text-[13px]">{lesson.description}</p>
                        <p className="mt-auto flex items-center gap-1.5 pt-3 text-xs font-bold">
                          {lesson.loomUrl ? (
                            <>
                              <Play className="h-3.5 w-3.5 fill-[#ffe76a] text-[#ffe76a]" />
                              <span className="text-[#ffe76a]">{isDone(lesson) ? "もう一度見る" : "動画を見る"}</span>
                            </>
                          ) : (
                            <span className="text-white/65">動画は準備中</span>
                          )}
                        </p>
                      </div>
                    </Link>
                  </FadeInList>
                ))}
              </div>
            </section>
          );
        })}

        {/* ワークシート */}
        {(courseId === "statement" || courseId === "activity") && (
          <Link href={`/worksheets/${courseId}`} className="group mt-14 flex items-center gap-5 bg-(image:--brand) p-5 focus-visible:outline-3 focus-visible:outline-[#ffe76a] md:p-7">
            <Art name="activity-no4" className="w-24 shrink-0 md:w-32" />
            <div className="min-w-0 flex-1">
              <p className="display text-xl text-white md:text-2xl">学んだら、書いてみる</p>
              <p className="mt-1.5 text-sm text-white/85">
                {courseId === "activity" ? "活動報告書のフォーマット。Webエントリーページ踏襲版" : "志望理由書のアイデア書き出し。8段落構成"}
              </p>
            </div>
            <ArrowRight className="h-6 w-6 shrink-0 text-white transition-transform group-hover:translate-x-1.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
