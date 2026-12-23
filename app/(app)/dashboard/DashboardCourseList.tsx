"use client";

import Link from "next/link";
import { type Course } from "@/data/courses";
import { ArrowRight, BookOpen, FileText, Paperclip, PenLine, type LucideIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { FadeInList } from "@/components/PageMotion";
import TiltCard from "@/components/TiltCard";

const phaseColors: Record<string, string> = {
  statement: "from-blue-900/40 to-blue-800/20 border-blue-500/20",
  activity: "from-green-900/40 to-green-800/20 border-green-500/20",
  "free-writing": "from-orange-900/40 to-orange-800/20 border-orange-500/20",
  optional: "from-purple-900/40 to-purple-800/20 border-purple-500/20",
};

const icons: Record<string, LucideIcon> = {
  statement: FileText,
  activity: BookOpen,
  "free-writing": PenLine,
  optional: Paperclip,
};

interface Props {
  courses: Course[];
  completed: string[];
}

export default function DashboardCourseList({ courses, completed }: Props) {
  return (
    <div className="grid md:grid-cols-2 gap-3 md:gap-4 mb-8 md:mb-10">
      {courses.map((course, i) => {
        const courseCompleted = course.lessons.filter((l) =>
          completed.includes(`${course.id}-${l.id}`)
        ).length;
        const pct = Math.round((courseCompleted / course.totalLessons) * 100);
        const Icon = icons[course.id] ?? FileText;
        return (
          <FadeInList key={course.id} index={i}>
            <Link href={`/courses/${course.id}`}>
              <TiltCard className={`rounded-2xl border p-6 bg-gradient-to-br ${phaseColors[course.id]}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Icon className="w-6 h-6" style={{ color: course.accentColor }} />
                    <h3 className="text-base font-bold text-white mt-2">{course.title}</h3>
                    <p className="text-xs text-white/40 mt-1">{course.totalLessons} レッスン</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/60 shrink-0" />
                </div>
                <p className="text-xs text-white/60 leading-relaxed line-clamp-2 mb-4">
                  {course.description}
                </p>
                <Progress value={pct} className="h-1 bg-white/10" />
                <p className="text-[11px] text-white/50 mt-1.5">{courseCompleted} / {course.totalLessons} 完了</p>
              </TiltCard>
            </Link>
          </FadeInList>
        );
      })}
    </div>
  );
}
