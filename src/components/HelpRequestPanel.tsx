import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BellRing, CheckCircle2, Clock, HelpCircle, MessageSquare, Send } from "lucide-react";

const HELP_TOPICS = [
  "Call Waiter to Table",
  "Water / Extra Cutlery",
  "Menu / Allergy Question",
  "Bring Bill / Payment Help",
  "Clean Table / Other",
] as const;

const TABLES = Array.from({ length: 20 }, (_, i) => String(i + 1));

export function HelpRequestPanel({
  defaultTable = "",
  compact = false,
  onSubmitted,
}: {
  defaultTable?: string;
  compact?: boolean;
  onSubmitted?: () => void;
}) {
  const { helpRequests = [], set, uid } = useStore();
  const [table, setTable] = useState(defaultTable || "1");
  const [customer, setCustomer] = useState("");
  const [topic, setTopic] = useState<string>(HELP_TOPICS[0]);
  const [message, setMessage] = useState("");

  const activeRequests = helpRequests
    .filter((r) => r.status !== "resolved")
    .slice()
    .reverse();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!table) return void toast.error("Please select your table or location.");
    const trimmedMsg = message.trim();

    set((s) => ({
      ...s,
      helpRequests: [
        ...(s.helpRequests ?? []),
        {
          id: uid(),
          table,
          customer: customer.trim() || (table === "Counter" ? "Guest" : `Table ${table} Guest`),
          topic,
          ...(trimmedMsg ? { message: trimmedMsg } : {}),
          createdAt: Date.now(),
          status: "open",
        },
      ],
    }));

    setMessage("");
    toast.success("Help request sent! A staff member has been alerted.");
    onSubmitted?.();
  };

  return (
    <div className="space-y-4">
      <Card className={cn("space-y-4 border-primary/25", compact ? "p-4 border-0 shadow-none bg-transparent" : "p-5 sm:p-6")}>
        {!compact && (
          <div className="space-y-1 border-b border-border pb-3">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <BellRing className="h-5 w-5 text-primary" />
              Need Assistance? Ask Our Staff
            </h2>
            <p className="text-xs text-muted-foreground">
              Send a quick alert to our waiters for water, menu questions, bill settlement, or table assistance.
            </p>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Where are you seated?</Label>
              <Select value={table} onValueChange={setTable}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose table or counter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Counter">Takeaway / Front Counter</SelectItem>
                  {TABLES.map((t) => (
                    <SelectItem key={t} value={t}>
                      Table {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Your Name (Optional)</Label>
              <Input
                placeholder="e.g. Priya"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">How can we help?</Label>
            <div className="flex flex-wrap gap-1.5">
              {HELP_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer",
                    topic === t
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
              Additional Details (Optional)
            </Label>
            <Textarea
              rows={2}
              placeholder="e.g. Need 2 extra spoons, or ask if Paneer Tikka can be made less spicy..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full gap-2">
            <Send className="h-4 w-4" />
            Send Help Request to Staff
          </Button>
        </form>
      </Card>

      {activeRequests.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Active Help Requests ({activeRequests.length})
          </h3>
          <div className="space-y-2">
            {activeRequests.map((r) => (
              <div
                key={r.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs",
                  r.status === "acknowledged"
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-amber-500/40 bg-amber-500/10"
                )}
              >
                <div>
                  <div className="font-semibold text-foreground">
                    {r.table === "Counter" ? "Counter" : `Table ${r.table}`} · {r.topic}
                  </div>
                  {r.message && <p className="text-muted-foreground mt-0.5">{r.message}</p>}
                </div>
                {r.status === "acknowledged" ? (
                  <Badge className="bg-emerald-600 text-white gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    {r.handledBy ? `${r.handledBy} is coming` : "Staff on the way"}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-amber-500/50 text-amber-800 dark:text-amber-300 gap-1">
                    <Clock className="h-3 w-3" />
                    Waiting for staff
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AskForHelpDialog({
  triggerLabel = "Ask for Help",
  variant = "outline",
}: {
  triggerLabel?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant={variant} className="gap-2">
          <HelpCircle className="h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-primary" />
            Ask Our Staff for Help
          </DialogTitle>
          <DialogDescription>
            Seated at a table or ordering online? Alert our team right away and someone will assist you shortly.
          </DialogDescription>
        </DialogHeader>
        <HelpRequestPanel compact />
      </DialogContent>
    </Dialog>
  );
}
