import { useEffect, useState } from "react";
import { Link, Navigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LogOut,
  Moon,
  Sprout,
  Sun,
} from "lucide-react";
import { ClientDashboard } from "@/components/client-dashboard";
import { DietitianDashboard } from "@/components/dietitian-dashboard";
import { SubscriptionPage } from "@/components/subscription-page";
import { Button } from "@/components/ui/button";
import { dateKey } from "@/lib/care-plan";
import { resetDemo, signIn, signOut, useAppDispatch, useAppSelector } from "@/lib/store";

export function TrackerApp({ view = "today" }: { view?: "today" | "subscription" }) {
  const { account, clients } = useAppSelector((state) => state.care);
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const [today, setToday] = useState(() => dateKey(new Date()));
  const client = account?.role === "client" ? clients[account.clientId] : undefined;

  useEffect(() => {
    function updateDate() {
      setToday(dateKey(new Date()));
    }
    const interval = window.setInterval(updateDate, 60_000);
    window.addEventListener("focus", updateDate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", updateDate);
    };
  }, []);

  if (!account) {
    return (
      <main className="grid min-h-screen lg:grid-cols-[0.93fr_1.07fr]">
        <div className="signin-story flex flex-col justify-between gap-10 px-6 py-8 sm:px-12 lg:gap-16 lg:pt-10 lg:pb-14">
          <Brand onStory />
          <div>
            <h1 className="font-display text-[clamp(2.75rem,6vw,3.75rem)] leading-[1.02] tracking-tight">
              Your daily
              <br />
              care plan
            </h1>
            <p className="mt-4 max-w-95 text-[17px] leading-relaxed text-(--story-text)">
              Plan meals and movement, check in each day, and see progress over time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Plan", "Check in", "Review progress"].map((step) => (
              <span
                key={step}
                className="rounded-full border border-white/30 px-3.5 py-1.5 text-[13px]"
              >
                {step}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col px-6 py-8 sm:px-12 lg:pt-10 lg:pb-14">
          <div className="flex justify-end">
            <ThemeToggle {...theme} />
          </div>
          <div className="mx-auto flex w-full max-w-110 flex-1 flex-col justify-center py-6">
            <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
              Demo
            </span>
            <h2 className="mt-3 font-display text-[2.125rem] leading-tight tracking-tight">
              Who’s signing in?
            </h2>
            <p className="mt-1 text-muted-foreground">
              Pick a demo account to explore each side of the plan.
            </p>

            <h3 className="care-label mt-7 mb-2">Dietitian</h3>
            <button
              type="button"
              aria-label="Continue as dietitian"
              className="account-choice rounded-2xl border bg-card"
              onClick={() => dispatch(signIn({ role: "dietitian" }))}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <ClipboardList className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Dietitian</span>
                <span className="block text-sm text-muted-foreground">
                  Build plans and review weekly progress
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>

            <h3 className="care-label mt-6 mb-2">Clients</h3>
            <div className="divide-y rounded-2xl border bg-card">
              {Object.values(clients).map((entry) => (
                <button
                  type="button"
                  key={entry.id}
                  aria-label={`Continue as ${entry.name}`}
                  className="account-choice first:rounded-t-2xl last:rounded-b-2xl"
                  onClick={() => dispatch(signIn({ role: "client", clientId: entry.id }))}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-semibold ${entry.id === "ravi" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
                  >
                    {initials(entry.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{entry.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      Check in on today’s plan
                    </span>
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-muted-foreground">Demo changes last until you refresh.</p>
              <Button
                variant="ghost"
                className="h-11 rounded-xl"
                onClick={() => dispatch(resetDemo(today))}
              >
                Reset demo
              </Button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (account.role === "dietitian" && view === "subscription") return <Navigate to="/" replace />;

  const name = client?.name ?? "Dietitian";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-280 flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-4 md:gap-7">
            <Brand />
            {client && <ClientNavigation />}
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">
              <ThemeToggle {...theme} />
            </div>
            <details
              className="relative"
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !event.currentTarget.open) return;
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }}
            >
              <summary
                aria-label={`${name} account options`}
                className="account-menu flex size-11 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-medium hover:bg-muted sm:w-auto sm:border sm:bg-card sm:py-1.5 sm:pr-3 sm:pl-1.5"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-8.5 shrink-0 place-items-center rounded-full text-xs font-semibold sm:size-7.5 ${client ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"}`}
                >
                  {initials(name)}
                </span>
                <span className="hidden sm:inline">{name}</span>
                <ChevronDown
                  className="hidden size-3.5 text-muted-foreground sm:block"
                  aria-hidden="true"
                />
              </summary>
              <div className="absolute right-0 z-20 mt-2 min-w-40 rounded-xl border bg-popover p-1.5 shadow-md">
                <div className="sm:hidden">
                  <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">{name}</p>
                  <ThemeToggle {...theme} inMenu />
                </div>
                <Button
                  variant="ghost"
                  className="h-11 w-full justify-start"
                  onClick={() => dispatch(signOut())}
                >
                  <LogOut aria-hidden="true" /> Sign out
                </Button>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto w-full max-w-280 flex-1 px-4 sm:px-6 sm:pt-10 sm:pb-14 ${account.role === "dietitian" ? "pt-4" : "pt-6 pb-8"}`}
      >
        {account.role === "dietitian" ? (
          <DietitianDashboard today={today} />
        ) : (
          client &&
          (view === "subscription" ? (
            <SubscriptionPage client={client} today={today} />
          ) : (
            <ClientDashboard client={client} today={today} />
          ))
        )}
      </main>
      {client && <ClientNavigation mobile />}
    </div>
  );
}

function ClientNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav
      aria-label={mobile ? "Client navigation" : "Client pages"}
      className={
        mobile
          ? "client-bottom-nav sticky bottom-0 z-10 grid grid-cols-2 border-t bg-card px-4 pt-1.5 md:hidden"
          : "hidden items-center gap-1 md:flex"
      }
    >
      <Link to="/" activeOptions={{ exact: true }} className="client-nav-link">
        {mobile && <CalendarDays className="size-5" aria-hidden="true" />}
        Today
      </Link>
      <Link to="/subscription" activeOptions={{ exact: true }} className="client-nav-link">
        {mobile && <CreditCard className="size-5" aria-hidden="true" />}
        Subscription
      </Link>
    </nav>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("");
}

function Brand({ onStory = false }: { onStory?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-[10px] sm:size-8.5 ${onStory ? "bg-white text-(--brand-green)" : "bg-primary text-primary-foreground"}`}
      >
        <Sprout className="size-5" aria-hidden="true" />
      </span>
      <span className="font-display text-lg font-medium tracking-tight sm:text-[19px]">
        Nourish &amp; Move
      </span>
    </div>
  );
}

const themeKey = "nourish-move-theme";

function useTheme() {
  const [preference, setPreference] = useState<"dark" | "light" | null>(null);
  const [systemDark, setSystemDark] = useState(false);
  const dark = preference ? preference === "dark" : systemDark;

  useEffect(() => {
    const saved = window.localStorage.getItem(themeKey);
    if (saved === "dark" || saved === "light") setPreference(saved);
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return;
    function update(event: MediaQueryList | MediaQueryListEvent) {
      setSystemDark(event.matches);
    }
    update(media);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function toggle() {
    const next = dark ? "light" : "dark";
    window.localStorage.setItem(themeKey, next);
    setPreference(next);
  }

  return { dark, toggle };
}

function ThemeToggle({
  dark,
  toggle,
  inMenu = false,
}: ReturnType<typeof useTheme> & { inMenu?: boolean }) {
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <Button
      variant="ghost"
      size={inMenu ? "default" : "icon"}
      aria-label={label}
      title={label}
      className={inMenu ? "h-11 w-full justify-start" : "size-11 rounded-xl text-muted-foreground"}
      onClick={toggle}
    >
      {dark ? (
        <Sun className="size-5" aria-hidden="true" />
      ) : (
        <Moon className="size-5" aria-hidden="true" />
      )}
      {inMenu && (dark ? "Light mode" : "Dark mode")}
    </Button>
  );
}
