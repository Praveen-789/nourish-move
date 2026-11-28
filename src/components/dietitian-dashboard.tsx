import { useEffect, useRef, useState } from "react";
import { addDays, format, isSameMonth, parseISO } from "date-fns";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  completion,
  dateKey,
  dateLabel,
  itemsFor,
  planFor,
  weekdays,
  weekOf,
  type PlanItem,
} from "@/lib/care-plan";
import {
  activeSubscription,
  publishPlan,
  subscriptionCoversDay,
  useAppDispatch,
  useAppSelector,
  type Client,
} from "@/lib/store";

const frequencies = { once: "Once", daily: "Every day", weekdays: "Selected weekdays" };

export function DietitianDashboard({ today }: { today: string }) {
  const clients = useAppSelector((state) => state.care.clients);
  const [clientId, setClientId] = useState("maya");
  const client = clients[clientId]!;

  return (
    <>
      <div
        className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 py-0.5 sm:mb-6"
        role="group"
        aria-label="Clients"
      >
        {Object.values(clients).map((entry) => (
          <Button
            key={entry.id}
            type="button"
            variant="outline"
            aria-pressed={clientId === entry.id}
            className={`h-11 shrink-0 rounded-full pr-3.5 pl-1.5 shadow-none sm:pr-4 ${clientId === entry.id ? "border-primary ring-1 ring-inset ring-primary" : "bg-transparent text-muted-foreground"}`}
            onClick={() => setClientId(entry.id)}
          >
            <span
              aria-hidden="true"
              className={`grid size-7.5 place-items-center rounded-full text-xs ${clientId === entry.id ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {entry.name
                .split(" ")
                .map((word) => word.charAt(0))
                .join("")}
            </span>
            {entry.name}
          </Button>
        ))}
      </div>
      <PlanEditor key={client.id} client={client} today={today} />
    </>
  );
}

function PlanEditor({ client, today }: { client: Client; today: string }) {
  const dispatch = useAppDispatch();
  const latest = client.plans.at(-1);
  const subscribed = Boolean(activeSubscription(client));
  const queued = latest && latest.startsOn > today ? latest : undefined;
  const earliest = client.plans.some((plan) => plan.startsOn <= today)
    ? dateKey(addDays(parseISO(today), 1))
    : today;
  const [items, setItems] = useState(
    latest?.items.filter((item) => item.frequency !== "once" || latest.startsOn >= earliest) ?? [],
  );
  const [startDate, setStartDate] = useState(queued?.startsOn ?? earliest);
  const [editingId, setEditingId] = useState(items.find((item) => item.id === "oats")?.id ?? null);
  const [showPreview, setShowPreview] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const draft = { startsOn: startDate, items };
  const orderedItems = [...items].sort((a, b) =>
    (a.time || "99:99").localeCompare(b.time || "99:99"),
  );
  const missingWeekdays = items.some((item) => item.frequency === "weekdays" && !item.days.length);
  const unnamedItem = items.find((item) => !item.title.trim());

  useEffect(() => {
    if (showPreview && window.matchMedia("(max-width: 639px)").matches) {
      previewRef.current?.focus();
    }
  }, [showPreview]);

  function updateItem(id: string, change: Partial<PlanItem>) {
    setMessage("");
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  function addItem() {
    const id = crypto.randomUUID();
    setMessage("");
    setItems((current) => [
      ...current,
      { id, kind: "meal", title: "", time: "", instructions: "", frequency: "daily", days: [] },
    ]);
    setEditingId(id);
  }

  return (
    <form
      className="plan-workspace"
      onSubmit={(event) => {
        event.preventDefault();
        if (!items.length || startDate < earliest) return;
        if (missingWeekdays) return;
        if (unnamedItem) {
          setEditingId(unnamedItem.id);
          setMessage("Enter a name for each item before publishing.");
          return;
        }
        dispatch(
          publishPlan({
            clientId: client.id,
            plan: {
              startsOn: startDate,
              items: items.map((item) => ({ ...item, title: item.title.trim() })),
            },
            today,
          }),
        );
        setMessage(`Plan published for ${dateLabel(startDate)}.`);
      }}
    >
      <div className="plan-heading">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="care-label">Care plan</p>
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${subscribed ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}
          >
            <span
              className={`size-1.5 rounded-full ${subscribed ? "bg-primary" : "bg-muted-foreground"}`}
              aria-hidden="true"
            />
            {subscribed
              ? "Demo subscription active"
              : client.subscriptions.length
                ? "Demo subscription canceled"
                : "Subscription pending"}
          </span>
        </div>
        <h1 className="mt-1.5 font-display text-[34px] sm:text-[clamp(2.25rem,5vw,2.75rem)] leading-tight tracking-tight">
          {client.name}
        </h1>
      </div>
      <div className="plan-content dashboard-columns">
        <WeeklyProgress client={client} today={today} />
        <section
          className="care-panel dashboard-primary overflow-hidden"
          aria-labelledby="plan-items-heading"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">
              <h2 id="plan-items-heading" className="text-base font-semibold">
                Plan items{" "}
                <span className="font-normal text-muted-foreground">· {items.length}</span>
              </h2>
              <p className="mt-1 hidden text-[13px] text-muted-foreground sm:block">
                {queued
                  ? `Publishing replaces the plan queued for ${dateLabel(queued.startsOn)}.`
                  : "Changes apply from the effective date. Earlier check-ins stay intact."}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl shadow-none"
              onClick={addItem}
            >
              <Plus aria-hidden="true" /> Add item
            </Button>
          </div>
          {items.length ? (
            <ul className="divide-y">
              {orderedItems.map((item) => {
                const open = editingId === item.id;
                const Icon = item.kind === "meal" ? Utensils : Activity;
                return (
                  <li key={item.id} className={open ? "care-highlight" : undefined}>
                    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.75rem] items-center gap-3 py-2.5 pr-1.5 pl-4 sm:grid-cols-[2.75rem_2.25rem_minmax(0,1fr)_2.75rem] sm:px-5 sm:py-3">
                      <p className="hidden text-[13px] font-semibold tabular-nums sm:block">
                        {item.time || "Anytime"}
                      </p>
                      <span
                        className={`grid size-9 place-items-center rounded-[10px] ${item.kind === "meal" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold wrap-break-word">{item.title || "New item"}</p>
                        <p className="text-[13px] wrap-break-word text-muted-foreground">
                          <span className="sm:hidden">{item.time || "Anytime"} · </span>
                          <span className="hidden sm:inline">
                            {item.kind === "meal" ? "Meal" : "Movement"} ·{" "}
                          </span>
                          {frequencies[item.frequency]}
                          {!open && item.instructions && (
                            <span className="hidden sm:inline"> · {item.instructions}</span>
                          )}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-11 rounded-xl text-muted-foreground"
                        aria-label={`${open ? "Close" : "Edit"} ${item.title || "new item"}`}
                        aria-expanded={open}
                        aria-controls={open ? `edit-${item.id}` : undefined}
                        onClick={() => setEditingId(open ? null : item.id)}
                      >
                        {open ? (
                          <ChevronUp aria-hidden="true" />
                        ) : (
                          <ChevronDown aria-hidden="true" />
                        )}
                      </Button>
                    </div>
                    {open && (
                      <fieldset
                        id={`edit-${item.id}`}
                        className="grid min-w-0 gap-3.5 px-4 pt-1 pb-4 sm:gap-4 sm:pt-0 sm:pr-5 sm:pb-5 sm:pl-21"
                      >
                        <legend className="sr-only">{item.title || "New item"}</legend>
                        <div className="grid grid-cols-[minmax(0,1fr)_minmax(5.75rem,auto)] gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                          <label className="care-input-label">
                            Name
                            <input
                              className="care-field min-w-0 h-11.5 text-base sm:h-11 sm:text-sm"
                              value={item.title}
                              onChange={(event) =>
                                updateItem(item.id, { title: event.target.value })
                              }
                            />
                          </label>
                          <label className="care-input-label">
                            Time
                            <input
                              className="care-field min-w-0 h-11.5 text-base sm:h-11 sm:text-sm"
                              type="time"
                              value={item.time}
                              onChange={(event) =>
                                updateItem(item.id, { time: event.target.value })
                              }
                            />
                          </label>
                        </div>
                        <div className="grid gap-3.5 sm:flex sm:flex-wrap sm:gap-4">
                          <fieldset>
                            <legend className="mb-1.5 text-[13px] font-semibold">Type</legend>
                            <div className="care-segments grid w-full grid-cols-2 sm:flex sm:w-fit">
                              {(["meal", "movement"] as const).map((kind) => (
                                <button
                                  key={kind}
                                  type="button"
                                  aria-pressed={item.kind === kind}
                                  onClick={() => updateItem(item.id, { kind })}
                                >
                                  {kind === "meal" ? "Meal" : "Movement"}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                          <fieldset>
                            <legend className="mb-1.5 text-[13px] font-semibold">Frequency</legend>
                            <div className="care-segments grid w-full grid-cols-3 sm:flex sm:w-fit">
                              {(["once", "daily", "weekdays"] as const).map((frequency) => (
                                <button
                                  key={frequency}
                                  type="button"
                                  aria-pressed={item.frequency === frequency}
                                  onClick={() => updateItem(item.id, { frequency })}
                                >
                                  {frequency === "weekdays" ? "Weekdays…" : frequencies[frequency]}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                        </div>
                        {item.frequency === "weekdays" && (
                          <div className="flex flex-wrap gap-2" role="group" aria-label="Repeat on">
                            {weekdays.map((day) => (
                              <label
                                key={day}
                                className="flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1.5 text-xs"
                              >
                                <input
                                  type="checkbox"
                                  className="accent-primary"
                                  checked={item.days.includes(day)}
                                  onChange={(event) =>
                                    updateItem(item.id, {
                                      days: event.target.checked
                                        ? [...item.days, day]
                                        : item.days.filter((entry) => entry !== day),
                                    })
                                  }
                                />
                                {day}
                              </label>
                            ))}
                            {!item.days.length && (
                              <p className="w-full text-xs text-destructive">
                                Choose at least one weekday.
                              </p>
                            )}
                          </div>
                        )}
                        <label className="care-input-label">
                          <span>
                            Instructions{" "}
                            <span className="font-normal text-muted-foreground">· optional</span>
                          </span>
                          <textarea
                            className="care-field resize-y text-base sm:text-sm"
                            rows={2}
                            value={item.instructions}
                            onChange={(event) =>
                              updateItem(item.id, { instructions: event.target.value })
                            }
                          />
                        </label>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-11 rounded-xl text-destructive"
                            onClick={() => {
                              setMessage("");
                              setEditingId(null);
                              setItems((current) =>
                                current.filter((entry) => entry.id !== item.id),
                              );
                            }}
                          >
                            <Trash2 aria-hidden="true" /> Remove
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-11 rounded-xl shadow-none"
                            onClick={() => setEditingId(null)}
                          >
                            Done editing
                          </Button>
                        </div>
                      </fieldset>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              Add a meal or movement item to start this client’s plan.
            </p>
          )}
        </section>
      </div>
      <div
        ref={previewRef}
        id="plan-preview"
        tabIndex={-1}
        hidden={!showPreview}
        className="plan-preview care-panel p-4 sm:p-5"
      >
        <h2 className="font-semibold">Schedule preview</h2>
        {startDate ? (
          <ul className="mt-2 divide-y">
            {Array.from({ length: 7 }, (_, index) =>
              dateKey(addDays(parseISO(startDate), index)),
            ).map((day) => (
              <li key={day} className="flex flex-wrap gap-x-4 gap-y-1 py-2 text-sm">
                <span className="w-25 shrink-0 font-medium">{dateLabel(day)}</span>
                <span className="text-muted-foreground">
                  {itemsFor(draft, day)
                    .map((item) => item.title || "Untitled item")
                    .join(", ") || "Nothing scheduled"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Choose an effective date to preview the schedule.
          </p>
        )}
      </div>

      <div className="plan-toolbar">
        <label className="plan-effective care-field flex min-h-11 items-center gap-2 text-sm">
          <CalendarDays
            className="hidden size-4 text-muted-foreground sm:block"
            aria-hidden="true"
          />
          <span className="text-muted-foreground">Effective</span>
          <input
            aria-label="Effective date"
            className="min-w-0 text-base font-semibold sm:text-sm"
            type="date"
            required
            min={earliest}
            value={startDate}
            onChange={(event) => {
              setMessage("");
              setStartDate(event.target.value);
            }}
          />
        </label>
        <p className="plan-effective-hint text-xs text-muted-foreground sm:hidden">
          Earlier check-ins stay intact.
        </p>
        <Button
          type="button"
          variant="outline"
          className="h-12 rounded-xl shadow-none sm:h-11"
          aria-expanded={showPreview}
          aria-controls="plan-preview"
          onClick={() => setShowPreview((open) => !open)}
        >
          Preview 7 days
        </Button>
        <Button
          type="submit"
          className="h-12 rounded-xl sm:h-11"
          disabled={!items.length || missingWeekdays}
        >
          Publish plan
        </Button>
        {message && (
          <p
            role="status"
            className="plan-result rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground"
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}

function WeeklyProgress({ client, today }: { client: Client; today: string }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const days = weekOf(dateKey(addDays(parseISO(today), weekOffset * 7)));
  const first = parseISO(days[0]!);
  const last = parseISO(days[6]!);
  const rows = days.map((day) => {
    const items = itemsFor(planFor(client.plans, day), day);
    const tracked = day <= today && subscriptionCoversDay(client, day);
    return { day, items, tracked, done: completion(items, client.checkIns, day) };
  });
  const notes = rows.flatMap(({ day, items }) =>
    items.flatMap((item) => {
      const note = client.checkIns[day]?.[item.id]?.note;
      return note ? [{ day, item, note }] : [];
    }),
  );
  let skipped = 0;
  const stats = { meal: { done: 0, total: 0 }, movement: { done: 0, total: 0 } };
  for (const { day, items, tracked } of rows) {
    if (!tracked) continue;
    for (const item of items) {
      const status = client.checkIns[day]?.[item.id]?.status;
      stats[item.kind].total += 1;
      if (status === "done") stats[item.kind].done += 1;
      if (status === "skipped") skipped += 1;
    }
  }

  return (
    <>
      <section
        className="care-panel dashboard-progress px-4 pt-3.5 pb-4 sm:p-5 sm:px-6"
        aria-labelledby="progress-heading"
      >
        <div className="mb-3.5 flex items-center justify-between gap-2 sm:mb-5">
          <div>
            <h2 id="progress-heading" className="care-label">
              Weekly progress
            </h2>
            <p className="mt-1 font-semibold">
              {format(first, "MMM d")} – {format(last, isSameMonth(first, last) ? "d" : "MMM d")}
            </p>
          </div>
          <div className="flex gap-1">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-11 rounded-xl shadow-none"
              aria-label="Previous week"
              onClick={() => setWeekOffset((week) => week - 1)}
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-11 rounded-xl shadow-none"
              aria-label="Next week"
              disabled={weekOffset === 0}
              onClick={() => setWeekOffset((week) => week + 1)}
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
        <ul className="grid grid-cols-7 gap-1.5 text-center text-xs sm:gap-2">
          {rows.map(({ day, items, tracked, done }) => {
            const label = !items.length
              ? "Nothing scheduled"
              : day > today
                ? "Upcoming"
                : tracked
                  ? `${done} of ${items.length} complete`
                  : "Subscription inactive";
            return (
              <li key={day}>
                <div
                  role="img"
                  aria-label={`${dateLabel(day)}: ${label}`}
                  title={label}
                  className={`flex h-16 items-end sm:h-24 overflow-hidden rounded-[10px] ${items.length ? "bg-muted" : "border border-dashed border-input"}`}
                >
                  {tracked && items.length > 0 && (
                    <div
                      className="w-full bg-primary"
                      style={{ height: `${(done / items.length) * 100}%` }}
                    />
                  )}
                </div>
                <p
                  aria-hidden="true"
                  className={`mt-1.5 ${day === today ? "font-semibold" : "text-muted-foreground"}`}
                >
                  {format(parseISO(day), "EEE")}
                </p>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 hidden flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-primary" aria-hidden="true" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-[3px] border border-dashed border-input"
              aria-hidden="true"
            />{" "}
            Nothing scheduled
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-muted" aria-hidden="true" /> Scheduled
          </span>
        </div>
        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t pt-3.5 sm:mt-5 sm:pt-5">
          {(["meal", "movement"] as const).map((kind) => (
            <div key={kind}>
              <p className="font-display text-2xl leading-none sm:text-[26px]">
                {stats[kind].done}
                <span className="text-base text-muted-foreground">/{stats[kind].total}</span>
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {kind === "meal" ? "Meals" : "Movement"}
              </p>
            </div>
          ))}
          <div>
            <p className="font-display text-2xl leading-none sm:text-[26px]">{skipped}</p>
            <p className="mt-1 text-[13px] text-muted-foreground">Skipped</p>
          </div>
        </div>
      </section>
      <section className="care-panel dashboard-secondary px-4 pt-3.5 pb-4 sm:p-5 sm:px-6">
        <h2 className="care-label">Client notes</h2>
        {notes.length ? (
          <ul className="mt-2 divide-y text-sm">
            {notes.map(({ day, item, note }) => (
              <li key={`${day}-${item.id}`} className="py-3">
                <p className="font-semibold">
                  {item.title} · {dateLabel(day)}
                </p>
                <p className="mt-1 wrap-break-word text-muted-foreground">{note}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-2.5 flex items-center gap-3 sm:mt-4">
            <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground sm:grid">
              <MessageSquare className="size-4" aria-hidden="true" />
            </span>
            <p className="text-sm text-muted-foreground">
              No notes this week. Check-in notes show up here.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
