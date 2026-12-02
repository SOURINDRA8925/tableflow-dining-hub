import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MENU_SECTIONS, type MenuItem, type MenuSection } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

const SECTION_META: Record<MenuSection, { icon: string; subtitle: string; badgeClass: string }> = {
  Veg: {
    icon: "🥗",
    subtitle: "Fresh vegetarian curries, breads, thali & sweets",
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  "Non-Veg": {
    icon: "🍖",
    subtitle: "Biryanis, curries & chef's signature meats",
    badgeClass: "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  Starter: {
    icon: "🍢",
    subtitle: "Crisp veg & non-veg appetizers",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  Drinks: {
    icon: "🥤",
    subtitle: "Chilled beverages, lassi, soda & chai",
    badgeClass: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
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
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isVeg ? "bg-emerald-600" : "bg-rose-600"
        )}
      />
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
  const [activeSection, setActiveSection] = useState<"All" | MenuSection>("All");

  const change = (id: string, d: number, max: number) => {
    const q = Math.max(0, Math.min(max, (cart[id] ?? 0) + d));
    setCart({ ...cart, [id]: q });
  };

  const sectionsToRender = activeSection === "All" ? MENU_SECTIONS : [activeSection];

  return (
    <div className="space-y-4">
      {/* Partition Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-lg bg-secondary/50 p-1.5">
        <button
          type="button"
          onClick={() => setActiveSection("All")}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
            activeSection === "All"
              ? "bg-background text-foreground shadow-sm font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          All Menu ({menu.length})
        </button>
        {MENU_SECTIONS.map((sec) => {
          const items = menu.filter((m) => (m.section ?? "Veg") === sec);
          const selectedCount = items.reduce((s, m) => s + (cart[m.id] ?? 0), 0);
          const meta = SECTION_META[sec];
          return (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveSection(sec)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                activeSection === sec
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{meta.icon}</span>
              <span>{sec}</span>
              {selectedCount > 0 ? (
                <Badge className="h-4 px-1.5 text-[10px] leading-none">{selectedCount}</Badge>
              ) : (
                <span className="text-[11px] opacity-60">({items.length})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Partitioned Sections */}
      <div className="space-y-4">
        {sectionsToRender.map((sec) => {
          const sectionItems = menu.filter((m) => (m.section ?? "Veg") === sec);
          if (sectionItems.length === 0) return null;
          const meta = SECTION_META[sec];
          const sectionSelected = sectionItems.reduce((s, m) => s + (cart[m.id] ?? 0), 0);

          return (
            <section
              key={sec}
              className="rounded-xl border border-border bg-secondary/20 p-3 sm:p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg leading-none">{meta.icon}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground leading-tight">{sec}</h3>
                    <p className="text-[11px] text-muted-foreground">{meta.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {sectionSelected > 0 && (
                    <Badge className="text-[10px]">{sectionSelected} selected</Badge>
                  )}
                  <Badge variant="outline" className={cn("text-[10px]", meta.badgeClass)}>
                    {sectionItems.length} items
                  </Badge>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {sectionItems.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "flex items-center justify-between rounded-lg border border-border bg-card p-3 min-w-0 transition-colors",
                      (cart[m.id] ?? 0) > 0 && "border-primary/50 bg-primary/5",
                      m.portions === 0 && "opacity-60"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 mr-2">
                      <span className="text-2xl shrink-0">{m.emoji}</span>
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
                        className="h-8 w-8"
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
                        className="h-8 w-8"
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
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const cartItems = (cart: Record<string, number>) =>
  Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ id, qty }));
