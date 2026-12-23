import Image from "next/image";
import { cn } from "@/lib/utils";

/** 3Dアイコン。飾りなので読み上げない */
export function Art({ name, className, priority }: { name: string; className?: string; priority?: boolean }) {
  return (
    <Image
      src={`/art/${name}.webp`}
      alt=""
      width={480}
      height={480}
      unoptimized
      priority={priority}
      loading={priority ? undefined : "eager"}
      draggable={false}
      className={cn("select-none object-contain", className)}
    />
  );
}

/** 方眼紙の台に3Dアイコンを置いたもの */
export function ArtTile({ name, tint, className }: { name: string; tint?: string; className?: string }) {
  return (
    <div className={cn("paper-grid relative overflow-hidden", className)} style={{ "--tint": tint } as React.CSSProperties}>
      <Art name={name} className="absolute inset-[3%] h-[94%] w-[94%] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3" />
    </div>
  );
}
