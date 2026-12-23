"use client";

import Link from "next/link";
import { type Course } from "@/data/courses";
import { FadeInList } from "@/components/PageMotion";
import { ArtTile } from "@/components/Art";
import TiltCard from "@/components/TiltCard";
import { COURSE_ARTS, TINTS } from "@/lib/art";

interface Props {
  courses: Course[];
  completed: string[];
}

export default function DashboardCourseList({ courses, completed }: Props) {
  return (
    <div className="grid md:grid-cols-2 gap-4 md:gap-5 mb-8 md:mb-10">
      {courses.map((course, i) => {
        const done = course.lessons.filter((l) => completed.includes(`${course.id}-${l.id}`)).length;
        return (
          <FadeInList key={course.id} index={i} className="h-full">
            <Link href={`/courses/${course.id}`} className="block h-full focus-visible:outline-3 focus-visible:outline-[#ffe76a]">
              <TiltCard max={4} className="flex items-stretch border border-white/15 bg-[#111b46]">
                <ArtTile name={COURSE_ARTS[course.id]?.[0] ?? "sheet"} tint={TINTS[course.id]} className="w-32 shrink-0 md:w-44" />
                <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
                  <h3 className="text-lg font-bold leading-snug text-white md:text-xl">{course.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-white/75">{course.description}</p>
                  <div className="mt-auto pt-4">
                    <p className="text-xs text-white/75">
                      <span className="num text-3xl text-white">{done}</span> / {course.totalLessons} レッスン完了
                    </p>
                    <div className="mt-2 flex gap-[3px]" aria-hidden="true">
                      {course.lessons.map((l, n) => (
                        <span key={l.id} className="h-2 flex-1" style={{ background: n < done ? course.accentColor : "rgba(255,255,255,.16)" }} />
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Link>
          </FadeInList>
        );
      })}
    </div>
  );
}
