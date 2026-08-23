export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-8">
      <div className="relative mb-5">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center">
          <span className="text-4xl">🛒</span>
        </div>
        <div className="absolute -top-1 -right-1 w-7 h-7 bg-emerald-600 rounded-full flex items-center justify-center shadow-lg">
          <span className="text-white text-sm font-bold">+</span>
        </div>
      </div>
      <h3 className="font-bold text-neutral-800 text-base mb-1">Your list is empty</h3>
      <p className="text-sm text-neutral-500 leading-relaxed max-w-[220px]">
        Tap the mic and say something like <span className="font-semibold text-emerald-700">"Add 2 litres of milk"</span>
      </p>
      <div className="mt-5 flex flex-wrap gap-2 justify-center">
        {["Add milk", "5 apples", "Remove bread", "Find toothpaste"].map((hint) => (
          <span
            key={hint}
            className="text-[11px] bg-neutral-100 text-neutral-500 px-2.5 py-1 rounded-full font-medium"
          >
            "{hint}"
          </span>
        ))}
      </div>
    </div>
  );
}
