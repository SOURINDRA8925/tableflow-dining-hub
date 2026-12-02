import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MENU_SECTIONS, useStore, type MenuSection } from "@/lib/store";
import { AskForHelpDialog } from "@/components/HelpRequestPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Clock, PartyPopper, ShoppingBag, UtensilsCrossed } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Today's Menu — Fancy Restaurant & Caterers" },
    { name: "description", content: "See which dishes are available today across Veg, Non-Veg, Starter and Drinks, order by yourself, or ask for help." },
    { property: "og:title", content: "Today's Menu — Fancy Restaurant & Caterers" },
    { property: "og:description", content: "See which dishes are available today and order by yourself." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Index,
});

const SECTION_STYLE: Record<MenuSection, { icon: string; subtitle: string }> = {
  Veg: { icon: "🥗", subtitle: "Fresh vegetarian curries, breads, thali & desserts" },
  "Non-Veg": { icon: "🍖", subtitle: "Rich biryanis, curries & meat specialties" },
  Starter: { icon: "🍢", subtitle: "Appetizers & tandoor bites to begin with" },
  Drinks: { icon: "🥤", subtitle: "Refreshing lassi, sodas, chai & cold coffee" },
};

function Index() {
  const { menu } = useStore();
  const [section, setSection] = useState<"All" | MenuSection>("All");
  const visibleSections = section === "All" ? MENU_SECTIONS : [section];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <section className="mb-10 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Fresh today</p>
          <h1 className="mt-2 text-5xl leading-tight text-foreground md:text-6xl">What's cooking at Fancy Restaurant &amp; Caterers</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Browse Veg, Non-Veg, Starter &amp; Drinks with live portion counts. Order right from your table by yourself, pre-order ahead, or call a staff member anytime.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/order">Order by yourself / Book event</Link>
            </Button>
            <AskForHelpDialog triggerLabel="Ask for Help" variant="outline" />
          </div>
        </div>
        <div className="grid gap-3 text-sm">
          {[
            { i: UtensilsCrossed, t: "Self-order at table", d: "Order directly from your table right now" },
            { i: Clock, t: "Advance food orders", d: "At least 3 hours ahead" },
            { i: ShoppingBag, t: "Takeaway", d: "Tell us 1 hour before" },
            { i: PartyPopper, t: "Birthdays & events", d: "3–90 days ahead · 40% advance" },
          ].map(({ i: I, t, d }) => (
            <div key={t} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
              <I className="h-5 w-5 text-primary shrink-0" />
              <div>
                <div className="font-medium">{t}</div>
                <div className="text-muted-foreground">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Menu Partition Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={section === "All" ? "default" : "outline"}
            onClick={() => setSection("All")}
          >
            All ({menu.length})
          </Button>
          {MENU_SECTIONS.map((sec) => {
            const count = menu.filter((m) => (m.section ?? "Veg") === sec).length;
            return (
              <Button
                key={sec}
                type="button"
                size="sm"
                variant={section === sec ? "default" : "outline"}
                onClick={() => setSection(sec)}
                className="gap-1.5"
              >
                <span>{SECTION_STYLE[sec].icon}</span>
                <span>{sec}</span>
                <span className="text-xs opacity-75">({count})</span>
              </Button>
            );
          })}
        </div>
        <Button asChild size="sm" variant="secondary">
          <Link to="/order">Go to Self-Order →</Link>
        </Button>
      </div>

      {/* Partitioned Menu Sections */}
      <div className="space-y-8">
        {visibleSections.map((sec) => {
          const items = menu.filter((m) => (m.section ?? "Veg") === sec);
          if (items.length === 0) return null;
          const meta = SECTION_STYLE[sec];

          return (
            <section key={sec} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-semibold flex items-center gap-2">
                    <span>{meta.icon}</span>
                    <span>{sec}</span>
                  </h2>
                  <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
                </div>
                <Badge variant="outline">{items.length} dishes</Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((m) => (
                  <Card key={m.id} className={cn("p-5", m.portions === 0 && "opacity-50")}>
                    <div className="flex items-start justify-between">
                      <div className="text-5xl">{m.emoji}</div>
                      <span
                        title={(m.diet ?? "veg") === "veg" ? "Veg" : "Non-Veg"}
                        className={cn(
                          "inline-flex h-4 w-4 items-center justify-center rounded-[3px] border",
                          (m.diet ?? "veg") === "veg" ? "border-emerald-600" : "border-rose-600"
                        )}
                      >
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            (m.diet ?? "veg") === "veg" ? "bg-emerald-600" : "bg-rose-600"
                          )}
                        />
                      </span>
                    </div>
                    <div className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{sec}</div>
                    <div className="font-display text-xl">{m.name}</div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-semibold">₹{m.price}</span>
                      {m.portions === 0 ? (
                        <Badge variant="secondary">Sold out</Badge>
                      ) : (
                        <Badge className={m.portions <= 5 ? "bg-warning text-foreground" : "bg-success text-primary-foreground"}>
                          {m.portions} left
                        </Badge>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
