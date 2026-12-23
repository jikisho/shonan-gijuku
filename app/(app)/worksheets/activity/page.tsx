"use client";

import { Download } from "lucide-react";
import PageHero from "@/components/PageHero";
import { TINTS } from "@/lib/art";
import dynamic from "next/dynamic";

const ActivityWorksheet = dynamic(() => import("@/components/ActivityWorksheet"), { ssr: false });

export default function ActivityWorksheetPage() {
  return (
    <div className="pb-16">
      <PageHero back="/courses/activity" backLabel="活動報告書コースに戻る" title="活動報告書 フォーマット" lead="Webエントリーページ踏襲版。本番と同じ順に書き進めよう。" arts={["activity-no4"]} tint={TINTS.activity}>
        <a href="/活動報告書_フォーマット.docx" download="活動報告書_フォーマット.docx" className="btn-arrow light">
          <Download className="mr-2 h-4 w-4" />
          Wordでダウンロード
        </a>
      </PageHero>
      <div className="mx-auto max-w-4xl px-4 pt-8 md:px-8">
        <ActivityWorksheet />
      </div>
    </div>
  );
}
