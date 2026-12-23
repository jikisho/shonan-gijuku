/** public/art にある3Dアイコン。増やし方は scripts/lesson-art/README.md */
const LESSONS: Record<string, number> = { statement: 16, activity: 10, "free-writing": 3, optional: 3 };

/** レッスン専用のアイコン名。まだ用意していないレッスンは書類の絵になる */
export function lessonArt(courseId: string, lessonId: string): string {
  const n = Number(lessonId.replace("no", ""));
  return n >= 1 && n <= (LESSONS[courseId] ?? 0) ? `${courseId}-no${n}` : "sheet";
}

/** コースの扉に並べる3つ。先頭が中央に大きく出る */
export const COURSE_ARTS: Record<string, string[]> = {
  statement: ["statement-no7", "statement-no4", "statement-no13"],
  activity: ["activity-no9", "activity-no5", "activity-no8"],
  "free-writing": ["free-writing-no1", "free-writing-no2", "free-writing-no3"],
  optional: ["optional-no1", "optional-no2", "optional-no3"],
};

/** アイコンの下に敷く紙の色 */
export const TINTS: Record<string, string> = {
  statement: "#dbe6ff",
  activity: "#d9f1e3",
  "free-writing": "#ffe6d0",
  optional: "#ecdfff",
};
