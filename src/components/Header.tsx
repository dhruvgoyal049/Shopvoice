import { ShoppingCart } from "lucide-react";

export function Header() {
  return (
    <header className="px-5 pt-5 pb-3 bg-white border-b border-neutral-100">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm">
          <ShoppingCart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight gradient-text leading-none">
            ShopVoice
          </h1>
          <p className="text-[11px] text-neutral-500 font-medium">
            Your AI-powered shopping assistant
          </p>
        </div>
      </div>
    </header>
  );
}
