import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  draftIssue,
  requestIssue,
  expiryDate,
  firstLine,
  planningIssue,
  priceQuote,
  quoteState,
  todayInHyderabad,
  type QuoteDraft,
} from "@utsavly/shared";
import { useApp } from "../context/AppContext";
import { HYDERABAD_LOCALITIES } from "../data/brand";
import { getRecommendedCategoriesForSubEvent } from "../data/subEventTemplates";
import { formatINR } from "../utils/format";
import type {
  PlannedEvent,
  EventFunction,
  Enquiry,
  Quotation,
  Vendor,
} from "../types";
import { Modal } from "./ui/Modal";
import { Button, TextField, SelectField, Notice } from "./ui/controls";
export function EventEditor({
  event,
  ceremony,
  adding,
  onClose,
  select,
}: {
  event: PlannedEvent;
  ceremony?: EventFunction;
  adding: boolean;
  onClose: () => void;
  select: (id: string) => void;
}) {
  const { updateEvent, enquiries, bookings, quotations } = useApp();
  const parent = !ceremony && !adding;
  const [name, setName] = useState(
    adding ? "" : (ceremony?.name ?? event.name),
  );
  const [date, setDate] = useState(ceremony?.date ?? event.date);
  const [location, setLocation] = useState(
    ceremony?.location ?? event.location,
  );
  const [venue, setVenue] = useState(ceremony?.venueName ?? "");
  const [slot, setSlot] = useState(ceremony?.timeSlot ?? "");
  const [guests, setGuests] = useState(
    ceremony?.guestCount ?? event.guestCount,
  );
  const [budget, setBudget] = useState(
    adding ? 0 : (ceremony?.allocatedBudget ?? event.totalBudget),
  );
  const [confirm, ask] = useState(false);
  const issue = planningIssue({ name, date, location, guests, budget });
  const linked =
    ceremony &&
    (ceremony.vendors.length > 0 ||
      [...enquiries, ...bookings, ...quotations].some(
        (r) => r.subEventId === ceremony.id,
      ));
  return (
    <Modal
      open
      title={parent ? "Edit event" : adding ? "Add ceremony" : "Edit ceremony"}
      onClose={onClose}
    >
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (issue) return;
          const common = {
            name: name.trim(),
            date,
            location,
            guestCount: guests,
          };
          if (parent) updateEvent({ ...event, ...common, totalBudget: budget });
          else {
            const fn: EventFunction = {
              vendors: [],
              checklist: [],
              ...ceremony,
              ...common,
              id: ceremony?.id ?? "fn-" + Date.now(),
              timeSlot: slot.trim() || "To be confirmed",
              venueName: venue.trim() || "To be confirmed",
              allocatedBudget: budget,
              recommendedCategories: getRecommendedCategoriesForSubEvent(
                common.name,
              ),
            };
            updateEvent({
              ...event,
              isSingleEventMode: false,
              functions: adding
                ? [...event.functions, fn]
                : event.functions.map((x) => (x.id === fn.id ? fn : x)),
            });
            select(fn.id);
          }
          onClose();
        }}
      >
        <TextField
          label={parent ? "Event name" : "Ceremony name"}
          value={name}
          required
          onChange={(e) => setName(e.target.value)}
          placeholder="Reception"
        />
        {adding && (
          <div className="flex flex-wrap gap-1">
            {["Haldi", "Mehndi", "Sangeet", "Reception", "Engagement"].map(
              (n) => (
                <Button key={n} variant="quiet" onClick={() => setName(n)}>
                  {n}
                </Button>
              ),
            )}
          </div>
        )}
        <TextField
          label="Date"
          type="date"
          min={todayInHyderabad()}
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <SelectField
          label="Locality"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          {Array.from(new Set([...HYDERABAD_LOCALITIES, location])).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </SelectField>
        {!parent && (
          <>
            <TextField
              label="Venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
            <TextField
              label="Time slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
            />
          </>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Guests"
            type="number"
            min="1"
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
          <TextField
            label="Budget (₹)"
            type="number"
            required
            min="0"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
          />
        </div>
        {parent && (
          <Notice>
            Changes to event details keep each ceremony’s own schedule and
            budget.
          </Notice>
        )}
        {!!linked && (
          <Notice>
            Existing requests keep their original details. Linked ceremonies
            cannot be removed.
          </Notice>
        )}
        {issue && name && <Notice tone="warning">{issue}</Notice>}
        <Button type="submit" disabled={!!issue}>
          {adding ? "Create ceremony" : "Save changes"}
        </Button>
        {ceremony && !linked && event.functions.length > 1 && (
          <Button
            variant="quiet"
            onClick={() => {
              if (!confirm) {
                ask(true);
                return;
              }
              const functions = event.functions.filter(
                (f) => f.id !== ceremony.id,
              );
              updateEvent({ ...event, functions });
              select(functions[0].id);
              onClose();
            }}
          >
            {confirm
              ? "Confirm removal including tasks and timeline"
              : "Remove ceremony"}
          </Button>
        )}
      </form>
    </Modal>
  );
}
export function EventDesk({
  event,
  fn,
  openEditor,
  onQuote,
}: {
  event: PlannedEvent;
  fn?: EventFunction;
  openEditor: (mode: "parent" | "edit" | "add") => void;
  onQuote: (v: Vendor, id: string) => void;
}) {
  const { enquiries, storageError, retryStorage } = useApp();
  const rows = enquiries.filter(
    (r) => r.parentEventId === event.id && (!fn || r.subEventId === fn.id),
  );
  const balance =
    event.totalBudget -
    event.functions.reduce((n, f) => n + f.allocatedBudget, 0);
  return (
    <section className="rounded-2xl border border-shell bg-white p-4 space-y-3 text-[#341923]">
      {storageError && (
        <Notice tone="error">
          Changes are in memory only. Free browser storage before closing.{" "}
          <Button onClick={retryStorage}>Retry saving</Button>
        </Notice>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-editorial font-semibold text-xl">
            Vendor enquiries & quotes
          </h2>
          <p className="text-sm">
            {balance < 0 ? "Overallocated by " : "Unallocated "}
            {formatINR(Math.abs(balance))} · {rows.length} requests · Local
            sample
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => openEditor(fn ? "edit" : "parent")}
          >
            {fn ? "Edit ceremony" : "Edit event"}
          </Button>
          <Button variant="secondary" onClick={() => openEditor("add")}>
            Add ceremony
          </Button>
        </div>
      </div>
      <Brief event={event} fn={fn} onQuote={onQuote} />
      {rows.map((r) => (
        <Thread key={r.id} request={r} />
      ))}
    </section>
  );
}
function Brief({
  event,
  fn: current,
  onQuote,
}: {
  event: PlannedEvent;
  fn?: EventFunction;
  onQuote: (v: Vendor, id: string) => void;
}) {
  const { vendors, createEnquiry, enquiries, savedVendorIds } = useApp();
  const [choice, setFn] = useState("");
  const fnId = choice || current?.id || event.functions[0]?.id;
  const fn = event.functions.find((f) => f.id === fnId);
  const [open, set] = useState(false);
  const [vendorId, pick] = useState("");
  const [message, write] = useState("");
  const [error, warn] = useState("");
  const options = vendors
    .filter((v) => v.verificationStatus === "approved")
    .sort(
      (a, b) =>
        Number(savedVendorIds.includes(b.id)) -
        Number(savedVendorIds.includes(a.id)),
    );
  const vendor = options.find((v) => v.id === vendorId);
  return (
    <>
      <Button onClick={() => set(true)}>New enquiry</Button>
      <Modal open={open} title="New enquiry" onClose={() => set(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!vendor || !fn) return;
            const request = {
              vendorId: vendor.id,
              vendorName: vendor.name,
              customerName: "Sample customer",
              parentEventId: event.id,
              parentEventName: event.name,
              subEventId: fn.id,
              subEventName: fn.name,
              eventType: event.type,
              eventDate: fn.date,
              guestCount: fn.guestCount ?? event.guestCount,
              location: fn.location || event.location,
              budget: fn.allocatedBudget,
              message: message.trim(),
            };
            const issue = requestIssue(vendor, request, enquiries);
            if (issue) {
              warn(issue);
              return;
            }
            createEnquiry(request);
            write("");
            warn("");
            set(false);
          }}
        >
          <Notice>
            {event.name + " · " + (fn?.name ?? "Choose a ceremony first")}
          </Notice>
          <SelectField
            label="Ceremony"
            value={fnId}
            onChange={(e) => setFn(e.target.value)}
          >
            {event.functions.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </SelectField>
          <SelectField
            required
            label="Vendor"
            value={vendorId}
            onChange={(e) => {
              pick(e.target.value);
              warn("");
            }}
          >
            <option value="">Choose a vendor</option>
            {options.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.locality}
              </option>
            ))}
          </SelectField>
          {fn && (
            <p>
              {fn.date} · {fn.location || event.location} ·{" "}
              {fn.guestCount ?? event.guestCount} guests ·{" "}
              {formatINR(fn.allocatedBudget)}
            </p>
          )}
          <TextField
            label="What do you need?"
            required
            value={message}
            onChange={(e) => write(e.target.value)}
          />
          {!!error && <Notice tone="error">{error}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={!vendor || !fn}>
              Send sample enquiry
            </Button>
            <Button
              variant="secondary"
              disabled={!vendor}
              onClick={() => {
                if (vendor) {
                  set(false);
                  onQuote(vendor, fnId);
                }
              }}
            >
              Build custom quote
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
function Thread({ request: r }: { request: Enquiry }) {
  const {
    quotations,
    addEnquiryMessage,
    updateQuotationStatus,
    vendors,
    events,
    updateEvent,
  } = useApp();
  const [text, write] = useState("");
  const [compose, set] = useState(false);
  const vendor = vendors.find(
    (v) => v.id === r.vendorId && v.verificationStatus === "approved",
  );
  const versions = quotations
    .filter((q) => q.enquiryId === r.id && q.vendorId === r.vendorId)
    .sort((a, b) => (b.revisionNumber ?? 1) - (a.revisionNumber ?? 1));
  const latest = versions[0];
  const event = events.find((e) => e.id === r.parentEventId);
  const fn = event?.functions.find((f) => f.id === r.subEventId);
  const stale =
    !fn ||
    fn.date !== r.eventDate ||
    (fn.location || event?.location) !== r.location ||
    (fn.guestCount ?? event?.guestCount) !== r.guestCount ||
    !vendor ||
    vendor.availability.blockedDates.includes(r.eventDate);
  const state = latest ? quoteState(latest) : r.status;
  function reply() {
    addEnquiryMessage(r.id, "customer", r.customerName, text);
    write("");
  }
  return (
    <details className="border-t border-shell pt-3 break-words">
      <summary className="cursor-pointer font-semibold py-2">
        {r.vendorName} · {r.subEventName} · {state}
        {latest ? " · " + formatINR(latest.totalAmount) : ""}
      </summary>
      <div className="grid gap-3 text-sm">
        <p>
          {r.eventDate} · {r.location} · {r.guestCount} guests · Budget{" "}
          {formatINR(r.budget)}
        </p>
        <p>{r.message}</p>
        {r.messages
          ?.filter((m, i) => i > 0 || m.text !== r.message)
          .map((m) => (
            <p key={m.id}>
              <strong>{m.senderName}</strong> {m.text}
            </p>
          ))}
        {versions.map((q) => (
          <div key={q.id} className="rounded-xl bg-cream p-3 space-y-1">
            <strong>
              Version {q.revisionNumber ?? 1} ·{" "}
              {q === latest ? state : "Superseded"} · Valid until {q.validUntil}
            </strong>
            {q.items.map((i) => (
              <p key={i.id}>
                {i.title} · {i.quantity} × {formatINR(i.unitPrice)}
              </p>
            ))}
            <p>
              Fees {formatINR(q.additionalCharges)} · Discount{" "}
              {formatINR(q.discount)}
            </p>
            <strong>Total {formatINR(q.totalAmount)}</strong>
            <p>{q.notes}</p>
          </div>
        ))}
        {stale && (
          <Notice tone="warning">
            Review the ceremony and vendor date before using this quote.
          </Notice>
        )}
        {vendor && (
          <>
            <TextField
              label="Follow-up message"
              value={text}
              onChange={(e) => write(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={!text.trim()}
                variant="secondary"
                onClick={reply}
              >
                Add message
              </Button>
              {latest && state === "Sent" && (
                <>
                  <Button
                    variant="secondary"
                    disabled={!text.trim()}
                    onClick={() => {
                      reply();
                      updateQuotationStatus(latest.id, "Revision Requested");
                    }}
                  >
                    Request revision
                  </Button>
                  <Button
                    variant="quiet"
                    onClick={() => updateQuotationStatus(latest.id, "Declined")}
                  >
                    Decline quote
                  </Button>
                  {event && fn && !stale && (
                    <Button
                      disabled={fn.vendors.some(
                        (v) =>
                          v.vendorId === vendor.id &&
                          ["Confirmed", "Paid"].includes(v.status),
                      )}
                      onClick={() => {
                        const existing = fn.vendors.find(
                          (v) => v.vendorId === vendor.id,
                        );
                        const entry = {
                          ...existing,
                          vendorId: vendor.id,
                          vendorName: vendor.name,
                          category: vendor.category,
                          allocatedAmount: latest.totalAmount,
                          paidAmount: existing?.paidAmount ?? 0,
                          status: "Quote Requested" as const,
                        };
                        updateEvent({
                          ...event,
                          functions: event.functions.map((f) =>
                            f.id === fn.id
                              ? {
                                  ...fn,
                                  vendors: [
                                    ...fn.vendors.filter(
                                      (v) => v.vendorId !== vendor.id,
                                    ),
                                    entry,
                                  ],
                                }
                              : f,
                          ),
                        });
                      }}
                    >
                      Use in budget
                    </Button>
                  )}
                </>
              )}
              {["Pending", "Revision Requested", "Expired"].includes(state) && (
                <Button onClick={() => set(true)}>Simulate vendor quote</Button>
              )}
            </div>
            {compose && (
              <Offer
                vendor={vendor}
                r={r}
                last={latest}
                close={() => set(false)}
              />
            )}
          </>
        )}
        <Link className="underline" to={"/vendor/" + r.vendorId}>
          Vendor profile
        </Link>
      </div>
    </details>
  );
}
function Offer({
  r,
  vendor,
  last,
  close,
}: {
  r: Enquiry;
  vendor: Vendor;
  last?: Quotation;
  close: () => void;
}) {
  const { createQuotation } = useApp();
  const [draft, set] = useState<QuoteDraft>({
    items: last?.items ?? [firstLine(vendor, r.guestCount)],
    additionalCharges: last?.additionalCharges ?? 0,
    discount: last?.discount ?? 0,
    validUntil: expiryDate(),
    notes: "",
  });
  const total = priceQuote(
    draft.items,
    draft.additionalCharges,
    draft.discount,
  );
  const issue = draftIssue(draft);
  return (
    <Modal open title="Sample vendor quotation" onClose={close}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (issue || total === null) return;
          createQuotation({
            ...draft,
            items: draft.items.map((item, i) => ({
              ...item,
              id: r.id + "-" + i,
            })),
            enquiryId: r.id,
            parentEventId: r.parentEventId,
            subEventId: r.subEventId,
            subEventName: r.subEventName,
            vendorId: r.vendorId,
            vendorName: r.vendorName,
            customerName: r.customerName,
            eventType: r.eventType,
            eventDate: r.eventDate,
            totalAmount: total,
            revisionNumber: (last?.revisionNumber ?? 0) + 1,
          });
          close();
        }}
      >
        <p>
          {vendor.name} · {r.subEventName} · Local preview only
        </p>
        {draft.items.map((item, i) => {
          function patch(value: Partial<typeof item>) {
            set({
              ...draft,
              items: draft.items.map((x, j) =>
                j === i ? { ...item, ...value } : x,
              ),
            });
          }
          return (
            <fieldset
              key={i}
              className="grid gap-2 sm:grid-cols-2 rounded-xl border p-3"
            >
              <TextField
                label="Item"
                required
                value={item.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <TextField
                label="Quantity"
                type="number"
                required
                min="1"
                value={item.quantity}
                onChange={(e) => patch({ quantity: Number(e.target.value) })}
              />
              <TextField
                label="Unit price"
                type="number"
                required
                min="0"
                value={item.unitPrice}
                onChange={(e) => patch({ unitPrice: Number(e.target.value) })}
              />
              <Button
                variant="quiet"
                disabled={draft.items.length === 1}
                onClick={() =>
                  set({
                    ...draft,
                    items: draft.items.filter((_, j) => j !== i),
                  })
                }
              >
                Remove item
              </Button>
            </fieldset>
          );
        })}
        <Button
          variant="secondary"
          onClick={() =>
            set({
              ...draft,
              items: [...draft.items, { title: "", quantity: 1, unitPrice: 0 }],
            })
          }
        >
          Add line item
        </Button>
        <TextField
          label="Additional charges"
          type="number"
          min="0"
          value={draft.additionalCharges}
          onChange={(e) =>
            set({ ...draft, additionalCharges: Number(e.target.value) })
          }
        />
        <TextField
          label="Discount"
          type="number"
          min="0"
          value={draft.discount}
          onChange={(e) => set({ ...draft, discount: Number(e.target.value) })}
        />
        <TextField
          label="Valid until"
          type="date"
          min={todayInHyderabad()}
          value={draft.validUntil}
          onChange={(e) => set({ ...draft, validUntil: e.target.value })}
        />
        <TextField
          label="Terms and exclusions"
          value={draft.notes}
          onChange={(e) => set({ ...draft, notes: e.target.value })}
        />
        {issue ? (
          <Notice tone="warning">{issue}</Notice>
        ) : (
          <p role="status">Total {formatINR(total ?? 0)}</p>
        )}
        <Button type="submit" disabled={!!issue}>
          Save sample quote
        </Button>
      </form>
    </Modal>
  );
}

import {
  runRehearsal,
  usePlannerSync,
  useOffline,
  useAccountTools,
  browserStore,
  downloadBrowser,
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
export function BookingPractice({
  selected,
  schedule,
}: {
  selected?: string;
  schedule: SavedCeremony[];
}) {
  const [params] = useSearchParams();
  const offer = params.get("offer"),
    day = params.get("day");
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
  const api =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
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
  const offline = useOffline(api, s, set, browserStore);
  const sync = usePlannerSync(api, s, set, browserStore);
  const tools = useAccountTools(api, s, set);
  const [email, setEmail] = useState("");
  const [proof, setProof] = useState("");
  const [removeFile, markFile] = useState("");
  const run = (actor?: string, command?: string) =>
    void runRehearsal(
      import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1",
      s,
      set,
      actor,
      command,
    );
  return (
    <div>
      {offer && (
        <p>
          Selected {offer} for {day}. Link a matching ceremony, then start
          planning to request a quote.
        </p>
      )}
      {s.issued && (
        <div>
          <p>
            {" "}
            {s.issued.mode === "backup"
              ? "Save this one-time recovery code privately. It replaces the previous code."
              : "Save your new account key. Other sessions have been signed out."}
          </p>
          <code className="break-all">{s.issued.secret}</code>
          <Button
            variant="secondary"
            disabled={!!s.busy}
            onClick={() => {
              set({});
            }}
          >
            I saved it
          </Button>
        </div>
      )}
      {!s.keys && !s.issued && (
        <>
          <label>
            {recovering ? "Recovery code" : "Rehearsal account key"}{" "}
            <input
              className="border rounded p-2"
              type="password"
              value={code}
              onChange={(e) => enter(e.target.value)}
            />
          </label>
          {recovering ? (
            <Button
              variant="secondary"
              disabled={!!s.busy || !code.trim()}
              onClick={() => {
                submitSecret("recover");
              }}
            >
              Reset account key
            </Button>
          ) : (
            <>
              {" "}
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onClick={() => login()}
              >
                Resume account
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onClick={() => login(true)}
              >
                Sign in with offline access (1 hour)
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onClick={() => {
                  void offline.open(code.trim());
                  enter("");
                }}
              >
                Open saved planner offline
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onClick={() => void offline.forget()}
              >
                Forget saved planner
              </Button>
              <Button
                variant="secondary"
                disabled={!!s.busy || !code.trim()}
                onClick={() => {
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
            onClick={() => {
              enter("");
              toggleRecovery(!recovering);
            }}
          >
            {recovering ? "Back to sign in" : "Use recovery code"}
          </Button>{" "}
        </>
      )}
      {!s.keys && !s.issued && (
        <Button variant="secondary" disabled={!!s.busy} onClick={() => run()}>
          Start booking rehearsal
        </Button>
      )}
      {s.busy && <p>Loading rehearsal…</p>}
      {offline.notice && <Notice tone="warning">{offline.notice}</Notice>}
      {s.disconnected && s.plans && (
        <Notice>Saved planner opened. Refresh when connected.</Notice>
      )}
      {s.error && <Notice tone="error">{s.error}</Notice>}
      {s.keys && (
        <>
          {s.actor !== "Account" && (
            <p>
              Separate sample events · No payments. Submit a studio or crew as
              its vendor, then approve as Reviewer. Switch to a customer to
              request a quote.
            </p>
          )}
          <p>Acting as {s.account ?? s.actor}</p>
          {s.verified === true && <p>Email verified</p>}
          {s.verified === false && (
            <>
              <label className="block">
                Test email ending in .test
                <input
                  className="block border rounded p-2 max-w-full"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <Button
                variant="secondary"
                disabled={!email.trim() || tools.working || !!s.busy}
                onClick={() => {
                  void tools.verify(email.trim(), "");
                }}
              >
                Send verification code
              </Button>
              <label className="block">
                Verification code
                <input
                  className="block border rounded p-2 max-w-full"
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                />
              </label>
              <Button
                variant="secondary"
                disabled={
                  proof.trim().length !== 8 || tools.working || !!s.busy
                }
                onClick={() => {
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
                onClick={() => {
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
                    onClick={() => {
                      editDraft(sync.pending[0].plan);
                    }}
                  >
                    Review pending edit
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onClick={() => {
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

          <div className="flex flex-wrap gap-2">
            {s.account?.startsWith("Vendor/") && (
              <div>
                {(
                  Object.keys(listingFields) as (keyof typeof listingFields)[]
                ).map((field) => {
                  const label = listingFields[field];
                  return (
                    <label key={field} className="block">
                      {label}{" "}
                      <input
                        className="border rounded p-2 max-w-full"
                        value={listing[field]}
                        onChange={(e) =>
                          editListing({ ...listing, [field]: e.target.value })
                        }
                      />
                    </label>
                  );
                })}
                <Button
                  variant="secondary"
                  disabled={
                    !!s.busy ||
                    Object.values(listing).some((value) => !value.trim())
                  }
                  onClick={() =>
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
              </div>
            )}
            {s.account?.startsWith("Customer/") && schedule.length > 1 && (
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onClick={() =>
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
                onClick={() =>
                  void runRehearsal(api, s, set, s.actor, "", ceremony)
                }
              >
                {"Link " + ceremony.name + " · " + ceremony.date}
              </Button>
            )}
            {Object.keys(s.keys)
              .filter((a) => a !== s.actor)
              .map((a) => (
                <div key={a}>
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onClick={() => run(a)}
                  >
                    {a}
                  </Button>
                </div>
              ))}
            <Button
              variant="secondary"
              disabled={!!s.busy}
              onClick={() => run(s.actor)}
            >
              Refresh status
            </Button>
            <Button variant="secondary" disabled={!!s.busy} onClick={leave}>
              Leave rehearsal
            </Button>
          </div>
          {s.plans?.map((plan) => (
            <div key={JSON.stringify([plan.event, plan.id])}>
              <p>Private files · PDF, PNG or TXT up to 5 MiB</p>
              <label className="block">
                Upload file for {plan.name}
                <input
                  type="file"
                  accept=".txt,.pdf,.png"
                  disabled={tools.working || !!s.busy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file)
                      void tools.upload(plan, async () => ({
                        name: file.name,
                        body: file,
                      }));
                  }}
                />
              </label>
              {plan.files?.map((file) => (
                <div key={file.id}>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onClick={() => {
                      void tools.file(plan, file, (bytes) =>
                        downloadBrowser(bytes, file.name),
                      );
                    }}
                  >
                    {"Download " + file.name}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={tools.working || !!s.busy}
                    onClick={() => {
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
                </div>
              ))}
              <Button
                variant="secondary"
                disabled={
                  !!draft ||
                  !!s.busy ||
                  sync.pending.some((item) => item.plan.ref === plan.ref)
                }
                onClick={() => {
                  setAllocation({ vendor: "", amount: "" });
                  editDraft(plan);
                }}
              >
                {"Edit account plan for " + plan.parent + " / " + plan.name}
              </Button>
            </div>
          ))}
          {draft && (
            <div>
              <p>Private planner for {draft.name}</p>
              {draft.editable && (
                <>
                  <label className="block">
                    Account ceremony name
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={draft.name}
                      onChange={(e) =>
                        editDraft({ ...draft, name: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Account date (YYYY-MM-DD)
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={draft.date}
                      onChange={(e) =>
                        editDraft({ ...draft, date: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Account locality
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={draft.location}
                      onChange={(e) =>
                        editDraft({ ...draft, location: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Account venue
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={draft.venue}
                      onChange={(e) =>
                        editDraft({ ...draft, venue: e.target.value })
                      }
                    />
                  </label>
                  <label className="block">
                    Account time
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={draft.time}
                      onChange={(e) =>
                        editDraft({ ...draft, time: e.target.value })
                      }
                    />
                  </label>
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onClick={() =>
                      editDraft({ ...draft, remove: !draft.remove })
                    }
                  >
                    {draft.remove
                      ? "Keep ceremony"
                      : "Mark account ceremony for removal"}
                  </Button>
                </>
              )}
              <label className="block">
                {"Ceremony notes"}
                <input
                  className="block border rounded p-2 max-w-full"
                  value={draft.planner.notes}
                  onChange={(e) => {
                    const value = e.target.value;
                    editDraft({
                      ...draft,
                      planner: { ...draft.planner, notes: value },
                    });
                  }}
                />
              </label>
              {(["tasks", "timeline"] as const).map((group) => (
                <div key={group}>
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
                      <div key={index}>
                        <label className="block">
                          {group + " " + (index + 1) + " title"}
                          <input
                            className="block border rounded p-2 max-w-full"
                            value={task.title}
                            onChange={(e) => {
                              const value = e.target.value;
                              change({ title: value });
                            }}
                          />
                        </label>
                        <label className="block">
                          {group + " " + (index + 1) + " time"}
                          <input
                            className="block border rounded p-2 max-w-full"
                            value={task.time}
                            onChange={(e) => {
                              const value = e.target.value;
                              change({ time: value });
                            }}
                          />
                        </label>
                        <label className="block">
                          {group + " " + (index + 1) + " owner"}
                          <input
                            className="block border rounded p-2 max-w-full"
                            value={task.owner}
                            onChange={(e) => {
                              const value = e.target.value;
                              change({ owner: value });
                            }}
                          />
                        </label>
                        <Button
                          variant="secondary"
                          disabled={!!s.busy}
                          onClick={() => {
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
                          onClick={() => {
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
                      </div>
                    );
                  })}
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onClick={() => {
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
                </div>
              ))}
              {draft.planner.documents.map((name, i) => (
                <div key={i}>
                  <label className="block">
                    {"Document reference " + (i + 1)}
                    <input
                      className="block border rounded p-2 max-w-full"
                      value={name}
                      onChange={(e) => {
                        const value = e.target.value;
                        updatePlanner({
                          documents: draft.planner.documents.map((d, j) =>
                            j === i ? value : d,
                          ),
                        });
                      }}
                    />
                  </label>
                  <Button
                    variant="secondary"
                    disabled={!!s.busy}
                    onClick={() => {
                      updatePlanner({
                        documents: draft.planner.documents.filter(
                          (_, j) => j !== i,
                        ),
                      });
                    }}
                  >
                    {"Remove reference " + (i + 1)}
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                disabled={!!s.busy}
                onClick={() => {
                  updatePlanner({
                    documents: [...draft.planner.documents, ""],
                  });
                }}
              >
                Add document reference
              </Button>
              {Object.entries(draft.planner.assignments).map(
                ([vendor, amount]) => (
                  <div key={vendor}>
                    <p>
                      {vendor} - INR {amount}
                    </p>
                    <Button
                      variant="secondary"
                      disabled={!!s.busy}
                      onClick={() => {
                        const assignments = { ...draft.planner.assignments };
                        delete assignments[vendor];
                        updatePlanner({ assignments });
                      }}
                    >
                      {"Remove allocation for " + vendor}
                    </Button>
                  </div>
                ),
              )}
              <label className="block">
                {"Allocation vendor"}
                <input
                  className="block border rounded p-2 max-w-full"
                  value={allocation.vendor}
                  onChange={(e) => {
                    const value = e.target.value;
                    setAllocation({ ...allocation, vendor: value });
                  }}
                />
              </label>
              <label className="block">
                {"Allocation in rupees"}
                <input
                  className="block border rounded p-2 max-w-full"
                  value={allocation.amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    setAllocation({ ...allocation, amount: value });
                  }}
                />
              </label>
              {(allocation.vendor || allocation.amount) && issue ? (
                <Notice tone="error">{issue}</Notice>
              ) : null}
              <Button
                variant="secondary"
                disabled={!!s.busy || !!issue}
                onClick={() => {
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
              </Button>{" "}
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
                onClick={() => {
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
                onClick={() => {
                  editDraft(undefined);
                }}
              >
                Discard planner edits
              </Button>
            </div>
          )}
          {s.lines?.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          <div className="flex flex-wrap gap-2">
            {orderedActions(s.actions, offer, day)?.map((a) => (
              <div key={a}>
                <Button
                  variant="secondary"
                  disabled={!!s.busy || !!sync.pending.length || tools.working}
                  onClick={() => run(s.actor, a)}
                >
                  {a}
                </Button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
