"use client";

import { Download } from "lucide-react";
import PageHero from "@/components/PageHero";
import { TINTS } from "@/lib/art";
import dynamic from "next/dynamic";

const StatementWorksheet = dynamic(() => import("@/components/StatementWorksheet"), { ssr: false });

export default function StatementWorksheetPage() {
  return (
    <div className="pb-16">
      <PageHero back="/courses/statement" backLabel="志望理由書コースに戻る" title="志望理由書 アイデア書き出し" lead="8段落構成のテンプレート。書きながら考えを形にしよう。" arts={["statement-no14"]} tint={TINTS.statement}>
        <a href="/志望理由書アイデア書き出し.docx" download="志望理由書アイデア書き出し.docx" className="btn-arrow light">
          <Download className="mr-2 h-4 w-4" />
          Wordでダウンロード
        </a>
      </PageHero>
      <div className="mx-auto max-w-4xl px-4 pt-8 md:px-8">
        <StatementWorksheet />
      </div>
    </div>
  );
}
