import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ChevronRight, CreditCard, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dateLabel, planFor } from "@/lib/care-plan";
import {
  activateSubscription,
  activeSubscription,
  cancelSubscription,
  useAppDispatch,
  type Client,
} from "@/lib/store";

const features = [
  ["Daily plan from your dietitian", "Meals and movement, timed for your day"],
  ["Check-ins and notes", "Mark items done or skipped, add a note"],
  ["Daily reminders", "A nudge for anything still open"],
  ["Weekly progress", "Shared with your dietitian each week"],
];

export function SubscriptionPage({ client, today }: { client: Client; today: string }) {
  const dispatch = useAppDispatch();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [showPaymentInfo, setShowPaymentInfo] = useState(false);
  const current = activeSubscription(client);
  const hasCanceled = !current && client.subscriptions.length > 0;
  const latestPlan = client.plans.at(-1);
  const plan = planFor(client.plans, today);
  const firstPlanDate = plan?.startsOn ?? latestPlan?.startsOn;
  const planMessage = firstPlanDate
    ? `Your dietitian’s plan ${plan ? "has been available since" : "starts"} ${dateLabel(firstPlanDate)}.`
    : "You can activate a subscription once your dietitian publishes a plan.";

  return (
    <>
      <header className="mb-4 sm:mb-8">
        <p className="care-label">Account</p>
        <h1 className="mt-1 font-display text-[34px] leading-tight tracking-tight sm:text-[44px]">
          Subscription
        </h1>
        <p className="mt-1 hidden text-muted-foreground sm:block">
          Your subscription keeps your dietitian’s plan open for daily check-ins.
        </p>
      </header>

      <div className="subscription-layout">
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {current ? (
            <section
              className="subscription-status signin-story rounded-[20px] p-5 sm:p-7"
              aria-label="Current subscription"
            >
              <div className="grid gap-x-3 sm:grid-cols-[1fr_auto] sm:items-start">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-(--brand-green)">
                    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                    Active
                  </span>
                  <h2 className="mt-3 font-display text-[27px] leading-tight tracking-tight sm:text-[32px]">
                    Demo subscription
                  </h2>
                  <p className="mt-1 text-(--story-text)">
                    Your plan is open. No payment is collected in this demo.
                  </p>
                </div>
                <dl className="mt-4 divide-y divide-white/15 border-t border-white/25 text-sm sm:col-span-2 sm:row-start-2 sm:mt-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:divide-y-0 sm:pt-4">
                  {[
                    ["Started", dateLabel(current.startsOn)],
                    ["Billing", "No payment collected"],
                    ["Ends", "When the demo resets"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5 sm:block sm:py-0"
                    >
                      <dt className="text-(--story-text) sm:text-xs">{label}</dt>
                      <dd className="font-semibold sm:mt-1">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  to="/"
                  className="mt-2 inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-(--brand-green) hover:bg-white/90 sm:col-start-2 sm:row-start-1 sm:mt-0 sm:h-11"
                >
                  Open today’s plan <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : (
            <section
              className="subscription-status care-panel p-5 sm:p-7"
              aria-label="Current subscription"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                {hasCanceled ? "Canceled" : "Pending"}
              </span>
              <h2 className="mt-3 font-display text-[27px] leading-tight tracking-tight sm:text-[32px]">
                {hasCanceled ? "Reactivate your plan" : "Activate your plan"}
              </h2>
              <p className="mt-1 max-w-112 text-muted-foreground">
                Start a demo subscription to open your plan. No payment is collected.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  className="h-12 rounded-full px-5 sm:h-11"
                  disabled={!latestPlan}
                  onClick={() => dispatch(activateSubscription(today))}
                >
                  {hasCanceled ? "Reactivate demo subscription" : "Activate demo subscription"}
                </Button>
                <p className="text-[13px] text-muted-foreground">{planMessage}</p>
              </div>
            </section>
          )}

          <section className="subscription-benefits care-panel p-4 sm:p-6">
            <h2 className="care-label">What’s included</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
              {features.map(([title, description]) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold sm:text-[15px]">{title}</p>
                    <p className="text-[13px] text-muted-foreground sm:text-sm">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="subscription-history care-panel flex items-center gap-3 p-4 lg:block lg:p-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground lg:hidden">
              <ReceiptText className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold lg:text-[13px] lg:tracking-[0.06em] lg:text-muted-foreground lg:uppercase">
                Billing history
              </h2>
              <div className="lg:mt-4 lg:flex lg:items-center lg:gap-3">
                <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground lg:grid">
                  <ReceiptText className="size-4" aria-hidden="true" />
                </span>
                <p className="text-sm text-muted-foreground">
                  No invoices yet
                  <span className="hidden lg:inline">
                    . Receipts appear here after each payment.
                  </span>
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-4">
          <section
            className="subscription-cycle care-panel p-4 sm:p-5"
            aria-labelledby="billing-cycle-title"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="billing-cycle-title" className="care-label">
                Billing cycle
              </h2>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                Not in demo
              </span>
            </div>
            <div className="grid gap-2" role="radiogroup" aria-labelledby="billing-cycle-title">
              {[
                ["Monthly", "mo"],
                ["Yearly", "yr"],
              ].map(([label, interval], index) => (
                <label
                  key={label}
                  className="flex min-h-12 cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-input px-3 py-2 text-sm has-checked:border-primary has-checked:bg-secondary/50 has-checked:ring-1 has-checked:ring-primary has-checked:ring-inset"
                >
                  <input
                    type="radio"
                    name="billing-cycle"
                    className="size-4 shrink-0 accent-primary"
                    defaultChecked={index === 0}
                  />
                  <span className="flex-1 font-semibold">{label}</span>
                  <span className="whitespace-nowrap">
                    <span className="font-semibold">Price TBD</span>{" "}
                    <span className="text-muted-foreground">/ {interval}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="subscription-method care-panel p-4 sm:p-5">
            <h2 className="care-label mb-3 hidden lg:block">Payment method</h2>
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                <CreditCard className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold lg:hidden">Payment method</p>
                <p className="text-muted-foreground lg:font-semibold lg:text-foreground">
                  None on file
                </p>
                <p className="hidden text-muted-foreground lg:block">The demo doesn’t need one</p>
              </div>
              <Button
                variant="outline"
                className="h-11 rounded-xl shadow-none lg:mt-1 lg:w-full"
                aria-label="Add payment method"
                onClick={() => setShowPaymentInfo(true)}
              >
                <span className="lg:hidden">Add</span>
                <span className="hidden lg:inline">Add payment method</span>
              </Button>
            </div>
            {showPaymentInfo && (
              <p role="status" className="mt-3 text-[13px] text-muted-foreground">
                Payment methods will be available when billing is enabled.
              </p>
            )}
          </section>

          {current && (
            <section
              className="subscription-cancel text-center lg:px-4 lg:text-left"
              aria-label="Cancel subscription"
            >
              {confirmCancel ? (
                <div className="care-panel space-y-3 p-4 text-left">
                  <p className="text-sm font-semibold">Cancel your demo subscription?</p>
                  <p className="text-[13px] text-muted-foreground">
                    Check-ins pause. Your saved notes and progress stay available to your dietitian.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setConfirmCancel(false)}>
                      Keep subscription
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        dispatch(cancelSubscription(today));
                        setConfirmCancel(false);
                      }}
                    >
                      Cancel demo subscription
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    className="h-11 rounded-xl text-destructive lg:-ml-3"
                    onClick={() => setConfirmCancel(true)}
                  >
                    Cancel subscription
                  </Button>
                  <p className="text-[13px] text-muted-foreground">
                    Your plan closes and check-ins pause.
                  </p>
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
