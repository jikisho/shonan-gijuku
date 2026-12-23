import Link from "next/link";
import { courses } from "@/data/courses";
import { ArrowRight } from "lucide-react";
import { ArtTile } from "@/components/Art";
import PageHero from "@/components/PageHero";
import LessonTower, { type TowerCourse } from "@/components/LessonTower";
import { getCompletedLessons } from "@/app/actions/progress";
import DashboardCourseList from "./DashboardCourseList";

export default async function DashboardPage() {
  const completed = await getCompletedLessons();
  const totalLessons = courses.reduce((s, c) => s + c.totalLessons, 0);
  const towerCourses: TowerCourse[] = courses.map((c) => ({
    id: c.id,
    title: c.shortTitle,
    accent: c.accentColor,
    lessons: c.lessons.map((l) => ({
      key: `${c.id}-${l.id}`,
      href: `/courses/${c.id}/${l.id}`,
      number: l.number,
      title: l.title,
      done: completed.includes(`${c.id}-${l.id}`),
    })),
  }));

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="SFC AO入試 完全攻略"
        title="今日の一歩が、合格をつくる"
        lead="動画で学んで、書いて、合格者の書類で確かめる。1つずつ進めていこう。"
        stats={[{ value: totalLessons, label: "レッスン" }, { value: 40, label: "問の自己分析シート" }]}
        arts={["statement-no12", "statement-no5", "statement-no13"]}
        tint="#ffe3b8"
      />
      <div className="mx-auto max-w-6xl px-4 pt-8 md:px-8">
      <LessonTower courses={towerCourses} />

      {/* Courses */}
      <h2 className="display mb-5 text-2xl text-white md:text-3xl">コース一覧</h2>

      <DashboardCourseList courses={courses} completed={completed} />

      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        {[
          { href: "/analysis", art: "mirror", tint: "#ffe3b8", title: "自己分析シート", text: "8カテゴリ・40問。すべての書類の土台となる最重要ステップ" },
          { href: "/samples", art: "trophy", tint: "#dbe6ff", title: "合格者資料", text: "志望理由書・任意提出資料・自由記述。合格者の実例を閲覧" },
        ].map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group flex items-stretch bg-(image:--brand) focus-visible:outline-3 focus-visible:outline-[#ffe76a]"
          >
            <ArtTile name={c.art} tint={c.tint} className="w-32 shrink-0 md:w-44" />
            <span className="flex min-w-0 flex-1 flex-col justify-center p-4 md:p-6">
              <span className="display text-xl text-white md:text-2xl">{c.title}</span>
              <span className="mt-1.5 text-[13px] leading-relaxed text-white/85">{c.text}</span>
              <ArrowRight className="mt-3 h-5 w-5 text-white transition-transform group-hover:translate-x-1.5" />
            </span>
          </Link>
        ))}
      </div>
      </div>
    </div>
  );
}
