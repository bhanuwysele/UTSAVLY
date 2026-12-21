import { offlineDevice } from "../components/background";
import {
  pendingStore,
  pickDocument,
  exportDocument,
} from "../components/accountFiles";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import {
  allocateWedding,
  occasionTypes,
  planningIssue,
  todayInHyderabad,
  getLocalities,
} from "@utsavly/shared";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "../components/market";
import {
  Button,
  Chip,
  Dialog,
  Notice,
  Screen,
  Surface,
  TextField,
  Typography,
} from "../components/ui";
import {
  usePlans,
  money,
  type Plan,
  type Ceremony,
  type Details,
} from "../components/planner";
import { Enquiries } from "../components/Enquiries";

const base =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
const blank = (): Details => ({
  name: "",
  guests: 300,
  budget: 500000,
  date: todayInHyderabad(),
  location: "Uppal, Hyderabad",
  venue: "",
  time: "",
  notes: "",
});
function ceremony(d: Details, id: string): Ceremony {
  return { ...d, id, tasks: [], vendors: {}, threads: [] };
}
export default function Events() {
  const { vendor, packageId } = useLocalSearchParams<{
    vendor?: string;
    packageId?: string;
  }>();
  const { ready, plans, error, load, save } = usePlans();
  const [id, pick] = useState("");
  const [fid, select] = useState("");
  const plan = plans.find((p) => p.id === id) ?? plans[0];
  const fn = plan?.functions.find((f) => f.id === fid) ?? plan?.functions[0];
  const [mode, edit] = useState<"create" | "parent" | "add" | "edit" | null>(
    null,
  );
  const [switching, switchPlan] = useState(false);
  const [tab, show] = useState(vendor ? "Enquiries" : "Plan");
  const balance =
    plan && plan.budget - plan.functions.reduce((a, f) => a + f.budget, 0);
  const estimate = plan?.functions.reduce(
    (n, f) => n + Object.values(f.vendors).reduce((a, b) => a + b, 0),
    0,
  );
  const patch = (value: Partial<Ceremony>) =>
    save({
      ...plan,
      functions: plan.functions.map((f) =>
        f.id === fn.id ? { ...f, ...value } : f,
      ),
    });
  return (
    <Screen>
      <Navigation current="My events" />
      <BookingPractice
        selected={fn?.id}
        schedule={
          plan?.functions.map((fn) => ({
            planner: {
              notes: fn.notes,
              tasks: fn.tasks,
              assignments: fn.vendors,
              timeline: [],
              documents: [],
            },
            event: plan.id,
            eventDate: plan.date,
            eventLocation: plan.location,
            eventGuests: plan.guests,
            eventBudget: plan.budget,
            occasion: plan.occasion,
            id: fn.id,
            name: fn.name,
            date: fn.date,
            parent: plan.name,
            guests: fn.guests,
            location: fn.location,
            venue: fn.venue,
            time: fn.time,
            budget: fn.budget,
          })) ?? []
        }
      />
      <Typography variant="eyebrow">MY EVENTS · LOCAL PREVIEW</Typography>
      {!!error && (
        <>
          <Notice tone="error">{error}</Notice>
          <Button onPress={() => (ready && plan ? save(plan) : void load())}>
            Retry
          </Button>
        </>
      )}
      {!ready ? (
        <Typography>Loading events…</Typography>
      ) : (
        <>
          {plan ? (
            <>
              <Typography variant="display">{plan.name}</Typography>
              <Typography>
                {plan.occasion} · {plan.date} · {plan.location} · {plan.guests}{" "}
                guests
              </Typography>
              <Surface>
                <Typography variant="title">
                  {money(plan.budget)} overall budget
                </Typography>
                <Typography>
                  {money(estimate)} planned · {money(Math.abs(balance))}{" "}
                  {balance < 0 ? "overallocated" : "unallocated"}
                </Typography>
                {!!plan.notes && <Typography>{plan.notes}</Typography>}
                <Button variant="quiet" onPress={() => edit("parent")}>
                  Edit event
                </Button>
              </Surface>
              <Button variant="secondary" onPress={() => switchPlan(true)}>
                Switch event
              </Button>
              <Dialog
                open={switching}
                title="Choose event"
                onClose={() => switchPlan(false)}
              >
                {plans.map((p) => (
                  <Button
                    key={p.id}
                    variant="secondary"
                    onPress={() => {
                      pick(p.id);
                      select("");
                      switchPlan(false);
                    }}
                  >
                    {p.name + " · " + p.date}
                  </Button>
                ))}
              </Dialog>
            </>
          ) : (
            <>
              <Typography variant="display">Plan your celebration</Typography>
              <Typography>
                Start with an occasion, then add ceremonies, vendors and a run
                sheet.
              </Typography>
            </>
          )}
          <Button
            variant={plan ? "quiet" : "primary"}
            onPress={() => edit("create")}
          >
            Create event
          </Button>
          {plan && fn && (
            <>
              <Typography variant="title">Ceremonies</Typography>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {plan.functions.map((f) => (
                  <Chip
                    key={f.id}
                    selected={fn.id === f.id}
                    onPress={() => select(f.id)}
                  >
                    {f.name}
                  </Chip>
                ))}
              </View>
              <Button variant="secondary" onPress={() => edit("add")}>
                Add ceremony
              </Button>
              <Surface>
                <Typography variant="title">{fn.name}</Typography>
                <Typography>
                  {[fn.date, fn.time, fn.venue, fn.location]
                    .filter(Boolean)
                    .join(" · ")}
                </Typography>
                <Typography>
                  {fn.guests} guests · {money(fn.budget)} allocated
                </Typography>
                {!!fn.notes && <Typography>{fn.notes}</Typography>}
                <Button variant="quiet" onPress={() => edit("edit")}>
                  Edit ceremony
                </Button>
              </Surface>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {["Plan", "Enquiries"].map((t) => (
                  <Chip key={t} selected={tab === t} onPress={() => show(t)}>
                    {t}
                  </Chip>
                ))}
              </View>
              {tab === "Plan" ? (
                <Tasks key={fn.id} fn={fn} patch={patch} />
              ) : (
                <Enquiries
                  key={fn.id}
                  eventId={plan.id}
                  fn={fn}
                  vendor={vendor}
                  packageId={packageId}
                  patch={patch}
                />
              )}
            </>
          )}
          {mode && (
            <Editor
              mode={mode}
              plan={plan}
              fn={fn}
              close={() => edit(null)}
              commit={(p, f) => {
                save(p);
                pick(p.id);
                select(f);
                edit(null);
              }}
            />
          )}
        </>
      )}
      <Button variant="quiet" onPress={() => router.navigate("/")}>
        Return home
      </Button>
    </Screen>
  );
}
function Editor({
  mode,
  plan,
  fn,
  close,
  commit,
}: {
  mode: string;
  plan?: Plan;
  fn?: Ceremony;
  close: () => void;
  commit: (p: Plan, id: string) => void;
}) {
  const parent = mode === "parent" || mode === "create";
  const [d, set] = useState<Details>(() =>
    mode === "create"
      ? blank()
      : mode === "parent"
        ? plan!
        : mode === "edit"
          ? fn!
          : {
              ...blank(),
              date: plan!.date,
              location: plan!.location,
              guests: plan!.guests,
              budget: 0,
            },
  );
  const [type, occasion] = useState(plan?.occasion ?? "Wedding");
  const [menu, open] = useState("");
  const [confirm, ask] = useState(false);
  const areas = useQuery({
    queryKey: ["localities", base],
    queryFn: ({ signal }) => getLocalities(base, signal),
  });
  const issue = planningIssue(d);
  function submit() {
    if (issue) return;
    const id = String(Date.now());
    if (mode === "create") {
      const names =
        type === "Wedding" ? ["Haldi", "Mehndi", "Wedding Ceremony"] : [type];
      const functions = names.map((name, i) =>
        ceremony(
          {
            ...d,
            name,
            notes: "",
            guests: Math.max(
              1,
              Math.round(
                d.guests * (names.length === 1 ? 1 : [0.35, 0.45, 1][i]),
              ),
            ),
            budget:
              names.length === 1 ? d.budget : allocateWedding(d.budget)[i],
          },
          id + "-" + i,
        ),
      );
      commit({ ...d, id, occasion: type, functions }, functions[0].id);
    } else if (plan && fn) {
      if (parent) commit({ ...plan, ...d }, fn.id);
      else if (mode === "add")
        commit(
          { ...plan, functions: [...plan.functions, ceremony(d, id)] },
          id,
        );
      else
        commit(
          {
            ...plan,
            functions: plan.functions.map((f) =>
              f.id === fn.id ? { ...f, ...d } : f,
            ),
          },
          fn.id,
        );
    }
  }
  return (
    <Dialog
      open
      title={
        mode === "create"
          ? "New event"
          : mode === "add"
            ? "New ceremony"
            : parent
              ? "Edit event"
              : "Edit ceremony"
      }
      onClose={close}
    >
      <TextField
        label={parent ? "Event name" : "Ceremony name"}
        value={d.name}
        onChangeText={(name) => set({ ...d, name })}
      />
      {mode === "create" && (
        <Button
          variant="secondary"
          onPress={() => open(menu === "type" ? "" : "type")}
        >
          {type}
        </Button>
      )}
      {menu === "type" &&
        occasionTypes.map((t) => (
          <Button
            key={t}
            variant="quiet"
            onPress={() => {
              occasion(t);
              open("");
            }}
          >
            {t}
          </Button>
        ))}
      <TextField
        label="Date"
        hint="YYYY-MM-DD"
        value={d.date}
        onChangeText={(date) => set({ ...d, date })}
      />
      <Button
        variant="secondary"
        onPress={() => open(menu === "area" ? "" : "area")}
      >
        {d.location}
      </Button>
      {menu === "area" &&
        (areas.data?.length ? (
          areas.data.map((location) => (
            <Button
              key={location}
              variant="quiet"
              onPress={() => {
                set({ ...d, location });
                open("");
              }}
            >
              {location}
            </Button>
          ))
        ) : (
          <Button onPress={() => void areas.refetch()}>Retry localities</Button>
        ))}
      {!parent && (
        <>
          <TextField
            label="Venue"
            value={d.venue}
            onChangeText={(venue) => set({ ...d, venue })}
          />
          <TextField
            label="Time slot"
            value={d.time}
            onChangeText={(time) => set({ ...d, time })}
          />
        </>
      )}
      <TextField
        label="Guests"
        keyboardType="number-pad"
        value={String(d.guests || "")}
        onChangeText={(v) => set({ ...d, guests: Number(v) })}
      />
      <TextField
        label="Budget"
        keyboardType="number-pad"
        value={String(d.budget)}
        onChangeText={(v) => set({ ...d, budget: Number(v) })}
      />
      <TextField
        label="Notes"
        multiline
        value={d.notes}
        onChangeText={(notes) => set({ ...d, notes })}
      />
      {!!issue && !!d.name && <Notice tone="warning">{issue}</Notice>}
      <Button disabled={!!issue} onPress={submit}>
        {mode === "create"
          ? "Save event"
          : mode === "add"
            ? "Create ceremony"
            : "Save changes"}
      </Button>
      {mode === "edit" &&
        fn &&
        plan &&
        plan.functions.length > 1 &&
        (!fn.threads.length && !Object.keys(fn.vendors).length ? (
          <Button
            variant="quiet"
            onPress={() => {
              if (!confirm) {
                ask(true);
                return;
              }
              const functions = plan.functions.filter((f) => f.id !== fn.id);
              commit({ ...plan, functions }, functions[0].id);
            }}
          >
            {confirm ? "Confirm removal including tasks" : "Remove ceremony"}
          </Button>
        ) : (
          <Notice>Linked ceremonies cannot be removed.</Notice>
        ))}
    </Dialog>
  );
}
function Tasks({
  fn,
  patch,
}: {
  fn: Ceremony;
  patch: (v: Partial<Ceremony>) => void;
}) {
  const [title, write] = useState(""),
    [time, at] = useState(""),
    [owner, assign] = useState("");
  return (
    <>
      <Typography variant="title">Tasks & run sheet</Typography>
      <Typography>
        {fn.tasks.filter((t) => t.done).length} of {fn.tasks.length} completed
      </Typography>
      {fn.tasks.map((t, i) => (
        <Surface key={i}>
          <Typography>
            {[t.time, t.title, t.owner].filter(Boolean).join(" · ")}
          </Typography>
          <Button
            variant="secondary"
            onPress={() =>
              patch({
                tasks: fn.tasks.map((x) =>
                  x === t ? { ...t, done: !t.done } : x,
                ),
              })
            }
          >
            {t.done ? "Reopen" : "Complete"}
          </Button>
          <Button
            variant="quiet"
            onPress={() => patch({ tasks: fn.tasks.filter((x) => x !== t) })}
          >
            Remove task
          </Button>
        </Surface>
      ))}
      <TextField label="Task" value={title} onChangeText={write} />
      <TextField label="Time (HH:MM)" value={time} onChangeText={at} />
      <TextField label="Owner" value={owner} onChangeText={assign} />
      <Button
        disabled={
          !title.trim() || (!!time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
        }
        onPress={() => {
          patch({
            tasks: [...fn.tasks, { title, time, owner, done: false }].sort(
              (a, b) => a.time.localeCompare(b.time),
            ),
          });
          write("");
          at("");
          assign("");
        }}
      >
        Add task
      </Button>
    </>
  );
}

import {
  runRehearsal,
  usePlannerSync,
  useOffline,
  useAccountTools,
  accountSession,
  assignmentIssue,
  orderedActions,
  recovery,
  type AccountPlan,
  listingFields,
  emptyListing,
  type SavedCeremony,
  type Rehearsal,
} from "@utsavly/shared";
function BookingPractice({
  selected,
  schedule,
}: {
  selected?: string;
  schedule: SavedCeremony[];
}) {
  const { offer, day } = useLocalSearchParams<{
    offer?: string;
    day?: string;
  }>();
  const [draft, editDraft] = useState<AccountPlan>();
  const [allocation, setAllocation] = useState({ vendor: "", amount: "" });
  const issue = draft
    ? assignmentIssue(
        draft.planner.assignments,
        allocation.vendor,
        allocation.amount,
      )
    : "";
  const updatePlanner = (patch: Partial<AccountPlan["planner"]>) => {
    if (draft) editDraft({ ...draft, planner: { ...draft.planner, ...patch } });
  };
  const [recovering, toggleRecovery] = useState(false);
  const submitSecret = (mode: "backup" | "recover") => {
    void recovery(api, mode, code.trim(), set);
    enter("");
    toggleRecovery(false);
  };
  const ceremony = schedule.find((item) => item.id === selected);
  const [listing, editListing] = useState(emptyListing);
  const leave = () => {
    void offline.forget();
    editListing(emptyListing);
    editDraft(undefined);
    if (s.keys?.Account) void accountSession(api, s.keys.Account, set, true);
    else set({});
  };
  const [code, enter] = useState("");
  const api = base;
  const login = (optIn = false) => {
    setEmail("");
    setProof("");
    markFile("");
    editDraft(undefined);
    editListing(emptyListing);
    void offline.login(code.trim(), optIn);
    enter("");
  };

  const [s, set] = useState<Rehearsal>({});
  const offline = useOffline(api, s, set, pendingStore, offlineDevice);
  const sync = usePlannerSync(api, s, set, pendingStore);
  const tools = useAccountTools(api, s, set);
  const [email, setEmail] = useState("");
  const [proof, setProof] = useState("");
  const [removeFile, markFile] = useState("");
  const run = (actor?: string, command?: string) =>
    void runRehearsal(base, s, set, actor, command);
  return (
    <View>
      {offer && (
        <Typography>
          Selected {offer} for {day}. Link a matching ceremony, then start
          planning to request a quote.
        </Typography>
      )}
      {s.issued && (
        <View>
          <Typography>
            {" "}
            {s.issued.mode === "backup"
              ? "Save this one-time recovery code privately. It replaces the previous code."
              : "Save your new account key. Other sessions have been signed out."}
          </Typography>
          <Typography selectable>{s.issued.secret}</Typography>
          <Button
            variant="secondary"
            disabled={!!s.busy}
            onPress={() => {
              set({});
            }}
          >
            I saved it
          </Button>
        </View>
      )}
      {!s.keys && !s.issued && (
        <>
          <TextField
            label={recovering ? "Recovery code" : "Rehearsal account key"}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={code}
            onChangeText={enter}
          />
          {recovering ? (
            <Button
              variant="secondary"
              disabled={!!s.busy || !code.trim()}
              onPress={() => {
                submitSecret("recover");
              }}
            >
              Reset account key
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onPress={() => login()}
              >
                Resume account
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onPress={() => login(true)}
              >
                Sign in with offline access and background sync (1 hour)
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onPress={() => {
                  void offline.open(code.trim());
                  enter("");
                }}
              >
                Open saved planner offline
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onPress={() => void offline.forget()}
              >
                Forget saved planner
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onPress={() => {
                  submitSecret("backup");
                }}
              >
                Generate recovery code
              </Button>
            </>
          )}
          <Button
            variant="secondary"
            disabled={!!s.busy}
            onPress={() => {
              enter("");
              toggleRecovery(!recovering);
            }}
          >
            {recovering ? "Back to sign in" : "Use recovery code"}
          </Button>
        </>
      )}
      {!s.keys && !s.issued && (
        <Button variant="secondary" disabled={!!s.busy} onPress={() => run()}>
          Start booking rehearsal
        </Button>
      )}
      {s.busy && <Typography>Loading rehearsal…</Typography>}
      {offline.notice && <Notice tone="warning">{offline.notice}</Notice>}
      {s.disconnected && s.plans && (
        <Notice>Saved planner opened. Refresh when connected.</Notice>
      )}
      {s.error && <Notice tone="error">{s.error}</Notice>}
      {s.keys && (
        <>
          {s.actor !== "Account" && (
            <Typography>
              Separate sample events · No payments. Submit a studio or crew as
              its vendor, then approve as Reviewer. Switch to a customer to
              request a quote.
            </Typography>
          )}
          <Typography>Acting as {s.account ?? s.actor}</Typography>
          {s.verified === true && <Typography>Email verified</Typography>}
          {s.verified === false && (
            <>
              <TextField
                autoCapitalize="none"
                label="Test email ending in .test"
                value={email}
                onChangeText={setEmail}
              />
              <Button
                variant="secondary"
                disabled={!email.trim() || tools.working || !!s.busy}
                onPress={() => {
                  void tools.verify(email.trim(), "");
                }}
              >
                Send verification code
              </Button>
              <TextField
                autoCapitalize="none"
                label="Verification code"
                value={proof}
                onChangeText={setProof}
              />
              <Button
                variant="secondary"
                disabled={
                  proof.trim().length !== 8 || tools.working || !!s.busy
                }
                onPress={() => {
                  void tools.verify(email.trim(), proof.trim());
                  setProof("");
                }}
              >
                Verify email
              </Button>
            </>
          )}
          {!!tools.message && <Notice>{tools.message}</Notice>}
          {!!sync.pending.length && (
            <Notice>
              {"Pending sync: " +
                sync.pending.map((item) => item.plan.name).join(", ")}
            </Notice>
          )}
          {!!sync.problem && (
            <>
              <Notice tone="error">{sync.problem}</Notice>
              <Button
                variant="secondary"
                disabled={tools.working || !!s.busy}
                onPress={() => {
                  sync.retry();
                }}
              >
                Retry sync
              </Button>
              {sync.pending[0] && (
                <>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onPress={() => {
                      editDraft(sync.pending[0].plan);
                    }}
                  >
                    Review pending edit
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onPress={() => {
                      void sync.discard();
                      editDraft(undefined);
                    }}
                  >
                    Discard pending edit
                  </Button>
                </>
              )}
            </>
          )}

          <View>
            {s.account?.startsWith("Vendor/") && (
              <View>
                {(
                  Object.keys(listingFields) as (keyof typeof listingFields)[]
                ).map((field) => {
                  const label = listingFields[field];
                  return (
                    <TextField
                      key={field}
                      label={label}
                      value={listing[field]}
                      onChangeText={(value) =>
                        editListing({ ...listing, [field]: value })
                      }
                    />
                  );
                })}
                <Button
                  variant="secondary"
                  disabled={
                    !!s.busy ||
                    Object.values(listing).some((value) => !value.trim())
                  }
                  onPress={() =>
                    void runRehearsal(
                      api,
                      s,
                      set,
                      s.actor,
                      "",
                      undefined,
                      listing,
                    )
                  }
                >
                  Save date for review
                </Button>
              </View>
            )}
            {s.account?.startsWith("Customer/") && schedule.length > 1 && (
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onPress={() =>
                  void runRehearsal(api, s, set, s.actor, "", schedule)
                }
              >
                {"Link all ceremonies in " + schedule[0].parent}
              </Button>
            )}
            {s.account?.startsWith("Customer/") && ceremony && (
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onPress={() =>
                  void runRehearsal(api, s, set, s.actor, "", ceremony)
                }
              >
                {"Link " + ceremony.name + " · " + ceremony.date}
              </Button>
            )}
            {Object.keys(s.keys)
              .filter((a) => a !== s.actor)
              .map((a) => (
                <View key={a}>
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onPress={() => run(a)}
                  >
                    {a}
                  </Button>
                </View>
              ))}
            <Button
              variant="secondary"
              disabled={!!s.busy}
              onPress={() => run(s.actor)}
            >
              Refresh status
            </Button>
            <Button variant="secondary" disabled={!!s.busy} onPress={leave}>
              Leave rehearsal
            </Button>
          </View>
          {s.plans?.map((plan) => (
            <View key={JSON.stringify([plan.event, plan.id])}>
              <Typography>
                Private files · PDF, PNG or TXT up to 5 MiB
              </Typography>
              <Button
                variant="secondary"
                disabled={tools.working || !!s.busy}
                onPress={() => {
                  void tools.upload(plan, pickDocument);
                }}
              >
                {"Upload file for " + plan.name}
              </Button>
              {plan.files?.map((file) => (
                <View key={file.id}>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onPress={() => {
                      void tools.file(plan, file, (bytes) =>
                        exportDocument(bytes, file.name),
                      );
                    }}
                  >
                    {"Download " + file.name}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onPress={() => {
                      if (removeFile === plan.ref + file.id) {
                        void tools.file(plan, file);
                        markFile("");
                      } else markFile(plan.ref + file.id);
                    }}
                  >
                    {removeFile === plan.ref + file.id
                      ? "Confirm delete " + file.name
                      : "Delete " + file.name}
                  </Button>
                </View>
              ))}
              <Button
                variant="secondary"
                disabled={
                  !!draft ||
                  !!s.busy ||
                  sync.pending.some((item) => item.plan.ref === plan.ref)
                }
                onPress={() => {
                  setAllocation({ vendor: "", amount: "" });
                  editDraft(plan);
                }}
              >
                {"Edit account plan for " + plan.parent + " / " + plan.name}
              </Button>
            </View>
          ))}
          {draft && (
            <View>
              <Typography>Private planner for {draft.name}</Typography>
              {draft.editable && (
                <>
                  <TextField
                    label="Account ceremony name"
                    value={draft.name}
                    onChangeText={(value) =>
                      editDraft({ ...draft, name: value })
                    }
                  />
                  <TextField
                    label="Account date (YYYY-MM-DD)"
                    value={draft.date}
                    onChangeText={(value) =>
                      editDraft({ ...draft, date: value })
                    }
                  />
                  <TextField
                    label="Account locality"
                    value={draft.location}
                    onChangeText={(value) =>
                      editDraft({ ...draft, location: value })
                    }
                  />
                  <TextField
                    label="Account venue"
                    value={draft.venue}
                    onChangeText={(value) =>
                      editDraft({ ...draft, venue: value })
                    }
                  />
                  <TextField
                    label="Account time"
                    value={draft.time}
                    onChangeText={(value) =>
                      editDraft({ ...draft, time: value })
                    }
                  />
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onPress={() =>
                      editDraft({ ...draft, remove: !draft.remove })
                    }
                  >
                    {draft.remove
                      ? "Keep ceremony"
                      : "Mark account ceremony for removal"}
                  </Button>
                </>
              )}
              <TextField
                label={"Ceremony notes"}
                value={draft.planner.notes}
                onChangeText={(value) =>
                  editDraft({
                    ...draft,
                    planner: { ...draft.planner, notes: value },
                  })
                }
              />
              {(["tasks", "timeline"] as const).map((group) => (
                <View key={group}>
                  {draft.planner[group].map((task, index) => {
                    const change = (patch: Partial<typeof task>) =>
                      editDraft({
                        ...draft,
                        planner: {
                          ...draft.planner,
                          [group]: draft.planner[group].map((t, i) =>
                            i === index ? { ...t, ...patch } : t,
                          ),
                        },
                      });
                    return (
                      <View key={index}>
                        <TextField
                          label={group + " " + (index + 1) + " title"}
                          value={task.title}
                          onChangeText={(value) => change({ title: value })}
                        />
                        <TextField
                          label={group + " " + (index + 1) + " time"}
                          value={task.time}
                          onChangeText={(value) => change({ time: value })}
                        />
                        <TextField
                          label={group + " " + (index + 1) + " owner"}
                          value={task.owner}
                          onChangeText={(value) => change({ owner: value })}
                        />
                        <Button
                          variant="secondary"
                          disabled={!!s.busy}
                          onPress={() => {
                            change({ done: !task.done });
                          }}
                        >
                          {task.done
                            ? "Reopen " + task.title
                            : "Complete " + task.title}
                        </Button>
                        <Button
                          variant="secondary"
                          disabled={!!s.busy}
                          onPress={() => {
                            editDraft({
                              ...draft,
                              planner: {
                                ...draft.planner,
                                [group]: draft.planner[group].filter(
                                  (_, i) => i !== index,
                                ),
                              },
                            });
                          }}
                        >
                          {"Remove " + group + " item " + (index + 1)}
                        </Button>
                      </View>
                    );
                  })}
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onPress={() => {
                      editDraft({
                        ...draft,
                        planner: {
                          ...draft.planner,
                          [group]: [
                            ...draft.planner[group],
                            { title: "", owner: "", time: "", done: false },
                          ],
                        },
                      });
                    }}
                  >
                    {group === "tasks"
                      ? "Add account task"
                      : "Add run sheet item"}
                  </Button>
                </View>
              ))}
              {draft.planner.documents.map((name, i) => (
                <View key={i}>
                  <TextField
                    label={"Document reference " + (i + 1)}
                    value={name}
                    onChangeText={(value) =>
                      updatePlanner({
                        documents: draft.planner.documents.map((d, j) =>
                          j === i ? value : d,
                        ),
                      })
                    }
                  />
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onPress={() => {
                      updatePlanner({
                        documents: draft.planner.documents.filter(
                          (_, j) => j !== i,
                        ),
                      });
                    }}
                  >
                    {"Remove reference " + (i + 1)}
                  </Button>
                </View>
              ))}
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onPress={() => {
                  updatePlanner({
                    documents: [...draft.planner.documents, ""],
                  });
                }}
              >
                Add document reference
              </Button>
              {Object.entries(draft.planner.assignments).map(
                ([vendor, amount]) => (
                  <View key={vendor}>
                    <Typography>
                      {vendor} - INR {amount}
                    </Typography>
                    <Button
                      variant="secondary"
                      disabled={!!s.busy}
                      onPress={() => {
                        const assignments = { ...draft.planner.assignments };
                        delete assignments[vendor];
                        updatePlanner({ assignments });
                      }}
                    >
                      {"Remove allocation for " + vendor}
                    </Button>
                  </View>
                ),
              )}
              <TextField
                label={"Allocation vendor"}
                value={allocation.vendor}
                onChangeText={(value) =>
                  setAllocation({ ...allocation, vendor: value })
                }
              />
              <TextField
                label={"Allocation in rupees"}
                value={allocation.amount}
                onChangeText={(value) =>
                  setAllocation({ ...allocation, amount: value })
                }
              />
              {(allocation.vendor || allocation.amount) && issue ? (
                <Notice tone="error">{issue}</Notice>
              ) : null}
              <Button
                variant="secondary"
                disabled={!!s.busy || !!issue}
                onPress={() => {
                  updatePlanner({
                    assignments: {
                      ...draft.planner.assignments,
                      [allocation.vendor.trim()]: Number(allocation.amount),
                    },
                  });
                  setAllocation({ vendor: "", amount: "" });
                }}
              >
                Add allocation
              </Button>
              <Button
                variant="secondary"
                disabled={
                  !!s.busy ||
                  !s.plans ||
                  !sync.ready ||
                  sync.pending.some((item) => item.plan.ref === draft.ref) ||
                  !!allocation.vendor ||
                  !!allocation.amount ||
                  draft.planner.documents.some((name) => !name.trim()) ||
                  [...draft.planner.tasks, ...draft.planner.timeline].some(
                    (t) => !t.title.trim(),
                  )
                }
                onPress={() => {
                  void sync.save(draft, () => editDraft(undefined));
                }}
              >
                {draft.remove
                  ? "Confirm removal from account"
                  : "Save account plan"}
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onPress={() => {
                  editDraft(undefined);
                }}
              >
                Discard planner edits
              </Button>
            </View>
          )}
          {s.lines?.map((line, i) => (
            <Typography key={i}>{line}</Typography>
          ))}
          <View>
            {orderedActions(s.actions, offer, day)?.map((a) => (
              <View key={a}>
                <Button
                  variant="secondary"
                  disabled={!!s.busy || !!sync.pending.length || tools.working}
                  onPress={() => run(s.actor, a)}
                >
                  {a}
                </Button>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
