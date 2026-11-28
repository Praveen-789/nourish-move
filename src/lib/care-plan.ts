import { addDays, format, parseISO, startOfWeek } from "date-fns";

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type PlanItem = {
  id: string;
  title: string;
  kind: "meal" | "movement";
  time: string;
  instructions: string;
  frequency: "once" | "daily" | "weekdays";
  days: string[];
};

export type Plan = { startsOn: string; items: PlanItem[] };
export type CheckIn = { status?: "done" | "skipped"; note?: string };
export type CheckIns = Record<string, Record<string, CheckIn>>;

export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const dateLabel = (day: string) => format(parseISO(day), "EEE, MMM d");

export function weekOf(day: string) {
  const monday = startOfWeek(parseISO(day), { weekStartsOn: 1 });
  return weekdays.map((_, index) => dateKey(addDays(monday, index)));
}

export function planFor(plans: Plan[], day: string) {
  return [...plans].reverse().find((plan) => plan.startsOn <= day);
}

export function itemsFor(plan: Plan | undefined, day: string) {
  if (!plan || day < plan.startsOn) return [];
  const weekday = format(parseISO(day), "EEE");
  return plan.items
    .filter((item) => {
      if (item.frequency === "once") return day === plan.startsOn;
      if (item.frequency === "weekdays") return item.days.includes(weekday);
      return true;
    })
    .sort((first, second) => (first.time || "99:99").localeCompare(second.time || "99:99"));
}

export function completion(items: PlanItem[], checkIns: CheckIns, day: string) {
  return items.filter((item) => checkIns[day]?.[item.id]?.status === "done").length;
}

export function itemTime(time: string) {
  return time ? format(parseISO(`2000-01-01T${time}`), "h:mm a") : "Anytime";
}
