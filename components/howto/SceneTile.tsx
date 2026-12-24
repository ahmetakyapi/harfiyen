// Üstte dönen bir sahne, altta tek cümlelik kural. Açılış sayfası ve "Nasıl
// Oynanır" aynı kartı kullanır.
export function SceneTile({ scene, title, children, as: Tag = 'div', className = '' }: {
  scene: React.ReactNode; title: string; children: React.ReactNode;
  as?: 'div' | 'li'; className?: string;
}) {
  return (
    <Tag className={`scene-tile reveal flex flex-col overflow-hidden rounded-[1.4rem] border border-[var(--line)] ${className}`}>
      <div className="grid min-h-[12rem] flex-1 place-items-center px-3 pb-4 pt-8">{scene}</div>
      <div className="px-5 pb-6 sm:px-6">
        <h3 className="font-display text-2xl leading-tight">{title}</h3>
        <p className="mt-1 max-w-[46ch] leading-relaxed text-[var(--ink-soft)]">{children}</p>
      </div>
    </Tag>
  );
}
