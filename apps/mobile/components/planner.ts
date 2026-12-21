import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import type { QuoteDraft, RequestScope } from "@utsavly/shared";
export type Details = {
  name: string;
  location: string;
  date: string;
  guests: number;
  budget: number;
  venue: string;
  time: string;
  notes: string;
};
export type Thread = RequestScope & {
  id: string;
  location: string;
  messages: string[];
  offers: (QuoteDraft & { status: string; total: number })[];
};
export type Ceremony = Details & {
  id: string;
  tasks: { title: string; time: string; owner: string; done: boolean }[];
  vendors: Record<string, number>;
  threads: Thread[];
};
export type Plan = Details & {
  id: string;
  occasion: string;
  functions: Ceremony[];
};
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
type State = {
  plans: Plan[];
  ready: boolean;
  error: string;
  save: (plan: Plan) => void;
  load: () => Promise<void>;
};
const storage = "utsavly.events.v1";
let queue = Promise.resolve();
export const usePlans = create<State>((set, get) => ({
  plans: [],
  ready: false,
  error: "",
  async load() {
    try {
      const data = JSON.parse((await AsyncStorage.getItem(storage)) ?? "[]");
      if (
        !Array.isArray(data) ||
        !data.every(
          (e) => e.id && Array.isArray(e.functions) && e.functions.length,
        )
      )
        throw new Error("Invalid plans");
      set({ plans: data, ready: true, error: "" });
    } catch {
      set({ error: "Could not load your events. Retry before editing." });
    }
  },
  save(plan) {
    const current = get().plans;
    const plans = current.some((p) => p.id === plan.id)
      ? current.map((p) => (p.id === plan.id ? plan : p))
      : [plan, ...current];
    set({ plans });
    queue = queue.then(async () => {
      try {
        await AsyncStorage.setItem(storage, JSON.stringify(plans));
        set({ error: "" });
      } catch {
        set({
          error: "Changes are in memory only. Free device storage and retry.",
        });
      }
    });
  },
}));
void usePlans.getState().load();
