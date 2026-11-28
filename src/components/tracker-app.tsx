import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, LogOut, Moon, Sprout, Sun } from "lucide-react";
import { Provider } from "react-redux";
import { ClientDashboard } from "@/components/client-dashboard";
import { DietitianDashboard } from "@/components/dietitian-dashboard";
import { Button } from "@/components/ui/button";
import { dateKey } from "@/lib/care-plan";
import {
  createAppStore,
  resetDemo,
  signIn,
  signOut,
  useAppDispatch,
  useAppSelector,
} from "@/lib/store";

export function TrackerApp() {
  const [store] = useState(createAppStore);
  return (
    <Provider store={store}>
      <CareApp />
    </Provider>
  );
}

function CareApp() {
  const { account, clients } = useAppSelector((state) => state.care);
  const dispatch = useAppDispatch();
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-[14px] bg-primary text-primary-foreground">
              <Sprout className="size-5" aria-hidden="true" />
            </div>
            <p className="font-display text-xl tracking-tight">Nourish &amp; Move</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            {account && (
              <Button variant="ghost" size="sm" onClick={() => dispatch(signOut())}>
                <LogOut aria-hidden="true" /> Sign out
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        {account?.role === "dietitian" ? (
          <DietitianDashboard today={today} />
        ) : client ? (
          <ClientDashboard client={client} today={today} />
        ) : (
          <section className="care-panel mx-auto grid max-w-5xl overflow-hidden md:mt-6 md:grid-cols-[1fr_1.05fr]">
            <div className="signin-story flex flex-col justify-between gap-8 p-6 sm:p-9 md:gap-24">
              <div className="grid size-12 place-items-center rounded-2xl border border-current/25">
                <Sprout className="size-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="max-w-sm font-display text-3xl leading-[1.05] tracking-tight sm:text-5xl">
                  Your daily care plan
                </h2>
                <p className="mt-4 max-w-xs text-sm leading-6 opacity-85">
                  Plan meals and movement, check in each day, and see progress over time.
                </p>
              </div>
            </div>
            <div className="p-5 sm:p-9 md:p-10">
              <h1 className="font-display text-4xl tracking-tight">Sign in</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Choose a demo account to get started.
              </p>
              <div className="mt-6 grid gap-2.5">
                <Button
                  className="h-auto min-h-14 justify-start gap-3 rounded-xl px-3 py-2 text-left"
                  onClick={() => dispatch(signIn({ role: "dietitian" }))}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-foreground/15">
                    <ClipboardList aria-hidden="true" />
                  </span>
                  Continue as dietitian
                  <ArrowUpRight className="ml-auto" aria-hidden="true" />
                </Button>
                {Object.values(clients).map((entry) => (
                  <Button
                    key={entry.id}
                    variant="outline"
                    className="h-auto min-h-14 justify-start gap-3 rounded-xl bg-card px-3 py-2 text-left shadow-none"
                    onClick={() => dispatch(signIn({ role: "client", clientId: entry.id }))}
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-xs text-secondary-foreground"
                    >
                      {entry.name
                        .split(" ")
                        .map((name) => name.charAt(0))
                        .join("")}
                    </span>
                    Continue as {entry.name}
                    <ArrowUpRight className="ml-auto text-muted-foreground" aria-hidden="true" />
                  </Button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  Demo changes last until you refresh.
                </p>
                <Button variant="ghost" size="sm" onClick={() => dispatch(resetDemo(today))}>
                  Reset demo
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const themeKey = "nourish-move-theme";

function ThemeToggle() {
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

  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-full bg-card px-3 shadow-none"
      onClick={() => {
        const next = dark ? "light" : "dark";
        window.localStorage.setItem(themeKey, next);
        setPreference(next);
      }}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      {dark ? "Light mode" : "Dark mode"}
    </Button>
  );
}
