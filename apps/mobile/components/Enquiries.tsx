import { useState } from "react";
import {
  dayStatus,
  draftIssue,
  expiryDate,
  firstLine,
  priceQuote,
  quoteState,
  requestIssue,
  estimate,
  type QuoteDraft,
  type Listing,
} from "@utsavly/shared";
import { useDirectory } from "../components/directory";
import {
  Button,
  Chip,
  Dialog,
  Notice,
  Surface,
  TextField,
  Typography,
} from "./ui";
import { money, type Ceremony, type Thread } from "./planner";
import { useSaved } from "./selection";

export function Enquiries({
  fn,
  eventId,
  vendor,
  packageId,
  patch,
}: {
  fn: Ceremony;
  eventId: string;
  vendor?: string;
  packageId?: string;
  patch: (v: Partial<Ceremony>) => void;
}) {
  const [open, show] = useState(false),
    [q, search] = useState(""),
    [targets, pick] = useState<string[]>(vendor ? [vendor] : []);
  const [message, write] = useState(""),
    [budget, set] = useState(String(fn.budget)),
    [error, warn] = useState("");
  const [choice, choose] = useState(packageId ?? "");
  const { listings } = useDirectory();
  const primary = listings.find((v) => v.id === targets[0]);
  const pkg = primary?.packages.find((p) => p.id === choice);
  const saved = useSaved((s) => s.ids);
  const options = listings
    .filter((v) =>
      (v.name + " " + v.category + " " + v.locality)
        .toLowerCase()
        .includes(q.toLowerCase()),
    )
    .sort(
      (a, b) => Number(saved.includes(b.id)) - Number(saved.includes(a.id)),
    );
  function submit() {
    const requests = targets.map((vendorId, i): Thread => ({
      id: Date.now() + "-" + i,
      vendorId,
      parentEventId: eventId,
      subEventId: fn.id,
      eventDate: fn.date,
      location: fn.location,
      guestCount: fn.guests,
      budget: Number(budget),
      message: [pkg?.name, message.trim()].filter(Boolean).join(" · "),
      messages: [],
      offers: [],
    }));
    for (const r of requests) {
      const v = listings.find((x) => x.id === r.vendorId);
      const issue = requestIssue(v, r, fn.threads);
      if (issue) {
        warn((v?.name ?? "Vendor") + " · " + issue);
        return;
      }
    }
    patch({ threads: [...requests, ...fn.threads] });
    show(false);
    write("");
    warn("");
    search("");
  }
  return (
    <>
      <Typography variant="title">Vendor enquiries & quotes</Typography>
      <Notice>Local samples only. No vendor is contacted.</Notice>
      {Object.entries(fn.vendors).map(([id, amount]) => (
        <Surface key={id}>
          <Typography>
            {listings.find((v) => v.id === id)?.name} · {money(amount)}
          </Typography>
          <Button
            variant="quiet"
            onPress={() => {
              const vendors = { ...fn.vendors };
              delete vendors[id];
              patch({ vendors });
            }}
          >
            Remove from budget
          </Button>
        </Surface>
      ))}
      <Button onPress={() => show(true)}>New enquiry</Button>
      <Dialog open={open} title="Custom request" onClose={() => show(false)}>
        <Typography>
          {fn.name} · {fn.date} · {fn.location} · {fn.guests} guests
        </Typography>
        <Typography variant="label">
          Select up to five vendors for separate requests
        </Typography>
        <TextField label="Find a vendor" value={q} onChangeText={search} />
        {listings
          .filter((v) => targets.includes(v.id))
          .map((v) => (
            <Chip
              selected
              key={v.id}
              onPress={() => {
                pick(targets.filter((id) => id !== v.id));
                choose("");
              }}
            >
              {"Remove " + v.name}
            </Chip>
          ))}
        {targets.length < 5 &&
          options
            .filter((v) => !targets.includes(v.id))
            .slice(0, 4)
            .map((v) => (
              <Button
                variant="secondary"
                key={v.id}
                onPress={() => {
                  pick([...targets, v.id]);
                  search("");
                  choose("");
                }}
              >
                {v.name}
              </Button>
            ))}
        {!options.length && <Notice>No matches. Try a shorter name.</Notice>}
        {primary && targets.length === 1 && (
          <>
            <Button
              variant="quiet"
              onPress={() =>
                patch({
                  vendors: {
                    ...fn.vendors,
                    [primary.id]: estimate(primary, fn.guests),
                  },
                })
              }
            >
              {primary.id in fn.vendors
                ? "Update starting estimate"
                : "Add starting estimate to budget"}
            </Button>
            <Typography variant="label">Optional package</Typography>
            {primary.packages.map((p) => (
              <Chip
                key={p.id}
                selected={choice === p.id}
                onPress={() => choose(choice === p.id ? "" : p.id)}
              >
                {p.name}
              </Chip>
            ))}
            {pkg && (
              <Typography>
                {money(pkg.price)} {pkg.unit} · {pkg.deliverables.join(", ")}
              </Typography>
            )}
          </>
        )}
        <TextField
          label="What do you need?"
          multiline
          value={message}
          onChangeText={write}
        />
        <TextField
          label="Target budget"
          keyboardType="number-pad"
          value={budget}
          onChangeText={set}
        />
        {!!error && <Notice tone="error">{error}</Notice>}
        <Button
          disabled={!targets.length || !budget || (!message.trim() && !pkg)}
          onPress={submit}
        >
          Send sample enquiry
        </Button>
      </Dialog>
      {fn.threads.map((t) => (
        <Conversation key={t.id} thread={t} fn={fn} patch={patch} />
      ))}
    </>
  );
}
function Conversation({
  thread: t,
  fn,
  patch,
}: {
  thread: Thread;
  fn: Ceremony;
  patch: (v: Partial<Ceremony>) => void;
}) {
  const [message, write] = useState(""),
    [open, show] = useState(false);
  const { listings } = useDirectory();
  const vendor = listings.find((v) => v.id === t.vendorId);
  const last = t.offers[0];
  const status = last ? quoteState(last) : "Pending";
  function update(value: Partial<Thread>) {
    patch({
      threads: fn.threads.map((x) => (x.id === t.id ? { ...x, ...value } : x)),
    });
  }
  function respond(status: string) {
    update({
      offers: t.offers.map((o, i) => (i ? o : { ...o, status })),
      messages:
        status === "Revision Requested"
          ? [...t.messages, message.trim()]
          : t.messages,
    });
    write("");
  }
  return (
    <Surface>
      <Typography variant="title">
        {vendor?.name ?? "Vendor unavailable"}
      </Typography>
      <Typography variant="label">
        {status} · {t.eventDate} · {t.guestCount} guests · {money(t.budget)}
      </Typography>
      <Typography>{t.message}</Typography>
      {t.messages.map((m, i) => (
        <Typography key={i}>You · {m}</Typography>
      ))}
      {t.offers.map((o, i) => (
        <Surface key={t.offers.length - i}>
          <Typography variant="label">
            Version {t.offers.length - i} · {i ? "Superseded" : status} · Valid
            until {o.validUntil}
          </Typography>
          {o.items.map((x, j) => (
            <Typography key={j}>
              {x.title} · {x.quantity} × {money(x.unitPrice)}
            </Typography>
          ))}
          <Typography>
            Fees {money(o.additionalCharges)} · Discount {money(o.discount)}
          </Typography>
          <Typography variant="title">Total {money(o.total)}</Typography>
          <Typography>{o.notes}</Typography>
        </Surface>
      ))}
      <TextField
        label="Follow-up message"
        value={message}
        onChangeText={write}
      />
      <Button
        variant="secondary"
        disabled={!message.trim()}
        onPress={() => {
          update({ messages: [...t.messages, message.trim()] });
          write("");
        }}
      >
        Add message
      </Button>
      {status === "Sent" && (
        <>
          <Button
            disabled={!message.trim()}
            variant="secondary"
            onPress={() => respond("Revision Requested")}
          >
            Request revision
          </Button>
          <Button variant="quiet" onPress={() => respond("Declined")}>
            Decline quote
          </Button>
          {vendor &&
          fn.date === t.eventDate &&
          dayStatus(vendor, fn.date) !== "Blocked" &&
          fn.guests === t.guestCount &&
          fn.location === t.location ? (
            <Button
              onPress={() =>
                patch({ vendors: { ...fn.vendors, [t.vendorId]: last.total } })
              }
            >
              Use in budget
            </Button>
          ) : (
            <Notice tone="warning">
              Review the ceremony date before using this quote.
            </Notice>
          )}
        </>
      )}
      {vendor &&
        ["Pending", "Revision Requested", "Expired"].includes(status) && (
          <Button onPress={() => show(true)}>Simulate vendor quote</Button>
        )}
      {open && vendor && (
        <Offer
          vendor={vendor}
          thread={t}
          close={() => show(false)}
          save={(o) => {
            update({ offers: [o, ...t.offers] });
            show(false);
          }}
        />
      )}
    </Surface>
  );
}
function Offer({
  vendor,
  thread,
  close,
  save,
}: {
  vendor: Listing;
  thread: Thread;
  close: () => void;
  save: (o: Thread["offers"][number]) => void;
}) {
  const last = thread.offers[0];
  const [d, set] = useState<QuoteDraft>({
    items: last?.items ?? [firstLine(vendor, thread.guestCount)],
    discount: last?.discount ?? 0,
    additionalCharges: last?.additionalCharges ?? 0,
    validUntil: expiryDate(),
    notes: last?.notes ?? "",
  });
  const total = priceQuote(d.items, d.additionalCharges, d.discount);
  const issue = draftIssue(d);
  return (
    <Dialog open title="Sample vendor quotation" onClose={close}>
      {d.items.map((item, i) => {
        function change(value: Partial<typeof item>) {
          set({
            ...d,
            items: d.items.map((x, j) => (i === j ? { ...x, ...value } : x)),
          });
        }
        return (
          <Surface key={i}>
            <TextField
              label="Item"
              value={item.title}
              onChangeText={(title) => change({ title })}
            />
            <TextField
              label="Quantity"
              keyboardType="number-pad"
              value={String(item.quantity)}
              onChangeText={(v) => change({ quantity: Number(v) })}
            />
            <TextField
              label="Unit price"
              keyboardType="number-pad"
              value={String(item.unitPrice)}
              onChangeText={(v) => change({ unitPrice: Number(v) })}
            />
            {d.items.length > 1 && (
              <Button
                variant="quiet"
                onPress={() =>
                  set({ ...d, items: d.items.filter((x) => x !== item) })
                }
              >
                Remove item
              </Button>
            )}
          </Surface>
        );
      })}
      <Button
        variant="secondary"
        onPress={() =>
          set({
            ...d,
            items: [...d.items, { title: "", quantity: 1, unitPrice: 0 }],
          })
        }
      >
        Add line item
      </Button>
      <TextField
        label="Additional charges"
        keyboardType="number-pad"
        value={String(d.additionalCharges)}
        onChangeText={(v) => set({ ...d, additionalCharges: Number(v) })}
      />
      <TextField
        label="Discount"
        keyboardType="number-pad"
        value={String(d.discount)}
        onChangeText={(v) => set({ ...d, discount: Number(v) })}
      />
      <TextField
        label="Valid until"
        value={d.validUntil}
        onChangeText={(validUntil) => set({ ...d, validUntil })}
      />
      <TextField
        label="Terms and exclusions"
        value={d.notes}
        onChangeText={(notes) => set({ ...d, notes })}
      />
      <Notice>{issue || "Total " + money(total ?? 0)}</Notice>
      <Button
        disabled={!!issue}
        onPress={() => save({ ...d, total: total!, status: "Sent" })}
      >
        Save sample quote
      </Button>
    </Dialog>
  );
}
