"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FadeIn, FadeInList } from "@/components/PageMotion";
import { Art, ArtTile } from "@/components/Art";
import PageHero from "@/components/PageHero";
import { ArrowRight, ArrowUpRight, ShieldAlert } from "lucide-react";
import { NAME_MAP, OPTIONAL_PERSONS, PERSON_FILE_NAMES, fileDisplayName } from "@/data/sample-files";

const CATEGORIES = [
  { id: "statement",    label: "志望理由書",   art: "sheet",           tint: "#dbe6ff", unit: "名分", lead: "合格者が実際に出した志望理由書" },
  { id: "optional",     label: "任意提出資料", art: "optional-no1",     tint: "#ecdfff", unit: "資料", lead: "探究や活動を伝えるために添えた資料" },
  { id: "free-writing", label: "自由記述",     art: "free-writing-no1", tint: "#ffe6d0", unit: "名分", lead: "自分らしさを自由な形で伝えた書類" },
];

const optionalTitles = (person: string) => Object.values(PERSON_FILE_NAMES[person] ?? {});
const OPTIONAL_TOTAL = OPTIONAL_PERSONS.reduce((n, p) => n + optionalTitles(p).length, 0);

// "statement/01_nakamura-naotsugi.pdf" や "01_nakamura" の先頭の番号。同じ人は全カテゴリで同じ番号
const personNo = (path: string) => path.split("/").pop()!.slice(0, 2);

// ファイルサイズ整形
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GiB`;
}

interface FileItem {
  name: string;
  path: string;
  url: string;
  size?: number;
}

function Skeleton({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, i) => <div key={i} className={`animate-pulse bg-white/10 ${className}`} />);
}

/** 紙に見せるための行。文字ではないので読み上げない */
function PaperLines() {
  return (
    <span aria-hidden="true" className="block space-y-2">
      {["w-full", "w-[94%]", "w-full", "w-[62%]"].map((w, i) => (
        <span key={i} className={`block h-[3px] bg-[#001e62]/12 ${w}`} />
      ))}
    </span>
  );
}

const grid = "mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4";
const shell = "mx-auto max-w-6xl px-4 md:px-8";

export default function SamplesPage() {
  const supabase = createClient();

  // ナビゲーション状態
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson]     = useState<string | null>(null);

  // データ
  const [catFiles, setCatFiles]       = useState<Record<string, FileItem[]>>({});
  const [catLoading, setCatLoading]   = useState<Record<string, boolean>>({
    statement: true, optional: false, "free-writing": true,
  });
  const [personFiles, setPersonFiles] = useState<FileItem[]>([]);
  const [personLoading, setPersonLoading] = useState(false);

  // statement / free-writing のファイルを初回ロード
  useEffect(() => {
    (["statement", "free-writing"] as const).forEach(async (catId) => {
      const { data } = await supabase.storage.from("samples").list(catId, {
        limit: 100, sortBy: { column: "name", order: "asc" },
      });
      if (!data) { setCatLoading((p) => ({ ...p, [catId]: false })); return; }

      const files: FileItem[] = await Promise.all(
        data
          .filter((f) => f.name !== ".emptyFolderPlaceholder")
          .map(async (f) => {
            const { data: url } = await supabase.storage
              .from("samples")
              .createSignedUrl(`${catId}/${f.name}`, 3600);
            const base = f.name.replace(/\.[^/.]+$/, "");
            return { name: NAME_MAP[base] ?? base, path: `${catId}/${f.name}`, url: url?.signedUrl ?? "" };
          })
      );
      setCatFiles((p) => ({ ...p, [catId]: files }));
      setCatLoading((p) => ({ ...p, [catId]: false }));
    });
  }, []);

  // 人物フォルダのファイルをロード（optional 用）
  const loadPersonFiles = async (person: string) => {
    setPersonLoading(true);
    setPersonFiles([]);
    const { data } = await supabase.storage.from("samples").list(`optional/${person}`, {
      limit: 50, sortBy: { column: "name", order: "asc" },
    });
    if (!data) { setPersonLoading(false); return; }

    const files: FileItem[] = await Promise.all(
      data
        .filter((f) => f.name !== ".emptyFolderPlaceholder")
        .map(async (f) => {
          const { data: url } = await supabase.storage
            .from("samples")
            .createSignedUrl(`optional/${person}/${f.name}`, 3600);
          return {
            name: fileDisplayName(f.name, person),
            path: `optional/${person}/${f.name}`,
            url: url?.signedUrl ?? "",
            size: f.metadata?.size as number | undefined,
          };
        })
    );
    setPersonFiles(files);
    setPersonLoading(false);
  };

  const activeCat = CATEGORIES.find((c) => c.id === selectedCategory);

  const go = (category: string | null, person: string | null = null) => {
    setSelectedCategory(category);
    setSelectedPerson(person);
    setPersonFiles([]);
    if (person) loadPersonFiles(person);
    window.scrollTo({ top: 0 });
  };

  // 全カテゴリ共通：新しいタブで PDF を開く
  const handleFileClick = (file: FileItem) => window.open(file.url, "_blank");

  // ── 任意提出資料：ファイル一覧（人物内）──────────────────────
  if (selectedCategory === "optional" && selectedPerson) {
    return (
      <div className="pb-16">
        <PageHero
          onBack={() => go("optional")}
          backLabel="任意提出資料に戻る"
          title={NAME_MAP[selectedPerson] ?? selectedPerson}
          lead="任意提出資料"
          stats={[{ value: personLoading ? "–" : personFiles.length, label: "資料" }]}
          arts={["optional-no1", "optional-no2", "optional-no3"]}
          tint="#ecdfff"
        />
        <div className={shell}>
          {!personLoading && personFiles.length === 0 ? (
            <p className="py-20 text-center text-sm text-white/70">ファイルがありません</p>
          ) : (
            <div className="mt-8 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {personLoading ? (
                <Skeleton count={6} className="h-44" />
              ) : (
                personFiles.map((file, i) => (
                  <FadeInList key={file.path} index={i} className="h-full">
                    <button type="button" onClick={() => handleFileClick(file)} className="board group flex h-full min-h-44 w-full flex-col p-5 pt-7 text-left">
                      <span className="num text-3xl text-[#c63527]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="mt-2 text-lg font-bold leading-snug">{file.name}</span>
                      <span className="mt-auto flex items-center justify-between pt-4 text-xs font-bold text-[#001e62]/75">
                        {file.size != null ? formatSize(file.size) : ""}
                        <span className="flex items-center gap-1 text-[#c63527]">PDFを開く<ArrowUpRight className="h-4 w-4" /></span>
                      </span>
                    </button>
                  </FadeInList>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 任意提出資料：人物一覧 ────────────────────────────────────
  if (selectedCategory === "optional") {
    return (
      <div className="pb-16">
        <PageHero
          onBack={() => go(null)}
          backLabel="合格者資料に戻る"
          title="任意提出資料"
          lead="合格者が、探究や活動を伝えるために添えた資料。何を1つの資料にまとめているかに注目して見よう。"
          stats={[{ value: OPTIONAL_PERSONS.length, label: "名" }, { value: OPTIONAL_TOTAL, label: "資料" }]}
          arts={["optional-no1", "optional-no2", "optional-no3"]}
          tint="#ecdfff"
        />
        <div className={`${shell} mt-8 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3`}>
          {OPTIONAL_PERSONS.map((person, i) => {
            const titles = optionalTitles(person);
            return (
              <FadeInList key={person} index={i} className="h-full">
                <button type="button" onClick={() => go("optional", person)} className="board group flex h-full w-full flex-col p-5 pt-7 text-left">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-xl font-bold [font-family:var(--font-serif)]">{NAME_MAP[person] ?? person}</span>
                    <span className="shrink-0 text-xs font-bold text-[#c63527]"><span className="num text-2xl">{titles.length}</span> 資料</span>
                  </span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {titles.map((t) => (
                      <span key={t} className="border border-[#001e62]/25 px-2 py-0.5 text-xs leading-relaxed">{t}</span>
                    ))}
                  </span>
                  <ArrowRight className="mt-auto h-7 w-5 self-end pt-2 text-[#c63527] transition-transform group-hover:translate-x-1" />
                </button>
              </FadeInList>
            );
          })}
        </div>
      </div>
    );
  }

  // ── statement / free-writing：ファイル一覧 ────────────────────
  if (selectedCategory && activeCat) {
    const files  = catFiles[selectedCategory] ?? [];
    const loading = catLoading[selectedCategory] ?? false;
    return (
      <div className="pb-16">
        <PageHero
          onBack={() => go(null)}
          backLabel="合格者資料に戻る"
          title={activeCat.label}
          lead={`${activeCat.lead}。名前を選ぶと、新しいタブでPDFが開きます。`}
          stats={[{ value: loading ? "–" : files.length, label: "名分" }]}
          arts={[activeCat.art]}
          tint={activeCat.tint}
        />
        <div className={shell}>
          {!loading && files.length === 0 ? (
            <p className="py-20 text-center text-sm text-white/70">まだファイルがアップロードされていません</p>
          ) : (
            <div className={grid}>
              {loading ? (
                <Skeleton count={8} className="h-52" />
              ) : (
                files.map((file, i) => (
                  <FadeInList key={file.path} index={i} className="h-full">
                    <button type="button" onClick={() => handleFileClick(file)} className="board group flex min-h-52 w-full flex-col p-4 pt-7 text-left md:p-5 md:pt-8">
                      <span className="num text-2xl text-[#c63527]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="mb-4 mt-1.5 text-xl font-bold [font-family:var(--font-serif)] md:text-2xl">{file.name}</span>
                      <PaperLines />
                      <span className="mt-auto flex items-center gap-1 self-end pt-4 text-xs font-bold text-[#c63527]">
                        PDFを開く<ArrowUpRight className="h-4 w-4" />
                      </span>
                    </button>
                  </FadeInList>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── トップ：種類から探す／合格者から探す ──────────────────────
  const statements = catFiles.statement ?? [];
  const freeWritings = catFiles["free-writing"] ?? [];
  const loading = catLoading.statement || catLoading["free-writing"];
  const counts: Record<string, React.ReactNode> = {
    statement: catLoading.statement ? "–" : statements.length,
    optional: OPTIONAL_TOTAL,
    "free-writing": catLoading["free-writing"] ? "–" : freeWritings.length,
  };
  const chip = "flex min-h-11 w-full items-center justify-between gap-2 px-3 text-[13px] font-bold transition-colors focus-visible:outline-3 focus-visible:outline-[#c63527]";

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="先輩たちの、本物の書類"
        title="合格者資料"
        lead="実際の合格者の志望理由書・任意提出資料・自由記述を閲覧できます。"
        stats={[
          { value: catLoading.statement ? "–" : statements.length, label: "名の合格者" },
          { value: loading ? "–" : statements.length + freeWritings.length + OPTIONAL_TOTAL, label: "点の書類" },
        ]}
        arts={["trophy", "sheet", "activity-no10"]}
        tint="#ffe3b8"
      />

      <div className={shell}>
        <FadeIn className="mt-8">
          <div className="flex gap-4 border-l-[6px] border-[#e5493a] bg-[#3a1424] p-4 md:p-5">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#ff8f82]" />
            <div className="space-y-1">
              <p className="font-bold text-[#ff9d91]">取り扱い厳重注意</p>
              <p className="text-[13px] leading-relaxed text-white/85">
                本資料は合格者本人の許可のもと、受講生の学習目的に限り共有しています。スクリーンショット・印刷・転載・第三者への共有は固く禁止します。情報漏洩が判明した場合は塾との契約を即時解除し、法的措置を講じる場合があります。
              </p>
            </div>
          </div>
        </FadeIn>

        <h2 className="display mt-12 text-2xl text-white md:text-3xl">種類から探す</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3 md:gap-5">
          {CATEGORIES.map((cat, i) => (
            <FadeInList key={cat.id} index={i} className="h-full">
              <button
                type="button"
                onClick={() => go(cat.id)}
                className="group flex h-full w-full overflow-hidden border border-white/15 bg-[#111b46] text-left transition-colors hover:border-white/50 focus-visible:outline-3 focus-visible:outline-[#ffe76a] md:flex-col"
              >
                <ArtTile name={cat.art} tint={cat.tint} className="w-32 shrink-0 md:h-52 md:w-full" />
                <span className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-lg font-bold text-white md:text-xl">{cat.label}</span>
                    <span className="text-xs text-white/75"><span className="num text-3xl text-[#ffe76a] md:text-4xl">{counts[cat.id]}</span> {cat.unit}</span>
                  </span>
                  <span className="mt-1.5 text-[13px] leading-relaxed text-white/75">{cat.lead}</span>
                </span>
              </button>
            </FadeInList>
          ))}
        </div>

        <h2 className="display mt-14 text-2xl text-white md:text-3xl">合格者から探す</h2>
        <p className="mt-2 text-sm text-white/75">同じ人の書類を並べて読むと、志望理由書と資料のつながりが見えてきます。</p>
        <div className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <Skeleton count={6} className="h-56" />
          ) : (
            statements.map((file, i) => {
              const no = personNo(file.path);
              const free = freeWritings.find((f) => personNo(f.path) === no);
              const optional = OPTIONAL_PERSONS.find((p) => personNo(p) === no);
              return (
                <FadeInList key={file.path} index={i} className="h-full">
                  <div className="board lift flex h-full flex-col p-5 pt-7">
                    <p className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold [font-family:var(--font-serif)]">{file.name}</span>
                      <span className="num text-2xl text-[#001e62]/35">{no}</span>
                    </p>
                    <div className="mt-4 space-y-2">
                      <button type="button" onClick={() => handleFileClick(file)} className={`${chip} bg-[#001e62] text-white hover:bg-[#23449a]`}>
                        志望理由書<ArrowUpRight className="h-4 w-4" />
                      </button>
                      {free && (
                        <button type="button" onClick={() => handleFileClick(free)} className={`${chip} bg-[#ffe1c7] hover:bg-[#ffcfa3]`}>
                          自由記述<ArrowUpRight className="h-4 w-4" />
                        </button>
                      )}
                      {optional && (
                        <button type="button" onClick={() => go("optional", optional)} className={`${chip} bg-[#e8daff] hover:bg-[#d9c2ff]`}>
                          <span>任意提出資料 {optionalTitles(optional).length}点</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </FadeInList>
              );
            })
          )}
          {!loading && (
            <div className="flex items-center gap-3 border-2 border-dashed border-white/35 p-5">
              <Art name="statement-no3" className="w-24 shrink-0" />
              <p className="display text-lg leading-relaxed text-white">次にここに並ぶのは、<br />きみの書類。</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
