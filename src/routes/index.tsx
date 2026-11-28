import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Check,
  CircleCheck,
  Clock3,
  Plus,
  RotateCcw,
  Sprout,
  Trash2,
  Utensils,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Role = "dietitian" | "client";
type AssignmentType = "meal" | "movement";

type Assignment = {
  id: string;
  type: AssignmentType;
  title: string;
  time: string;
};

const INITIAL_ASSIGNMENTS: Assignment[] = [
  { id: "meal-breakfast", type: "meal", title: "Overnight oats & berries", time: "8:00 AM" },
  { id: "meal-lunch", type: "meal", title: "Chicken quinoa bowl", time: "12:30 PM" },
  { id: "meal-dinner", type: "meal", title: "Salmon & greens", time: "6:30 PM" },
  { id: "move-strength", type: "movement", title: "Strength & mobility", time: "7:30 AM" },
  { id: "move-walk", type: "movement", title: "Easy neighborhood walk", time: "5:00 PM" },
];

const INITIAL_COMPLETION: Record<string, boolean> = {
  "meal-breakfast": true,
  "meal-lunch": false,
  "meal-dinner": false,
  "move-strength": true,
  "move-walk": false,
};

function progressFor(items: Assignment[], completed: Record<string, boolean>) {
  const done = items.filter((item) => completed[item.id]).length;
  const total = items.length;

  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nourish & Move | Daily care plan" },
      {
        name: "description",
        content: "A shared daily nutrition and movement plan for clients and dietitians.",
      },
      { property: "og:title", content: "Nourish & Move | Daily care plan" },
      {
        property: "og:description",
        content: "Track meals, movement, and daily progress together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackerApp,
});

export function TrackerApp() {
  const [role, setRole] = useState<Role>("dietitian");
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [completed, setCompleted] = useState<Record<string, boolean>>(INITIAL_COMPLETION);
  const [nextId, setNextId] = useState(1);

  const meals = assignments.filter((item) => item.type === "meal");
  const movements = assignments.filter((item) => item.type === "movement");
  const dailyProgress = progressFor(assignments, completed);
  const mealProgress = progressFor(meals, completed);
  const movementProgress = progressFor(movements, completed);

  function toggleCompletion(id: string) {
    setCompleted((current) => ({ ...current, [id]: !current[id] }));
  }

  function updateAssignment(id: string, title: string) {
    setAssignments((current) =>
      current.map((item) => (item.id === id ? { ...item, title } : item)),
    );
  }

  function addAssignment(type: AssignmentType) {
    const newItem: Assignment = {
      id: `${type}-extra-${nextId}`,
      type,
      title: type === "meal" ? "New meal" : "New movement",
      time: "Anytime",
    };

    setNextId((current) => current + 1);
    setAssignments((current) => [...current, newItem]);
    setCompleted((current) => ({ ...current, [newItem.id]: false }));
  }

  function removeAssignment(id: string) {
    setAssignments((current) => current.filter((item) => item.id !== id));
    setCompleted((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function resetDemo() {
    setRole("dietitian");
    setAssignments(INITIAL_ASSIGNMENTS.map((item) => ({ ...item })));
    setCompleted({ ...INITIAL_COMPLETION });
    setNextId(1);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Sprout className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl leading-none">Nourish & Move</p>
              <p className="mt-1 text-xs text-muted-foreground">Daily care plan</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div
              className="flex items-center rounded-lg border border-border bg-muted p-1"
              aria-label="Choose view"
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={role === "dietitian"}
                onClick={() => setRole("dietitian")}
                className={
                  role === "dietitian"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    : "text-muted-foreground"
                }
              >
                Dietitian
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={role === "client"}
                onClick={() => setRole("client")}
                className={
                  role === "client"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    : "text-muted-foreground"
                }
              >
                Client
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetDemo}
              className="text-muted-foreground"
            >
              <RotateCcw aria-hidden="true" />
              Reset demo
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        <section className="flex flex-col gap-5 border-b border-border py-8 sm:flex-row sm:items-end sm:justify-between sm:py-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              Today · Sample account
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              {role === "dietitian" ? "Maya’s care plan" : "Your plan today"}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              {role === "dietitian"
                ? "A clear view of Maya’s meals, movement, and daily check-in."
                : "Small, steady steps. Your meals and movement are ready when you are."}
            </p>
          </div>
          {role === "dietitian" && (
            <div className="flex items-center gap-3 self-start rounded-xl bg-secondary/70 px-4 py-3 sm:self-auto">
              <div className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <span className="font-display text-lg">MC</span>
              </div>
              <div>
                <p className="font-semibold">Maya Chen</p>
                <p className="text-sm text-muted-foreground">Client · steady energy & mobility</p>
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-6 border-b border-border py-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8 sm:py-8">
          <div className="flex items-center gap-4">
            <ProgressRing percent={dailyProgress.percent} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Daily completion
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {dailyProgress.done} of {dailyProgress.total} tasks
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {role === "dietitian" ? "Maya’s progress so far" : "You’re building a good rhythm"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:ml-auto sm:w-full sm:max-w-md">
            <ProgressStat
              icon={<Utensils aria-hidden="true" />}
              label="Meals"
              value={`${mealProgress.done} / ${mealProgress.total}`}
              tone="meal"
            />
            <ProgressStat
              icon={<Activity aria-hidden="true" />}
              label="Movement"
              value={`${movementProgress.done} / ${movementProgress.total}`}
              tone="movement"
            />
          </div>
        </section>

        {role === "dietitian" ? (
          <div className="grid gap-10 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <section aria-labelledby="overview-heading">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Client overview
                  </p>
                  <h2 id="overview-heading" className="mt-1 font-display text-2xl">
                    Today’s check-in
                  </h2>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                  {dailyProgress.percent}% complete
                </span>
              </div>
              <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
                <CircleCheck className="size-4 text-primary" aria-hidden="true" />
                {dailyProgress.done} of {dailyProgress.total} items checked off today
              </div>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <ReadOnlyGroup title="Meals" type="meal" items={meals} completed={completed} />
                <ReadOnlyGroup
                  title="Movement"
                  type="movement"
                  items={movements}
                  completed={completed}
                />
              </div>
            </section>

            <section aria-labelledby="editor-heading">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Plan builder
                  </p>
                  <h2 id="editor-heading" className="mt-1 font-display text-2xl">
                    Assignments
                  </h2>
                </div>
                <span className="text-sm text-muted-foreground">Dietitian edit mode</span>
              </div>
              <div className="space-y-8">
                <AssignmentEditor
                  title="Meals"
                  type="meal"
                  items={meals}
                  onAdd={addAssignment}
                  onUpdate={updateAssignment}
                  onRemove={removeAssignment}
                />
                <AssignmentEditor
                  title="Movement"
                  type="movement"
                  items={movements}
                  onAdd={addAssignment}
                  onUpdate={updateAssignment}
                  onRemove={removeAssignment}
                />
              </div>
            </section>
          </div>
        ) : (
          <div className="grid gap-10 py-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
            <section aria-labelledby="checklist-heading">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Your checklist
                  </p>
                  <h2 id="checklist-heading" className="mt-1 font-display text-2xl">
                    Meals & movement
                  </h2>
                </div>
                <span className="text-sm text-muted-foreground">Tap to update</span>
              </div>
              <div className="space-y-8">
                <ClientChecklist
                  title="Meals"
                  type="meal"
                  items={meals}
                  completed={completed}
                  onToggle={toggleCompletion}
                />
                <ClientChecklist
                  title="Movement"
                  type="movement"
                  items={movements}
                  completed={completed}
                  onToggle={toggleCompletion}
                />
              </div>
            </section>

            <aside className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Today at a glance
              </p>
              <h2 className="mt-1 font-display text-2xl">Keep your own pace</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Your dietitian’s assignments stay the same here. Mark each item as you go, and your
                daily summary will update right away.
              </p>
              <div className="mt-7 space-y-4">
                <SummaryLine
                  label="Meals checked"
                  value={`${mealProgress.done} of ${mealProgress.total}`}
                  icon={<Utensils aria-hidden="true" />}
                />
                <SummaryLine
                  label="Movement checked"
                  value={`${movementProgress.done} of ${movementProgress.total}`}
                  icon={<Activity aria-hidden="true" />}
                />
                <SummaryLine
                  label="Daily total"
                  value={`${dailyProgress.done} of ${dailyProgress.total}`}
                  icon={<Sprout aria-hidden="true" />}
                />
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const dashLength = (percent / 100) * 226.2;

  return (
    <div
      role="img"
      aria-label={`Daily completion ${percent}%`}
      className="relative flex size-[5.5rem] shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 80 80" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="none" className="stroke-secondary" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          className="stroke-primary transition-all duration-500"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dashLength} 226.2`}
        />
      </svg>
      <span className="text-lg font-semibold tabular-nums">{percent}%</span>
    </div>
  );
}

function ProgressStat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "meal" | "movement";
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3">
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
          tone === "meal" ? "bg-chart-1/10 text-chart-1" : "bg-chart-2/15 text-chart-2"
        }`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function ReadOnlyGroup({
  title,
  type,
  items,
  completed,
}: {
  title: string;
  type: AssignmentType;
  items: Assignment[];
  completed: Record<string, boolean>;
}) {
  const Icon = type === "meal" ? Utensils : Activity;

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        {title}
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium leading-5">{item.title}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Clock3 className="size-3" aria-hidden="true" /> {item.time}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                completed[item.id] ? "bg-secondary text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              {completed[item.id] ? "Done" : "Upcoming"}
            </span>
          </li>
        ))}
        {items.length === 0 && (
          <li className="py-3 text-sm text-muted-foreground">No {title.toLowerCase()} assigned.</li>
        )}
      </ul>
    </div>
  );
}

function AssignmentEditor({
  title,
  type,
  items,
  onAdd,
  onUpdate,
  onRemove,
}: {
  title: string;
  type: AssignmentType;
  items: Assignment[];
  onAdd: (type: AssignmentType) => void;
  onUpdate: (id: string, title: string) => void;
  onRemove: (id: string) => void;
}) {
  const Icon = type === "meal" ? Utensils : Activity;
  const label = type === "meal" ? "meal" : "movement";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {title}
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => onAdd(type)}>
          <Plus aria-hidden="true" />
          Add {label}
        </Button>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-2">
            <Input
              aria-label={`${type === "meal" ? "Meal" : "Movement"} assignment: ${item.title}`}
              value={item.title}
              onChange={(event) => onUpdate(item.id, event.target.value)}
              className="min-w-0 border-transparent bg-transparent px-2 font-medium shadow-none hover:border-input focus-visible:bg-background"
            />
            <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground sm:block">
              {item.time}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${item.title}`}
              onClick={() => onRemove(item.id)}
              className="shrink-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="py-4 text-sm text-muted-foreground">No {title.toLowerCase()} assigned.</li>
        )}
      </ul>
    </div>
  );
}

function ClientChecklist({
  title,
  type,
  items,
  completed,
  onToggle,
}: {
  title: string;
  type: AssignmentType;
  items: Assignment[];
  completed: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  const Icon = type === "meal" ? Utensils : Activity;

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        {title}
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((item) => {
          const isComplete = Boolean(completed[item.id]);

          return (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                  type === "meal" ? "bg-chart-1/10 text-chart-1" : "bg-chart-2/15 text-chart-2"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-medium ${isComplete ? "text-muted-foreground" : ""}`}
                >
                  {item.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock3 className="size-3" aria-hidden="true" /> {item.time}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${isComplete ? "Mark incomplete" : "Mark complete"} ${item.title}`}
                aria-pressed={isComplete}
                onClick={() => onToggle(item.id)}
                className={`size-9 shrink-0 rounded-full border ${
                  isComplete
                    ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
                }`}
              >
                {isComplete ? (
                  <Check aria-hidden="true" />
                ) : (
                  <span className="sr-only">Complete</span>
                )}
              </Button>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="py-4 text-sm text-muted-foreground">Nothing assigned yet.</li>
        )}
      </ul>
    </div>
  );
}

function SummaryLine({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}
