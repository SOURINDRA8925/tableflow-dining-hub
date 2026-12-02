import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MENU_SECTIONS, useStore, type MenuSection } from "@/lib/store";
import { AskForHelpDialog } from "@/components/HelpRequestPanel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowLeft, CupSoda, Drumstick, Flame, Leaf } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Today's Menu — Fancy Restaurant & Caterers" },
    { name: "description", content: "Choose Veg, Non-Veg, Starter or Drinks with real photos, order by yourself, or ask for help." },
    { property: "og:title", content: "Today's Menu — Fancy Restaurant & Caterers" },
    { property: "og:description", content: "Choose a menu category, order by yourself, or ask for help." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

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

function Index() {
  const { menu } = useStore();
  const [selectedSection, setSelectedSection] = useState<MenuSection | null>(null);

  const visibleItems = selectedSection
    ? menu.filter((m) => (m.section ?? "Veg") === selectedSection)
    : [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div className="space-y-3 max-w-xl">
          <p className="text-xs uppercase tracking-widest text-primary font-medium">Fresh today</p>
          <h1 className="text-4xl sm:text-5xl leading-tight text-foreground">
            Fancy Restaurant &amp; Caterers
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a category below to explore dishes, order directly from your table, or call our staff anytime.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <Button asChild>
              <Link to="/order">Order by yourself</Link>
            </Button>
            <AskForHelpDialog triggerLabel="Ask for Help" variant="outline" />
          </div>
        </div>
      </section>

      {selectedSection === null ? (
        /* Initial Minimalist View: ONLY Veg, Non-Veg, Starter, Drinks with real photos */
        <section className="space-y-4">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Choose a category
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MENU_SECTIONS.map((sec) => {
              const meta = CATEGORY_CARDS[sec];
              const Icon = meta.icon;
              const count = menu.filter((m) => (m.section ?? "Veg") === sec).length;

              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className="group text-left rounded-2xl border border-border bg-card overflow-hidden transition-all hover:border-primary/60 hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-secondary">
                    <img
                      src={meta.photo}
                      alt={meta.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={cn("h-4 w-4 shrink-0", meta.color)} />
                      <span className="font-display text-xl text-foreground">{meta.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{count} items</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        /* Expanded Selected Category View */
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedSection(null)}
              className="gap-1.5 px-2 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              All categories
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              {MENU_SECTIONS.map((sec) => {
                const meta = CATEGORY_CARDS[sec];
                const Icon = meta.icon;
                const isActive = selectedSection === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSelectedSection(sec)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", !isActive && meta.color)} />
                    <span>{sec}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleItems.map((m) => {
              const isVeg = (m.diet ?? "veg") === "veg";
              return (
                <Card
                  key={m.id}
                  className={cn(
                    "overflow-hidden border border-border bg-card transition-shadow hover:shadow-md",
                    m.portions === 0 && "opacity-55"
                  )}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-secondary">
                    <img
                      src={m.image}
                      alt={m.name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-lg leading-snug text-foreground">{m.name}</h2>
                      <span
                        title={isVeg ? "Veg" : "Non-Veg"}
                        className={cn(
                          "mt-1 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border",
                          isVeg ? "border-emerald-600" : "border-rose-600"
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", isVeg ? "bg-emerald-600" : "bg-rose-600")} />
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-foreground">₹{m.price}</span>
                      <span
                        className={cn(
                          "text-xs",
                          m.portions === 0
                            ? "text-muted-foreground"
                            : m.portions <= 5
                              ? "text-amber-600 font-medium"
                              : "text-emerald-600 font-medium"
                        )}
                      >
                        {m.portions === 0 ? "Sold out" : `${m.portions} left`}
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
