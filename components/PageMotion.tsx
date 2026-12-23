/** 下から少し持ち上がって現れる。透明にはしないので、動きが遅れても空白にならない */
export function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`rise ${className}`} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

export function FadeInList({
  children,
  index = 0,
  className,
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
}) {
  return (
    <FadeIn delay={Math.min(index, 8) * 0.04} className={className}>
      {children}
    </FadeIn>
  );
}
