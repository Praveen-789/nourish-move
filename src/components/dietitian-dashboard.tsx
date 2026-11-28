import { useState } from "react";
import { addDays, parseISO } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ClipboardList,
  Plus,
  Trash2,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { publishPlan, useAppDispatch, useAppSelector, type Client } from "@/lib/store";

const fieldClass = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

export function DietitianDashboard({ today }: { today: string }) {
  const clients = useAppSelector((state) => state.care.clients);
  const [clientId, setClientId] = useState("maya");
  const client = clients[clientId]!;

  return (
    <>
      <div className="care-banner mb-6 flex flex-wrap items-end justify-between gap-5 p-5 sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <UsersRound className="size-4" aria-hidden="true" /> Dietitian dashboard
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
            {client.name}’s care plan
          </h1>
        </div>
        <label className="grid w-full gap-1.5 text-sm font-medium sm:w-52">
          Client
          <select
            className={fieldClass}
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
          >
            {Object.values(clients).map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        key={client.id}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <PlanEditor client={client} today={today} />
        <WeeklyProgress client={client} today={today} />
      </div>
    </>
  );
}

function PlanEditor({ client, today }: { client: Client; today: string }) {
  const dispatch = useAppDispatch();
  const latest = client.plans.at(-1);
  const queued = latest && latest.startsOn > today ? latest : undefined;
  const earliest = client.plans.some((plan) => plan.startsOn <= today)
    ? dateKey(addDays(parseISO(today), 1))
    : today;
  const [items, setItems] = useState(
    latest?.items.filter((item) => item.frequency !== "once" || latest.startsOn >= earliest) ?? [],
  );
  const [startDate, setStartDate] = useState(queued?.startsOn ?? earliest);
  const [success, setSuccess] = useState("");
  const startsOn = startDate && startDate >= earliest ? startDate : earliest;
  const draft = { startsOn, items };
  const preview = Array.from({ length: 7 }, (_, index) =>
    dateKey(addDays(parseISO(startsOn), index)),
  );

  function updateItem(id: string, change: Partial<PlanItem>) {
    setSuccess("");
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  return (
    <section className="care-panel p-4 sm:p-6" aria-labelledby="editor-heading">
      <h2 id="editor-heading" className="flex items-center gap-2 font-display text-2xl">
        <ClipboardList className="size-5 text-primary" aria-hidden="true" />
        Plan editor
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {queued
          ? `A plan is queued for ${dateLabel(queued.startsOn)}. Publishing replaces that queued version.`
          : latest
            ? "Publish changes from a future date to keep prior check-ins intact."
            : "Create and publish this client’s first plan."}
      </p>
      <form
        className="mt-5 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (
            !items.length ||
            items.some(
              (item) => !item.title.trim() || (item.frequency === "weekdays" && !item.days.length),
            )
          )
            return;
          dispatch(
            publishPlan({
              clientId: client.id,
              plan: {
                startsOn,
                items: items.map((item) => ({ ...item, title: item.title.trim() })),
              },
              today,
            }),
          );
          setSuccess(`Plan published for ${dateLabel(startsOn)}.`);
        }}
      >
        <label className="grid w-fit gap-1 text-sm font-medium">
          Effective date
          <Input
            type="date"
            required
            min={earliest}
            value={startDate}
            onChange={(event) => {
              setSuccess("");
              setStartDate(event.target.value);
            }}
          />
        </label>
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.id}>
              <fieldset className="min-w-0 grid gap-3 rounded-2xl border bg-muted/40 p-3 sm:grid-cols-2 sm:p-4">
                <legend className="max-w-full rounded-lg border bg-card px-2.5 py-1 text-sm font-semibold break-words">
                  {item.title || `Item ${index + 1}`}
                </legend>
                <label className="grid gap-1 text-sm sm:col-span-2">
                  Name
                  <Input
                    required
                    value={item.title}
                    onChange={(event) => updateItem(item.id, { title: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  Type
                  <select
                    className={fieldClass}
                    value={item.kind}
                    onChange={(event) =>
                      updateItem(item.id, { kind: event.target.value as PlanItem["kind"] })
                    }
                  >
                    <option value="meal">Meal</option>
                    <option value="movement">Movement</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm">
                  Time
                  <Input
                    type="time"
                    value={item.time}
                    onChange={(event) => updateItem(item.id, { time: event.target.value })}
                  />
                </label>
                <label className="grid gap-1 text-sm sm:col-span-2">
                  Frequency
                  <select
                    className={fieldClass}
                    value={item.frequency}
                    onChange={(event) =>
                      updateItem(item.id, {
                        frequency: event.target.value as PlanItem["frequency"],
                      })
                    }
                  >
                    <option value="once">Once on the effective date</option>
                    <option value="daily">Every day</option>
                    <option value="weekdays">Selected weekdays</option>
                  </select>
                </label>
                {item.frequency === "weekdays" && (
                  <div
                    className="flex flex-wrap gap-2 sm:col-span-2"
                    role="group"
                    aria-label="Repeat on"
                  >
                    {weekdays.map((day) => (
                      <label
                        key={day}
                        className="flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs"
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
                  </div>
                )}
                <label className="grid gap-1 text-sm sm:col-span-2">
                  Instructions
                  <textarea
                    className={fieldClass}
                    rows={2}
                    value={item.instructions}
                    onChange={(event) => updateItem(item.id, { instructions: event.target.value })}
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-fit text-destructive"
                  onClick={() => {
                    setSuccess("");
                    setItems((current) => current.filter((entry) => entry.id !== item.id));
                  }}
                >
                  <Trash2 aria-hidden="true" /> Remove item
                </Button>
              </fieldset>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl shadow-none"
          onClick={() => {
            setSuccess("");
            setItems((current) => [
              ...current,
              {
                id: crypto.randomUUID(),
                kind: "meal",
                title: "",
                time: "",
                instructions: "",
                frequency: "daily",
                days: [],
              },
            ]);
          }}
        >
          <Plus aria-hidden="true" /> Add item
        </Button>

        <details className="rounded-xl border bg-background p-3 text-sm">
          <summary className="cursor-pointer font-medium">Preview first 7 days</summary>
          <ul className="mt-2 divide-y">
            {preview.map((day) => (
              <li key={day} className="flex flex-col gap-1 py-2 sm:flex-row sm:gap-4">
                <span className="shrink-0 font-medium sm:w-25">{dateLabel(day)}</span>
                <span className="text-muted-foreground">
                  {itemsFor(draft, day)
                    .map((item) => item.title || "Untitled item")
                    .join(", ") || "Nothing scheduled"}
                </span>
              </li>
            ))}
          </ul>
        </details>
        {items.some((item) => item.frequency === "weekdays" && !item.days.length) && (
          <p className="text-sm text-destructive">
            Choose at least one weekday for each item that repeats on selected days.
          </p>
        )}
        <Button
          type="submit"
          className="rounded-xl"
          disabled={
            !items.length ||
            items.some((item) => item.frequency === "weekdays" && !item.days.length)
          }
        >
          Publish plan
        </Button>
        {success && (
          <p role="status" className="text-sm text-primary">
            {success}
          </p>
        )}
      </form>
    </section>
  );
}

function WeeklyProgress({ client, today }: { client: Client; today: string }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const days = weekOf(dateKey(addDays(parseISO(today), weekOffset * 7)));
  const rows = days.map((day) => {
    const items = itemsFor(planFor(client.plans, day), day);
    const tracked = client.subscribedOn && day >= client.subscribedOn && day <= today;
    const meals = items.filter((item) => item.kind === "meal");
    const movement = items.filter((item) => item.kind === "movement");
    return { day, items, tracked, meals, movement };
  });
  const notes = rows.flatMap(({ day, items }) =>
    items.flatMap((item) => {
      const note = client.checkIns[day]?.[item.id]?.note;
      return note ? [{ day, item, note }] : [];
    }),
  );

  return (
    <section className="care-panel p-4 sm:p-6" aria-labelledby="progress-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="progress-heading" className="flex items-center gap-2 font-display text-2xl">
          <BarChart3 className="size-5 text-primary" aria-hidden="true" /> Weekly progress
        </h2>
        <p className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
          {client.subscribedOn ? "Demo subscription active" : "Subscription pending"}
        </p>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {dateLabel(days[0]!)} – {dateLabel(days[6]!)}
        </p>
        <div className="flex gap-2">
          <Button
            size="icon"
            variant="outline"
            className="size-8 rounded-lg shadow-none"
            aria-label="Previous week"
            onClick={() => setWeekOffset((week) => week - 1)}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="size-8 rounded-lg shadow-none"
            aria-label="Next week"
            disabled={weekOffset === 0}
            onClick={() => setWeekOffset((week) => week + 1)}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">
          Daily completion for the week of {dateLabel(days[0]!)}
        </caption>
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th scope="col" className="py-2 pr-2">
              Day
            </th>
            <th scope="col" className="pr-2">
              Meals
            </th>
            <th scope="col" className="pr-2">
              Movement
            </th>
            <th scope="col">Skipped</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(({ day, items, tracked, meals, movement }) => {
            const skipped = items.filter(
              (item) => client.checkIns[day]?.[item.id]?.status === "skipped",
            ).length;
            const status =
              day > today
                ? "Upcoming"
                : !planFor(client.plans, day)
                  ? "No plan"
                  : !items.length
                    ? "Nothing scheduled"
                    : "Subscription inactive";
            return (
              <tr
                key={day}
                className={day === today ? "bg-secondary/60 font-medium text-primary" : undefined}
              >
                <th scope="row" className="py-2 pr-2 font-medium">
                  {dateLabel(day)}
                </th>
                {tracked && items.length ? (
                  <>
                    <td className="tabular-nums">
                      {meals.length
                        ? `${completion(meals, client.checkIns, day)}/${meals.length}`
                        : "—"}
                    </td>
                    <td className="tabular-nums">
                      {movement.length
                        ? `${completion(movement, client.checkIns, day)}/${movement.length}`
                        : "—"}
                    </td>
                    <td>{skipped}</td>
                  </>
                ) : (
                  <td colSpan={3} className="text-muted-foreground">
                    {status}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3 className="mt-5 border-t pt-4 font-medium">Client notes</h3>
      {notes.length ? (
        <ul className="mt-2 divide-y text-sm">
          {notes.map(({ day, item, note }) => (
            <li key={`${day}-${item.id}`} className="py-3">
              <p className="font-medium">
                {item.title} · {dateLabel(day)}
              </p>
              <p className="mt-1 break-words text-muted-foreground">{note}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No notes this week.</p>
      )}
    </section>
  );
}
