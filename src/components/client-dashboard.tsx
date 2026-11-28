import { useState } from "react";
import { Activity, Bell, CalendarDays, Check, Clock3, ClipboardList, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  completion,
  dateLabel,
  itemsFor,
  itemTime,
  planFor,
  type CheckIn,
  type PlanItem,
} from "@/lib/care-plan";
import {
  activateSubscription,
  clearStatus,
  saveCheckIn,
  setDailyReminder,
  useAppDispatch,
  type Client,
} from "@/lib/store";

export function ClientDashboard({ client, today }: { client: Client; today: string }) {
  const dispatch = useAppDispatch();
  const plan = planFor(client.plans, today);
  const latest = client.plans.at(-1);
  const items = itemsFor(plan, today);
  const done = completion(items, client.checkIns, today);
  const upcoming = latest && latest.startsOn > today;

  return (
    <>
      <div className="care-banner mb-6 flex flex-wrap items-end justify-between gap-5 p-5 sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <CalendarDays className="size-4" aria-hidden="true" /> {dateLabel(today)}
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Your plan today</h1>
          <p className="mt-2 text-muted-foreground">Welcome, {client.name}.</p>
        </div>
        <span className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-secondary-foreground">
          {client.subscribedOn ? "Demo subscription active" : "Subscription pending"}
        </span>
      </div>

      {latest && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-accent bg-accent/70 px-4 py-3 text-sm text-accent-foreground"
        >
          <Bell className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {upcoming
              ? `${plan ? "Your updated plan starts" : "Your first plan starts"} ${dateLabel(latest.startsOn)}.`
              : `Your dietitian’s plan has been available since ${dateLabel(latest.startsOn)}.`}
          </p>
        </div>
      )}

      {!latest ? (
        <section className="care-panel p-6">
          <ClipboardList className="mb-4 size-6 text-primary" aria-hidden="true" />
          <h2 className="font-display text-2xl">Waiting for your plan</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your plan will appear here once your dietitian publishes it.
          </p>
        </section>
      ) : !client.subscribedOn ? (
        <section className="care-panel p-6">
          <ClipboardList className="mb-4 size-6 text-primary" aria-hidden="true" />
          <h2 className="font-display text-2xl">Activate your plan</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Start a demo subscription to open your plan. No payment is collected.
          </p>
          <Button className="mt-5 rounded-xl" onClick={() => dispatch(activateSubscription(today))}>
            Activate demo subscription
          </Button>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section aria-labelledby="today-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="today-heading" className="font-display text-2xl">
                Meals &amp; movement
              </h2>
            </div>
            {items.length ? (
              <ul className="grid gap-3">
                {items.map((item) => (
                  <ChecklistItem
                    key={`${today}-${item.id}`}
                    item={item}
                    day={today}
                    checkIn={client.checkIns[today]?.[item.id]}
                  />
                ))}
              </ul>
            ) : (
              <p className="care-panel p-5 text-sm text-muted-foreground">
                {plan
                  ? "There’s nothing scheduled today."
                  : "Your checklist will open on your start date."}
              </p>
            )}
          </section>

          <aside className="grid gap-4">
            {items.length > 0 && (
              <section className="care-panel bg-secondary/65 p-5">
                <h2 className="font-display text-2xl">Daily progress</h2>
                <p className="mt-2 text-sm text-secondary-foreground">
                  {done} of {items.length} complete
                </p>
                <progress
                  className="completion-meter mt-3"
                  aria-label="Daily progress"
                  value={done}
                  max={items.length}
                />
              </section>
            )}
            <section className="care-panel p-5">
              <h2 className="flex items-center gap-2 font-display text-2xl">
                <Bell className="size-5 text-primary" aria-hidden="true" /> Reminders
              </h2>
              <label className="mt-4 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={client.dailyReminder}
                  onChange={(event) => dispatch(setDailyReminder(event.target.checked))}
                />
                Show daily reminder
              </label>
              {client.dailyReminder && (
                <p className="mt-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
                  {items.length
                    ? `Today you have ${items.length} scheduled items. ${done} completed so far.`
                    : "There are no scheduled items today."}
                </p>
              )}
              <p className="mt-3 text-xs text-muted-foreground">
                Reminders and plan alerts appear inside this demo.
              </p>
            </section>
          </aside>
        </div>
      )}
    </>
  );
}

function ChecklistItem({
  item,
  day,
  checkIn,
}: {
  item: PlanItem;
  day: string;
  checkIn: CheckIn | undefined;
}) {
  const dispatch = useAppDispatch();
  const [note, setNote] = useState(checkIn?.note ?? "");
  const Icon = item.kind === "meal" ? Utensils : Activity;

  function toggleStatus(status: "done" | "skipped") {
    const entry = { day, itemId: item.id };
    if (checkIn?.status === status) dispatch(clearStatus(entry));
    else dispatch(saveCheckIn({ ...entry, change: { status } }));
  }

  return (
    <li className="care-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${item.kind === "meal" ? "bg-accent text-accent-foreground" : "bg-secondary text-primary"}`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-36 flex-1">
          <h3 className="font-semibold break-words">{item.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 className="size-3" aria-hidden="true" /> {itemTime(item.time)}
          </p>
          {item.instructions && (
            <p className="mt-2 text-sm text-muted-foreground break-words">{item.instructions}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            className="rounded-lg shadow-none"
            variant={checkIn?.status === "done" ? "default" : "outline"}
            aria-label={`Done: ${item.title}`}
            aria-pressed={checkIn?.status === "done"}
            onClick={() => toggleStatus("done")}
          >
            <Check aria-hidden="true" />
            Done
          </Button>
          <Button
            size="sm"
            className="rounded-lg shadow-none"
            variant={checkIn?.status === "skipped" ? "secondary" : "outline"}
            aria-label={`Skipped: ${item.title}`}
            aria-pressed={checkIn?.status === "skipped"}
            onClick={() => toggleStatus("skipped")}
          >
            Skipped
          </Button>
        </div>
      </div>
      <details className="mt-3 text-sm sm:ml-14">
        <summary className="w-fit cursor-pointer text-primary">
          {checkIn?.note ? "Edit note" : "Add a note"}
        </summary>
        <form
          className="mt-2 space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            dispatch(saveCheckIn({ day, itemId: item.id, change: { note: note.trim() } }));
          }}
        >
          <textarea
            aria-label={`Note for ${item.title}`}
            className="w-full rounded-md border border-input bg-background p-2"
            rows={2}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <Button
            size="sm"
            variant="outline"
            type="submit"
            disabled={note.trim() === (checkIn?.note ?? "")}
          >
            Save note
          </Button>
        </form>
      </details>
    </li>
  );
}
