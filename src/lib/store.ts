import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { dateKey, type CheckIn, type CheckIns, type Plan } from "./care-plan";

export type Client = {
  id: string;
  name: string;
  subscriptions: { startsOn: string; endsOn?: string }[];
  dailyReminder: boolean;
  plans: Plan[];
  checkIns: CheckIns;
};

export type Account = { role: "dietitian" } | { role: "client"; clientId: string };

export function activeSubscription(client: Client) {
  const latest = client.subscriptions.at(-1);
  return latest && !latest.endsOn ? latest : undefined;
}

export function subscriptionCoversDay(client: Client, day: string) {
  return client.subscriptions.some(
    ({ startsOn, endsOn }) => startsOn <= day && (!endsOn || day <= endsOn),
  );
}

function demoClients(today: string): Record<string, Client> {
  return {
    maya: {
      id: "maya",
      name: "Maya Chen",
      subscriptions: [],
      dailyReminder: true,
      plans: [
        {
          startsOn: today,
          items: [
            {
              id: "oats",
              title: "Overnight oats & berries",
              kind: "meal",
              time: "08:00",
              instructions: "Prepare the night before.",
              frequency: "daily",
              days: [],
            },
            {
              id: "lunch",
              title: "Chicken quinoa bowl",
              kind: "meal",
              time: "12:30",
              instructions: "Pack the dressing separately.",
              frequency: "daily",
              days: [],
            },
            {
              id: "dinner",
              title: "Salmon & greens",
              kind: "meal",
              time: "18:30",
              instructions: "",
              frequency: "daily",
              days: [],
            },
            {
              id: "mobility",
              title: "Strength & mobility",
              kind: "movement",
              time: "07:30",
              instructions: "",
              frequency: "weekdays",
              days: ["Mon", "Wed", "Fri"],
            },
            {
              id: "walk",
              title: "Easy neighborhood walk",
              kind: "movement",
              time: "17:00",
              instructions: "Aim for 20 minutes at a comfortable pace.",
              frequency: "daily",
              days: [],
            },
          ],
        },
      ],
      checkIns: {},
    },
    ravi: {
      id: "ravi",
      name: "Ravi Shah",
      subscriptions: [],
      dailyReminder: true,
      plans: [],
      checkIns: {},
    },
  };
}

const careSlice = createSlice({
  name: "care",
  initialState: () => ({
    account: null as Account | null,
    clients: demoClients(dateKey(new Date())),
  }),
  reducers: {
    signIn(state, { payload }: PayloadAction<Account>) {
      state.account = payload;
    },
    signOut(state) {
      state.account = null;
    },
    activateSubscription(state, { payload: day }: PayloadAction<string>) {
      if (state.account?.role !== "client") return;
      const client = state.clients[state.account.clientId];
      if (client?.plans.length && !activeSubscription(client))
        client.subscriptions.push({ startsOn: day });
    },
    cancelSubscription(state, { payload: day }: PayloadAction<string>) {
      if (state.account?.role !== "client") return;
      const client = state.clients[state.account.clientId];
      const subscription = client && activeSubscription(client);
      if (subscription) subscription.endsOn = day;
    },
    setDailyReminder(state, { payload }: PayloadAction<boolean>) {
      if (state.account?.role !== "client") return;
      const client = state.clients[state.account.clientId];
      if (client) client.dailyReminder = payload;
    },
    saveCheckIn(
      state,
      { payload }: PayloadAction<{ day: string; itemId: string; change: CheckIn }>,
    ) {
      if (state.account?.role !== "client") return;
      const client = state.clients[state.account.clientId];
      if (!client || !activeSubscription(client)) return;
      const entries = (client.checkIns[payload.day] ??= {});
      entries[payload.itemId] = { ...entries[payload.itemId], ...payload.change };
    },
    clearStatus(state, { payload }: PayloadAction<{ day: string; itemId: string }>) {
      if (state.account?.role !== "client") return;
      const client = state.clients[state.account.clientId];
      if (!client || !activeSubscription(client)) return;
      const entry = client.checkIns[payload.day]?.[payload.itemId];
      if (entry) delete entry.status;
    },
    publishPlan(
      state,
      { payload }: PayloadAction<{ clientId: string; plan: Plan; today: string }>,
    ) {
      if (state.account?.role !== "dietitian") return;
      const client = state.clients[payload.clientId];
      if (!client) return;
      // Replace the queued revision while preserving every plan that has already started.
      client.plans = client.plans.filter((plan) => plan.startsOn <= payload.today);
      client.plans.push(payload.plan);
    },
    resetDemo(_state, { payload: today }: PayloadAction<string>) {
      return { account: null, clients: demoClients(today) };
    },
  },
});

export const {
  signIn,
  signOut,
  activateSubscription,
  cancelSubscription,
  setDailyReminder,
  saveCheckIn,
  clearStatus,
  publishPlan,
  resetDemo,
} = careSlice.actions;

export function createAppStore() {
  return configureStore({ reducer: { care: careSlice.reducer } });
}

type AppStore = ReturnType<typeof createAppStore>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<ReturnType<AppStore["getState"]>>();
