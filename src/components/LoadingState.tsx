interface Props {
  label?: string;
}

export function LoadingState({ label = "Loading..." }: Props) {
  return (
    <div className="px-4 py-4 space-y-3" role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>

      {/* Skeleton category header */}
      <div className="h-4 w-20 bg-neutral-200 rounded-full animate-pulse mt-3" />

      {/* Skeleton rows */}
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-neutral-100 px-4 py-3 flex items-center gap-3 animate-pulse"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="w-5 h-5 rounded-full bg-neutral-200 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 bg-neutral-200 rounded-full w-[60%]" />
            <div className="h-2.5 bg-neutral-100 rounded-full w-[35%]" />
          </div>
          <div className="h-7 w-16 bg-neutral-100 rounded-full shrink-0" />
        </div>
      ))}

      {/* Second category */}
      <div className="h-4 w-24 bg-neutral-200 rounded-full animate-pulse mt-2 [animation-delay:200ms]" />
      {[4, 5].map((i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-neutral-100 px-4 py-3 flex items-center gap-3 animate-pulse"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="w-5 h-5 rounded-full bg-neutral-200 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 bg-neutral-200 rounded-full w-[50%]" />
          </div>
          <div className="h-7 w-16 bg-neutral-100 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}
