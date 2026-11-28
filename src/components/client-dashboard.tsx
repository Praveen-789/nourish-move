import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import {
  Activity,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  MessageSquare,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  completion,
  dateLabel,
  itemsFor,
  itemTime,
  planFor,
  weekOf,
  type CheckIn,
  type PlanItem,
} from "@/lib/care-plan";
import {
  activeSubscription,
  clearStatus,
  saveCheckIn,
  setDailyReminder,
  useAppDispatch,
  type Client,
} from "@/lib/store";

export function ClientDashboard({ client, today }: { client: Client; today: string }) {
  const dispatch = useAppDispatch();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const week = weekOf(today);
  const day = selectedDay && week.includes(selectedDay) ? selectedDay : today;
  const isToday = day === today;
  const plan = planFor(client.plans, day);
  const latest = client.plans.at(-1);
  const active = Boolean(activeSubscription(client));
  const items = active ? itemsFor(plan, day) : [];
  const done = completion(items, client.checkIns, day);
  const next = isToday ? items.find((item) => !client.checkIns[day]?.[item.id]?.status) : undefined;
  const upcomingPlan = latest && latest.startsOn > today;

  return (
    <>
      <div className="mb-4 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-6">
        <div>
          <p className="care-label">{format(parseISO(day), "EEEE, MMMM d")}</p>
          <h1 className="mt-1.5 font-display text-[34px] sm:text-[clamp(2.25rem,5vw,2.75rem)] leading-tight tracking-tight">
            {isToday ? "Your plan today" : `Your plan for ${format(parseISO(day), "EEEE")}`}
          </h1>
          {items.length > 0 && (
            <p className="mt-1 hidden text-muted-foreground sm:block">
              {done} of {items.length} done
              {next && (
                <>
                  {" "}
                  · next up <strong className="font-semibold text-foreground">{next.title}</strong>
                  {next.time && ` at ${itemTime(next.time)}`}
                </>
              )}
            </p>
          )}
        </div>
        {active && (
          <div
            className="grid w-full grid-cols-7 gap-1 sm:w-auto sm:gap-1.5"
            role="group"
            aria-label="Week"
          >
            {week.map((entry) => (
              <button
                type="button"
                key={entry}
                aria-label={format(parseISO(entry), "EEEE, MMMM d")}
                aria-pressed={entry === day}
                aria-current={entry === today ? "date" : undefined}
                className={`grid min-h-15 content-center justify-items-center gap-0.5 rounded-[14px] px-0.5 text-xs sm:h-15.5 sm:w-11.5 sm:px-2 ${entry === day ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
                onClick={() => setSelectedDay(entry === today ? null : entry)}
              >
                {format(parseISO(entry), "EEE")}
                <span
                  className={`text-base font-semibold ${entry === day ? "" : "text-foreground"}`}
                >
                  {format(parseISO(entry), "d")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!latest || !active ? (
        <section className="care-panel max-w-xl p-6">
          <ClipboardList className="mb-4 size-6 text-primary" aria-hidden="true" />
          <h2 className="font-display text-2xl">
            {latest ? "Activate your plan" : "Waiting for your plan"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {latest
              ? "Start a demo subscription to open your plan. No payment is collected."
              : "Your plan will appear here once your dietitian publishes it."}
          </p>
          {latest && (
            <Button className="mt-5 h-11 rounded-xl" asChild>
              <Link to="/subscription">View subscription</Link>
            </Button>
          )}
        </section>
      ) : (
        <div className="dashboard-columns">
          {items.length > 0 && (
            <section
              className="care-panel dashboard-progress p-4 sm:p-6"
              aria-label="Daily progress"
            >
              <h2 className="care-label sr-only sm:not-sr-only">
                {isToday ? "Today’s progress" : "Daily progress"}
              </h2>
              <div className="flex items-center gap-3.5 sm:mt-4 sm:gap-4">
                <div
                  aria-hidden="true"
                  className="completion-ring"
                  style={{
                    background: `conic-gradient(var(--primary) ${(done / items.length) * 100}%, var(--muted) 0)`,
                  }}
                >
                  <span>{Math.round((done / items.length) * 100)}%</span>
                </div>
                <div>
                  <p className="font-display text-[21px] leading-tight sm:text-2xl">
                    {done} of {items.length} complete
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {done === items.length
                      ? "All items complete"
                      : `${items.length - done} still to go${isToday ? " today" : ""}`}
                  </p>
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-4 sm:mt-5 sm:grid-cols-1 sm:gap-3">
                {(["meal", "movement"] as const).map((kind) => {
                  const group = items.filter((item) => item.kind === kind);
                  const completed = completion(group, client.checkIns, day);
                  const label = kind === "meal" ? "Meals" : "Movement";
                  return (
                    <div key={kind}>
                      <div className="mb-1.5 flex flex-wrap justify-between gap-x-1 text-[13px] sm:text-sm">
                        <span>{label}</span>
                        <span className="text-muted-foreground">
                          {completed} of {group.length}
                        </span>
                      </div>
                      <progress
                        className={`completion-meter ${kind === "meal" ? "completion-meter-meal" : ""}`}
                        aria-label={`${label} completed`}
                        value={completed}
                        max={group.length || 1}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section
            className="care-panel dashboard-primary overflow-hidden"
            aria-label="Meals and movement"
          >
            {items.length ? (
              <ul className="divide-y">
                {items.map((item) => (
                  <ChecklistItem
                    key={`${day}-${item.id}`}
                    item={item}
                    day={day}
                    checkIn={client.checkIns[day]?.[item.id]}
                    isNext={next?.id === item.id}
                    canEdit={isToday}
                  />
                ))}
              </ul>
            ) : (
              <p className="p-6 text-sm text-muted-foreground">
                {plan
                  ? isToday
                    ? "There’s nothing scheduled today."
                    : "There’s nothing scheduled for this date."
                  : "Your checklist will open on your start date."}
              </p>
            )}
          </section>

          <section
            className="dashboard-secondary relative sm:rounded-[20px] sm:border sm:bg-card sm:px-6 sm:py-1"
            aria-label="Reminders and plan details"
          >
            <div className="care-panel flex items-center justify-between gap-4 px-4 py-3.5 sm:rounded-none sm:border-0 sm:px-0">
              <label htmlFor="daily-reminder">
                <span className="block font-semibold">Daily reminder</span>
                <span className="block text-[13px] text-muted-foreground sm:text-sm">
                  A nudge for anything still open
                </span>
              </label>
              <input
                id="daily-reminder"
                type="checkbox"
                role="switch"
                aria-label="Show daily reminder"
                className="care-switch"
                checked={client.dailyReminder}
                onChange={(event) => dispatch(setDailyReminder(event.target.checked))}
              />
            </div>
            {client.dailyReminder && isToday && (
              <p className="sr-only sm:not-sr-only sm:border-t sm:py-3 sm:text-sm sm:text-muted-foreground">
                {items.length
                  ? `Today you have ${items.length} scheduled items. ${done} completed so far.`
                  : "There are no scheduled items today."}
              </p>
            )}
            <p
              role="status"
              className="mt-4 flex items-center justify-center gap-2 text-center text-[13px] text-muted-foreground sm:mt-0 sm:justify-start sm:gap-3 sm:border-t sm:py-3.5 sm:text-left sm:text-sm sm:text-foreground"
            >
              <CalendarDays
                className="hidden size-4 shrink-0 text-muted-foreground sm:block"
                aria-hidden="true"
              />
              {upcomingPlan ? (
                `${planFor(client.plans, today) ? "Your updated plan starts" : "Your first plan starts"} ${dateLabel(latest.startsOn)}.`
              ) : (
                <span>
                  <span className="text-muted-foreground">Plan from your dietitian · updated</span>{" "}
                  {dateLabel(latest.startsOn)}
                </span>
              )}
            </p>
            <p className="sr-only sm:not-sr-only sm:flex sm:items-center sm:gap-2.5 sm:border-t sm:py-3.5 sm:text-sm">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" /> Demo
              subscription active
            </p>
          </section>
        </div>
      )}
    </>
  );
}

function ChecklistItem({
  item,
  day,
  checkIn,
  isNext,
  canEdit,
}: {
  item: PlanItem;
  day: string;
  checkIn: CheckIn | undefined;
  isNext: boolean;
  canEdit: boolean;
}) {
  const dispatch = useAppDispatch();
  const [note, setNote] = useState(checkIn?.note ?? "");
  const [noteOpen, setNoteOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const Icon = item.kind === "meal" ? Utensils : Activity;
  const done = checkIn?.status === "done";
  const skipped = checkIn?.status === "skipped";
  const fullActions = canEdit && (isNext || actionsOpen);

  function toggleStatus(status: "done" | "skipped") {
    const entry = { day, itemId: item.id };
    if (checkIn?.status === status) dispatch(clearStatus(entry));
    else dispatch(saveCheckIn({ ...entry, change: { status } }));
  }

  return (
    <li className={`px-4 py-3 sm:px-5 sm:py-4 ${isNext ? "care-highlight" : ""}`}>
      <div className="client-item" data-expanded={fullActions}>
        <div className="client-item-time text-xs font-medium tabular-nums sm:text-[13px]">
          <span className={isNext ? "font-semibold" : "text-muted-foreground"}>
            {itemTime(item.time)}
          </span>
          {isNext && (
            <span className="ml-1 font-semibold tracking-wide text-primary uppercase sm:mt-0.5 sm:ml-0 sm:block sm:text-[10px]">
              <span className="sm:hidden">· </span>Next up
            </span>
          )}
          {skipped && <span className="ml-1 text-muted-foreground sm:hidden">· Skipped</span>}
        </div>
        <span
          className={`client-item-icon grid size-10 place-items-center rounded-xl ${done ? "bg-muted text-muted-foreground" : item.kind === "meal" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="client-item-title flex min-w-0 items-center gap-1">
          <h3
            className={`font-semibold wrap-break-word ${done ? "text-muted-foreground line-through" : ""}`}
          >
            {item.title}
          </h3>
          {canEdit && !isNext && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="-my-3 size-11 shrink-0 text-muted-foreground sm:hidden"
              aria-label={`${actionsOpen ? "Hide" : "Show"} actions for ${item.title}`}
              aria-expanded={actionsOpen}
              onClick={() => {
                setActionsOpen((open) => !open);
                if (actionsOpen) setNoteOpen(false);
              }}
            >
              <ChevronDown className={actionsOpen ? "rotate-180" : ""} aria-hidden="true" />
            </Button>
          )}
        </div>
        <p
          className={`client-item-instructions wrap-break-word text-muted-foreground sm:text-sm ${done || !item.instructions ? "hidden sm:block" : "text-[13px]"}`}
        >
          {item.instructions || (item.kind === "meal" ? "Meal" : "Movement")}
        </p>
        {canEdit ? (
          <div className="client-item-actions flex items-center gap-2 sm:flex-wrap sm:gap-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="client-extra-action size-11 rounded-full text-muted-foreground sm:rounded-xl"
              aria-label={checkIn?.note ? "Edit note" : "Add a note"}
              aria-expanded={noteOpen}
              onClick={() => setNoteOpen((open) => !open)}
            >
              <MessageSquare className="size-4" aria-hidden="true" />
            </Button>
            {!done && (
              <Button
                type="button"
                variant={skipped ? "secondary" : "ghost"}
                aria-label={`Skipped: ${item.title}`}
                aria-pressed={skipped}
                className="client-extra-action h-11 rounded-full px-3"
                onClick={() => toggleStatus("skipped")}
              >
                {skipped ? "Skipped" : "Skip"}
              </Button>
            )}
            <Button
              type="button"
              variant={done ? "secondary" : isNext ? "default" : "outline"}
              className="client-done-action h-11 rounded-full px-3 shadow-none sm:px-4"
              aria-label={`Done: ${item.title}`}
              aria-pressed={done}
              onClick={() => toggleStatus("done")}
            >
              <Check aria-hidden="true" /> <span>{done ? "Done" : "Mark done"}</span>
            </Button>
          </div>
        ) : (
          <p className="client-item-actions text-xs text-muted-foreground sm:text-sm">
            {done ? "Done" : skipped ? "Skipped" : "Scheduled"}
          </p>
        )}
      </div>
      {canEdit && noteOpen && (
        <form
          className="mt-3 space-y-2 sm:ml-30"
          onSubmit={(event) => {
            event.preventDefault();
            dispatch(saveCheckIn({ day, itemId: item.id, change: { note: note.trim() } }));
            setNoteOpen(false);
          }}
        >
          <textarea
            aria-label={`Note for ${item.title}`}
            className="care-field w-full text-base sm:text-sm"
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
      )}
      {!canEdit && checkIn?.note && (
        <p className="mt-2 text-sm text-muted-foreground sm:ml-30">{checkIn.note}</p>
      )}
    </li>
  );
}
