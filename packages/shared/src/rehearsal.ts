export const listingFields = {
  service: "Service name",
  locality: "Service locality",
  day: "Available date (YYYY-MM-DD)",
  rupees: "Package price in rupees",
};
export const emptyListing = { service: "", locality: "", day: "", rupees: "" };
export type SavedCeremony = {
  remove?: boolean;
  planner?: Planner;
  revision?: number;
  eventDate: string;
  eventLocation: string;
  eventGuests: number;
  eventBudget: number;
  occasion: string;
  parent: string;
  guests: number;
  location: string;
  venue: string;
  time: string;
  budget: number;
  event: string;
  id: string;
  name: string;
  date: string;
};
export type Attachment = { name: string; kind: string; id: string };
export type Rehearsal = {
  verified?: boolean;
  deviceKey?: string;
  queueId?: string;
  disconnected?: boolean;
  plans?: AccountPlan[];
  issued?: { mode: "backup" | "recover"; secret: string };
  account?: string;
  keys?: Record<string, string>;
  actor?: string;
  lines?: string[];
  actions?: string[];
  version?: number;
  busy?: boolean;
  error?: string;
};

export async function accountSession(
  base: string,
  credential: string,
  update: (s: Rehearsal) => void,
  logout = false,
) {
  update({ busy: true });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(
      base.replace(/\/$/, "") + "/rehearsal/" + (logout ? "logout" : "session"),
      {
        method: "POST",
        headers: { Authorization: "Bearer " + credential },
        signal: controller.signal,
      },
    );
    if (response.status === 401) {
      update({ error: "Invalid or expired account key." });
      return;
    }
    if (!response.ok) throw new Error("Session unavailable");
    if (logout) {
      update({});
      return;
    }
    const { token } = await response.json();
    await runRehearsal(base, { keys: { Account: token } }, update, "Account");
  } catch {
    update({
      error: logout
        ? "Signed out locally. Server session may remain active for up to one hour."
        : "Cannot reach the account service. Try again.",
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function runRehearsal(
  base: string,
  state: Rehearsal,
  update: (s: Rehearsal) => void,
  actor = "Customer A",
  command = "",
  ceremony?: SavedCeremony | SavedCeremony[],
  listing?: typeof emptyListing,
) {
  if (state.busy) return;
  let keys = state.keys;
  update({ keys, actor, busy: true });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const url = base.replace(/\/$/, "") + "/rehearsal/";
    if (!keys) {
      const start = await fetch(url + "start", {
        method: "POST",
        signal: controller.signal,
      });
      if (!start.ok) throw new Error("Start failed");
      keys = (await start.json()) as Record<string, string>;
    }
    const response = await fetch(url + "view", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + keys[actor],
      },
      body: JSON.stringify({
        version: state.version ?? 0,
        command,
        ceremony: Array.isArray(ceremony) ? undefined : ceremony,
        schedule: Array.isArray(ceremony) ? ceremony : undefined,
        listing: listing
          ? { ...listing, rupees: Number(listing.rupees) }
          : undefined,
      }),
      signal: controller.signal,
    });
    if (response.status === 401) {
      update({ error: "Session ended. Start again." });
      return;
    }
    if (response.status === 422) {
      update({
        keys,
        actor,
        error: listing
          ? "Enter a service, locality, future date and positive whole rupee price. Refresh before retrying."
          : "Check the ceremony details and refresh.",
      });
      return;
    }
    if (response.status === 409 || response.status === 403) {
      update({ keys, actor, error: (await response.json()).detail });
      return;
    }
    if (!response.ok) throw new Error("Refresh failed");
    const {
      plans,
      verified,
      deviceKey,
      queueId,
      lines,
      actions,
      version,
      actor: identity,
    } = await response.json();
    update({
      keys,
      actor,
      plans,
      verified,
      deviceKey,
      queueId,
      account: actor === "Account" ? identity : undefined,
      lines,
      actions,
      version,
    });
  } catch {
    update({
      keys,
      actor,
      ...(actor === "Account" && state.plans
        ? {
            account: state.account,
            plans: state.plans,
            deviceKey: state.deviceKey,
            queueId: state.queueId,
            version: state.version,
          }
        : {}),
      disconnected: true,
      error: keys
        ? "Connection lost. Refresh before repeating an action."
        : "Start the development API and try again.",
    });
  } finally {
    clearTimeout(timeout);
  }
}
export type Offer = {
  vendor: string;
  locality: string;
  service: string;
  day: string;
  rupees: number;
};
export async function getOffers(
  base: string,
  signal: AbortSignal,
): Promise<Offer[]> {
  const response = await fetch(base.replace(/\/$/, "") + "/rehearsal/catalog", {
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Catalog unavailable");
  return response.json();
}
export function matchesOffer(
  offer: Offer,
  filters: {
    q: string;
    location: string;
    date: string;
    budget: number;
    category: string;
    verified: boolean;
    available: boolean;
  },
) {
  const clean = (s: string) => s.trim().toLowerCase();
  return (
    !filters.verified &&
    (!filters.available || !!filters.date) &&
    (!filters.category ||
      filters.category === "all" ||
      clean(offer.service).replace(/\s+/g, "-") === filters.category) &&
    (!filters.location ||
      clean(filters.location.split(",")[0]) ===
        clean(offer.locality.split(",")[0])) &&
    (!filters.date || offer.day === filters.date) &&
    (!filters.budget || offer.rupees <= filters.budget) &&
    clean([offer.service, offer.vendor, offer.locality].join(" ")).includes(
      clean(filters.q),
    )
  );
}
export type PlannerTask = {
  title: string;
  time: string;
  owner: string;
  done: boolean;
};
export type Planner = {
  tasks: PlannerTask[];
  timeline: PlannerTask[];
  notes: string;
  documents: string[];
  assignments: Record<string, number>;
};
export type AccountPlan = SavedCeremony & {
  ref: string;
  files: Attachment[];
  editable: boolean;
  planner: Planner;
  revision: number;
};
export async function recovery(
  base: string,
  mode: "backup" | "recover",
  credential: string,
  update: (s: Rehearsal) => void,
) {
  update({ busy: true });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(
      base.replace(/\/$/, "") + "/rehearsal/" + mode,
      {
        method: "POST",
        signal: controller.signal,
        headers: { Authorization: "Bearer " + credential },
      },
    );
    if (response.status === 401) {
      update({
        error:
          mode === "backup"
            ? "Enter a customer or vendor account key."
            : "Invalid or used recovery code.",
      });
      return;
    }
    if (!response.ok) throw new Error("Unavailable");
    const { secret } = await response.json();
    update({ issued: { mode, secret } });
  } catch {
    update({
      error:
        "Recovery response unavailable. If the code was consumed, ask the operator to rotate your account key.",
    });
  } finally {
    clearTimeout(timeout);
  }
}
export function assignmentIssue(
  assignments: Record<string, number>,
  name: string,
  amount: string,
) {
  const vendor = name.trim();
  if (!vendor || vendor.length > 100)
    return "Enter a vendor name of up to 100 characters.";
  if (
    Object.keys(assignments).some(
      (key) => key.toLowerCase() === vendor.toLowerCase(),
    )
  )
    return "This vendor already has an allocation.";
  if (!/^\d+$/.test(amount) || Number(amount) > 1000000000)
    return "Enter a whole rupee amount from 0 to 1,000,000,000.";
  return "";
}

export function orderedActions(
  actions: string[] | undefined,
  offer?: string | null,
  day?: string | null,
) {
  if (!offer || !day) return actions;
  const preferred = (action: string) =>
    Number(
      action.endsWith("Request " + offer) && action.includes("(" + day + ")"),
    );
  return actions?.slice().sort((a, b) => preferred(b) - preferred(a));
}
