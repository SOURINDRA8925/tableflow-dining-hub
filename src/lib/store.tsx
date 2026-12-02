import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DAY, HOUR } from "./rules";

export type Payment = "cash" | "card" | "upi";
export type MenuSection = "Veg" | "Non-Veg" | "Starter" | "Drinks";
export const MENU_SECTIONS: readonly MenuSection[] = ["Veg", "Non-Veg", "Starter", "Drinks"];
export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  section: MenuSection;
  diet: "veg" | "non-veg";
  portions: number;
  emoji: string;
  image: string;
};
export type OrderStatus = "placed" | "cooking" | "ready" | "served" | "paid";
export type Order = {
  id: string; source: "customer" | "staff"; type: "dine-in" | "takeaway" | "table";
  customer: string; table?: string; waiter?: string; items: { id: string; qty: number }[];
  scheduledFor: number; createdAt: number; status: OrderStatus; payment?: Payment; total: number;
};
export type EventBooking = {
  id: string; customer: string; phone: string; occasion: string; date: number; guests: number;
  total: number; deposit: number; status: "pending-permit" | "confirmed" | "rejected" | "cancelled";
};
export type HelpRequest = {
  id: string;
  table: string;
  customer: string;
  topic: string;
  message?: string;
  createdAt: number;
  status: "open" | "acknowledged" | "resolved";
  handledBy?: string;
};
export type Attendance = { id: string; name: string; role: "Cashier" | "Cook" | "Waiter"; date: string; checkIn?: string; checkOut?: string | undefined };
export type TableLock = { table: string; waiterName: string; sessionId: string; updatedAt: number };
type State = {
  menu: MenuItem[];
  orders: Order[];
  events: EventBooking[];
  attendance: Attendance[];
  tableLocks?: Record<string, TableLock>;
  helpRequests?: HelpRequest[];
};

const MENU: MenuItem[] = [
  // Veg
  { id: "m2", name: "Paneer Butter Masala", price: 240, category: "Veg", section: "Veg", diet: "veg", portions: 8, emoji: "🧈", image: "/images/menu/m2.jpg" },
  { id: "m3", name: "Masala Dosa", price: 140, category: "Veg", section: "Veg", diet: "veg", portions: 12, emoji: "🥞", image: "/images/menu/m3.jpg" },
  { id: "m5", name: "Veg Thali", price: 200, category: "Veg", section: "Veg", diet: "veg", portions: 7, emoji: "🍱", image: "/images/menu/m5.jpg" },
  { id: "m6", name: "Butter Naan", price: 50, category: "Veg", section: "Veg", diet: "veg", portions: 30, emoji: "🫓", image: "/images/menu/m6.jpg" },
  { id: "m18", name: "Dal Makhani", price: 190, category: "Veg", section: "Veg", diet: "veg", portions: 10, emoji: "🍲", image: "/images/menu/m18.jpg" },
  { id: "m7", name: "Gulab Jamun", price: 90, category: "Veg", section: "Veg", diet: "veg", portions: 15, emoji: "🍮", image: "/images/menu/m7.jpg" },
  // Non-Veg
  { id: "m1", name: "Chicken Biryani", price: 280, category: "Non-Veg", section: "Non-Veg", diet: "non-veg", portions: 10, emoji: "🍛", image: "/images/menu/m1.jpg" },
  { id: "m4", name: "Fish Curry & Rice", price: 320, category: "Non-Veg", section: "Non-Veg", diet: "non-veg", portions: 5, emoji: "🐟", image: "/images/menu/m4.jpg" },
  { id: "m9", name: "Butter Chicken", price: 300, category: "Non-Veg", section: "Non-Veg", diet: "non-veg", portions: 10, emoji: "🍗", image: "/images/menu/m9.jpg" },
  { id: "m10", name: "Mutton Rogan Josh", price: 360, category: "Non-Veg", section: "Non-Veg", diet: "non-veg", portions: 8, emoji: "🍖", image: "/images/menu/m10.jpg" },
  // Starter
  { id: "m11", name: "Paneer Tikka", price: 190, category: "Starter", section: "Starter", diet: "veg", portions: 12, emoji: "🧀", image: "/images/menu/m11.jpg" },
  { id: "m12", name: "Veg Spring Rolls", price: 150, category: "Starter", section: "Starter", diet: "veg", portions: 14, emoji: "🥟", image: "/images/menu/m12.jpg" },
  { id: "m13", name: "Crispy Chilli Baby Corn", price: 170, category: "Starter", section: "Starter", diet: "veg", portions: 12, emoji: "🌽", image: "/images/menu/m13.jpg" },
  { id: "m14", name: "Chicken 65", price: 220, category: "Starter", section: "Starter", diet: "non-veg", portions: 10, emoji: "🍗", image: "/images/menu/m14.jpg" },
  { id: "m15", name: "Tandoori Chicken Wings", price: 240, category: "Starter", section: "Starter", diet: "non-veg", portions: 9, emoji: "🔥", image: "/images/menu/m15.jpg" },
  // Drinks
  { id: "m8", name: "Mango Lassi", price: 110, category: "Drinks", section: "Drinks", diet: "veg", portions: 12, emoji: "🥭", image: "/images/menu/m8.jpg" },
  { id: "m16", name: "Fresh Lime Soda", price: 80, category: "Drinks", section: "Drinks", diet: "veg", portions: 20, emoji: "🍋", image: "/images/menu/m16.jpg" },
  { id: "m17", name: "Masala Chai", price: 50, category: "Drinks", section: "Drinks", diet: "veg", portions: 25, emoji: "☕", image: "/images/menu/m17.jpg" },
  { id: "m19", name: "Cold Coffee", price: 120, category: "Drinks", section: "Drinks", diet: "veg", portions: 15, emoji: "🧋", image: "/images/menu/m19.jpg" },
  { id: "m20", name: "Chilled Coke", price: 60, category: "Drinks", section: "Drinks", diet: "veg", portions: 24, emoji: "🥤", image: "/images/menu/m20.jpg" },
];
export const STAFF: { name: string; role: Attendance["role"] }[] = [
  { name: "Ravi Kumar", role: "Cashier" }, { name: "Anita Roy", role: "Cashier" },
  { name: "Suresh Pal", role: "Cook" }, { name: "Meena Das", role: "Cook" }, { name: "Imran Ali", role: "Cook" },
  { name: "Arjun Sen", role: "Waiter" }, { name: "Priya Ghosh", role: "Waiter" }, { name: "Rahul Bose", role: "Waiter" },
];

export const priceOf = (menu: MenuItem[], items: Order["items"]) =>
  items.reduce((s, i) => s + (menu.find((m) => m.id === i.id)?.price ?? 0) * i.qty, 0);
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
export const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

function seed(): State {
  const now = Date.now();
  let r = 7;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const pays: Payment[] = ["cash", "card", "upi", "upi"];
  const orders: Order[] = [];
  for (let d = 13; d >= 1; d--) {
    const n = 6 + Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      const items = [{ id: MENU[Math.floor(rnd() * 7)]!.id, qty: 1 + Math.floor(rnd() * 3) }, { id: "m6", qty: Math.floor(rnd() * 4) }].filter((i) => i.qty);
      const t = now - d * DAY + k * HOUR;
      orders.push({ id: uid(), source: rnd() > 0.5 ? "staff" : "customer", type: rnd() > 0.7 ? "takeaway" : "table", customer: "Walk-in", items, scheduledFor: t, createdAt: t, status: "paid", payment: pays[Math.floor(rnd() * 4)]!, total: priceOf(MENU, items) });
    }
  }
  orders.push(
    { id: uid(), source: "staff", type: "table", customer: "Table 4 (Arjun Sen)", table: "4", waiter: "Arjun Sen", items: [{ id: "m1", qty: 2 }, { id: "m6", qty: 4 }], scheduledFor: now, createdAt: now - 600000, status: "cooking", total: priceOf(MENU, [{ id: "m1", qty: 2 }, { id: "m6", qty: 4 }]) },
    { id: uid(), source: "customer", type: "takeaway", customer: "Sneha", items: [{ id: "m3", qty: 3 }], scheduledFor: now + 2 * HOUR, createdAt: now - 3600000, status: "placed", total: 420 },
  );
  const attendance: Attendance[] = [];
  for (let d = 6; d >= 0; d--) for (const s of STAFF) {
    if (rnd() < 0.12) continue;
    const late = rnd() < 0.2;
    attendance.push({ id: uid(), name: s.name, role: s.role, date: dayKey(now - d * DAY), checkIn: late ? "09:4" + Math.floor(rnd() * 9) : "08:5" + Math.floor(rnd() * 9), checkOut: d === 0 ? undefined : "18:0" + Math.floor(rnd() * 9) });
  }
  return {
    menu: MENU, orders, attendance,
    events: [
      { id: uid(), customer: "Kabir Mehta", phone: "98300 12345", occasion: "Birthday", date: now + 3.5 * DAY, guests: 45, total: 22500, deposit: 9000, status: "pending-permit" },
      { id: uid(), customer: "Sneha Joshi", phone: "98700 56789", occasion: "Anniversary", date: now + 10 * DAY, guests: 60, total: 36000, deposit: 14400, status: "pending-permit" },
      { id: uid(), customer: "Rajan Kapoor", phone: "99100 11223", occasion: "Corporate Dinner", date: now + 20 * DAY, guests: 25, total: 15000, deposit: 6000, status: "confirmed" },
    ],
    tableLocks: {},
    helpRequests: [],
  };
}

function normalizeState(parsed: Partial<State>): State {
  const fallback = seed();
  const savedMenu = Array.isArray(parsed.menu) ? parsed.menu : [];
  const savedById = new Map(savedMenu.map((m) => [m.id, m]));
  const mergedMenu: MenuItem[] = MENU.map((def) => {
    const existing = savedById.get(def.id);
    if (!existing) return def;
    return {
      ...def,
      portions: typeof existing.portions === "number" ? existing.portions : def.portions,
      price: typeof existing.price === "number" ? existing.price : def.price,
    };
  });
  const knownIds = new Set(MENU.map((m) => m.id));
  const extraItems = savedMenu.filter((m) => !knownIds.has(m.id)).map((m) => ({
    ...m,
    section: m.section ?? "Veg",
    diet: m.diet ?? "veg",
    image: m.image ?? "/images/menu/m1.jpg",
  }));

  return {
    menu: [...mergedMenu, ...extraItems],
    orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
    events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
    attendance: Array.isArray(parsed.attendance) ? parsed.attendance : fallback.attendance,
    tableLocks: parsed.tableLocks ?? {},
    helpRequests: Array.isArray(parsed.helpRequests) ? parsed.helpRequests : [],
  };
}

const KEY = "resto-proto-v1";
type Ctx = State & { set: (fn: (s: State) => State) => void; reset: () => void; uid: () => string };
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => seed());
  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const normalized = normalizeState(JSON.parse(raw));
        localStorage.setItem(KEY, JSON.stringify(normalized));
        setState(normalized);
      } catch {
        setState(seed());
      }
    } else {
      localStorage.setItem(KEY, JSON.stringify(state));
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          setState(normalizeState(JSON.parse(e.newValue)));
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const set = (fn: (s: State) => State) => setState((s) => { const n = fn(s); localStorage.setItem(KEY, JSON.stringify(n)); return n; });
  const reset = () => { const s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); setState(s); };
  return <C.Provider value={{ ...state, set, reset, uid }}>{children}</C.Provider>;
}
export function useStore() { const c = useContext(C); if (!c) throw new Error("no store"); return c; }
