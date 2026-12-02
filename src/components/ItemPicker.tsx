import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MENU_SECTIONS, type MenuItem, type MenuSection } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ArrowLeft, CupSoda, Drumstick, Flame, Leaf, Minus, Plus } from "lucide-react";

const CATEGORY_CARDS: Record<
  MenuSection,
  { icon: typeof Leaf; color: string; photo: string; label: string }
> = {
  Veg: {
    icon: Leaf,
    color: "text-emerald-600",
    photo: "/images/menu/m5.jpg",
    label: "Veg",
  },
  "Non-Veg": {
    icon: Drumstick,
    color: "text-rose-600",
    photo: "/images/menu/m1.jpg",
    label: "Non-Veg",
  },
  Starter: {
    icon: Flame,
    color: "text-amber-600",
    photo: "/images/menu/m11.jpg",
    label: "Starter",
  },
  Drinks: {
    icon: CupSoda,
    color: "text-sky-600",
    photo: "/images/menu/m8.jpg",
    label: "Drinks",
  },
};

function DietDot({ diet }: { diet: "veg" | "non-veg" }) {
  const isVeg = diet === "veg";
  return (
    <span
      title={isVeg ? "Veg" : "Non-Veg"}
      aria-label={isVeg ? "Veg" : "Non-Veg"}
      className={cn(
        "inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border",
        isVeg ? "border-emerald-600" : "border-rose-600"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", isVeg ? "bg-emerald-600" : "bg-rose-600")} />
    </span>
  );
}

export function ItemPicker({
  menu,
  cart,
  setCart,
}: {
  menu: MenuItem[];
  cart: Record<string, number>;
  setCart: (c: Record<string, number>) => void;
}) {
  const [activeSection, setActiveSection] = useState<MenuSection | null>(null);

  const change = (id: string, d: number, max: number) => {
    const q = Math.max(0, Math.min(max, (cart[id] ?? 0) + d));
    setCart({ ...cart, [id]: q });
  };

  if (activeSection === null) {
    return (
      <div className="space-y-2.5">
        <div className="text-xs font-medium text-muted-foreground">
          Select a category to browse &amp; add items:
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MENU_SECTIONS.map((sec) => {
            const meta = CATEGORY_CARDS[sec];
            const Icon = meta.icon;
            const items = menu.filter((m) => (m.section ?? "Veg") === sec);
            const selectedCount = items.reduce((s, m) => s + (cart[m.id] ?? 0), 0);

            return (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={cn(
                  "group text-left rounded-xl border border-border bg-card overflow-hidden transition-all hover:border-primary/60 hover:shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary",
                  selectedCount > 0 && "border-primary/60 ring-1 ring-primary/30"
                )}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-secondary relative">
                  <img
                    src={meta.photo}
                    alt={meta.label}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {selectedCount > 0 && (
                    <span className="absolute top-2 right-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow">
                      {selectedCount} added
                    </span>
                  )}
                </div>
                <div className="p-2.5 flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", meta.color)} />
                    <span>{meta.label}</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground">{items.length}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const visibleItems = menu.filter((m) => (m.section ?? "Veg") === activeSection);

  return (
    <div className="space-y-3">
      {/* Compact Header: Back + Category Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setActiveSection(null)}
          className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Categories
        </Button>

        <div className="flex flex-wrap items-center gap-1.5">
          {MENU_SECTIONS.map((sec) => {
            const meta = CATEGORY_CARDS[sec];
            const Icon = meta.icon;
            const isActive = activeSection === sec;
            const selectedCount = menu
              .filter((m) => (m.section ?? "Veg") === sec)
              .reduce((s, m) => s + (cart[m.id] ?? 0), 0);

            return (
              <button
                key={sec}
                type="button"
                onClick={() => setActiveSection(sec)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", !isActive && meta.color)} />
                <span>{sec}</span>
                {selectedCount > 0 && (
                  <span
                    className={cn(
                      "ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold",
                      isActive ? "bg-primary-foreground text-primary" : "bg-primary/15 text-primary"
                    )}
                  >
                    {selectedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-Photo Dish Grid for Active Category */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {visibleItems.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5 min-w-0 transition-colors",
              (cart[m.id] ?? 0) > 0 && "border-primary/50 bg-primary/5",
              m.portions === 0 && "opacity-55"
            )}
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={m.image}
                alt={m.name}
                className="h-14 w-14 shrink-0 rounded-lg object-cover bg-secondary"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <DietDot diet={m.diet ?? "veg"} />
                  <span className="font-medium text-sm leading-snug">{m.name}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  ₹{m.price} · {m.portions === 0 ? "Sold out" : `${m.portions} left`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7 rounded-full"
                disabled={(cart[m.id] ?? 0) === 0}
                onClick={() => change(m.id, -1, m.portions)}
                aria-label={`Less ${m.name}`}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-5 text-center tabular-nums text-sm font-medium">
                {cart[m.id] ?? 0}
              </span>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7 rounded-full"
                disabled={m.portions === 0 || (cart[m.id] ?? 0) >= m.portions}
                onClick={() => change(m.id, 1, m.portions)}
                aria-label={`More ${m.name}`}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const cartItems = (cart: Record<string, number>) =>
  Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ id, qty }));
