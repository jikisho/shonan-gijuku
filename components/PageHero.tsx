import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Art } from "@/components/Art";

export interface HeroStat {
  value: React.ReactNode;
  label: string;
}

/** 各ページの扉。左がロゴの色の帯、右が方眼紙と3Dアイコン */
export default function PageHero({
  back,
  onBack,
  backLabel,
  eyebrow,
  title,
  lead,
  stats,
  arts,
  tint,
  children,
}: {
  back?: string;
  onBack?: () => void;
  backLabel?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  stats?: HeroStat[];
  arts: string[];
  tint?: string;
  children?: React.ReactNode;
}) {
  const backClass = "inline-flex items-center gap-1.5 self-start text-sm text-white/80 hover:text-white transition-colors";
  const backBody = (
    <>
      <ArrowLeft className="w-4 h-4" />
      {backLabel}
    </>
  );
  const [main, left, right] = arts;

  return (
    <header className="page-hero" style={{ "--tint": tint } as React.CSSProperties}>
      <div className="page-hero-band">
        {back && <Link href={back} className={backClass}>{backBody}</Link>}
        {onBack && <button type="button" onClick={onBack} className={backClass}>{backBody}</button>}
        <div className="my-auto py-5">
          {eyebrow && <p className="num text-lg tracking-[0.08em] text-[#ffe76a]">{eyebrow}</p>}
          <h1 className="display mt-1 text-[clamp(1.75rem,3.3vw,3.1rem)] text-white">
            {title.split("｜").map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </h1>
          {lead && <p className="mt-3 max-w-[36em] text-sm md:text-[15px] leading-relaxed text-white/85">{lead}</p>}
          {stats && (
            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              {stats.map((s) => (
                <div key={s.label} className="flex items-baseline gap-2">
                  <dd className="num order-1 text-4xl md:text-5xl text-white">{s.value}</dd>
                  <dt className="order-2 text-xs text-white/80">{s.label}</dt>
                </div>
              ))}
            </dl>
          )}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
      <div className="page-hero-art" aria-hidden="true">
        {left && <Art name={left} priority className="absolute left-[8%] top-[8%] w-[38%]" />}
        {right && <Art name={right} priority className="absolute right-[3%] top-[4%] w-[38%]" />}
        <Art name={main} priority className={left ? "absolute bottom-[3%] left-1/2 w-[56%] -translate-x-1/2" : "absolute inset-[6%] h-[88%] w-[88%]"} />
      </div>
    </header>
  );
}
