import { Suspense, lazy, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { CalendarPlus, Check, Mail, MapPin, Minus, Phone, Plus } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader, { words } from "@/components/common/PageHeader";
import { HOURS, HOURS_ROWS, SITE } from "@/data/site";
import { hasWebGL } from "@/lib/device";

const VisitScene = lazy(() => import("@/components/home/visit/VisitScene"));

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const pad = (n: number) => String(n).padStart(2, "0");
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmtTime = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "am" : "pm"}`;
};

/** Half-hour slots from opening until an hour before closing; past slots are dropped for today. */
function slotsFor(dateStr: string) {
  if (!dateStr) return [];
  const date = parseDate(dateStr);
  const [open, close] = HOURS[date.getDay()];
  const now = new Date();
  const isToday = isoDate(now) === dateStr;
  const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;
  const out: number[] = [];
  for (let t = open * 60; t <= (close - 1) * 60; t += 30) if (t >= earliest) out.push(t);
  return out;
}

function icsFor(b: Booking) {
  const d = parseDate(b.date);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(b.time / 60), b.time % 60);
  const end = new Date(start.getTime() + 90 * 60_000);
  const stamp = (x: Date) =>
    `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aroma Haven//Reservation//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@aromahaven`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Table for ${b.guests} at ${SITE.name}`,
    `LOCATION:${SITE.address.join(", ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */
interface Booking {
  date: string;
  time: number;
  guests: number;
  occasion: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
}

const OCCASIONS = ["Just coffee", "Birthday", "Date", "Work meeting"];

function Field({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-espresso/70">
        {label}
        {hint && <span className="ml-2 normal-case tracking-normal text-espresso/40">{hint}</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 font-body text-xs text-terracotta"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputCls = (err?: string) =>
  `w-full rounded-2xl border bg-white/60 px-4 py-3.5 font-body text-sm text-espresso placeholder:text-espresso/35 transition-colors focus:border-terracotta focus:bg-white focus:outline-none ${
    err ? "border-terracotta" : "border-espresso/15"
  }`;

function ReservationForm({ onDone }: { onDone: (b: Booking) => void }) {
  const today = new Date();
  const max = new Date(today.getTime() + 60 * 86_400_000);
  const [b, setB] = useState<Booking>({
    date: isoDate(today),
    time: -1,
    guests: 2,
    occasion: OCCASIONS[0],
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Booking, string>>>({});
  const slots = useMemo(() => slotsFor(b.date), [b.date]);
  const set = <K extends keyof Booking>(k: K, v: Booking[K]) => {
    setB((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!b.date) e.date = "Pick a date.";
    else if (b.date < isoDate(today)) e.date = "That date has passed.";
    if (!slots.includes(b.time)) e.time = slots.length ? "Pick a time." : "No tables left that day — try another date.";
    if (b.name.trim().length < 2) e.name = "Tell us your name.";
    if (!/^[+\d][\d\s-]{7,}$/.test(b.phone.trim())) e.phone = "Add a phone number so we can confirm.";
    if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) e.email = "That email doesn't look right.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (validate()) onDone(b);
  };

  const err = (k: keyof Booking) => errors[k];
  const aria = (k: keyof Booking) => ({
    "aria-invalid": !!err(k),
    "aria-describedby": err(k) ? `${k}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-7">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="date" label="Date" error={err("date")}>
          <input
            id="date"
            type="date"
            value={b.date}
            min={isoDate(today)}
            max={isoDate(max)}
            onChange={(e) => {
              set("date", e.target.value);
              set("time", -1);
            }}
            className={inputCls(err("date"))}
            {...aria("date")}
          />
        </Field>
        <Field id="guests" label="Guests" hint={b.guests >= 8 ? "large groups: we'll call you" : undefined}>
          <div className="flex items-center justify-between rounded-2xl border border-espresso/15 bg-white/60 p-1.5">
            <button
              type="button"
              aria-label="Fewer guests"
              onClick={() => set("guests", Math.max(1, b.guests - 1))}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-espresso transition-colors hover:bg-espresso hover:text-cream disabled:opacity-30"
              disabled={b.guests <= 1}
            >
              <Minus className="h-4 w-4" />
            </button>
            <output id="guests" aria-live="polite" className="font-display text-2xl text-espresso">
              {b.guests}
            </output>
            <button
              type="button"
              aria-label="More guests"
              onClick={() => set("guests", Math.min(12, b.guests + 1))}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-espresso transition-colors hover:bg-espresso hover:text-cream disabled:opacity-30"
              disabled={b.guests >= 12}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </Field>
      </div>

      <Field id="time" label="Time" error={err("time")}>
        <div role="radiogroup" aria-labelledby="time" className="flex flex-wrap gap-2" {...aria("time")}>
          {slots.length ? (
            slots.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={b.time === t}
                onClick={() => set("time", t)}
                className={`rounded-full border px-3.5 py-2 font-body text-xs font-semibold tabular-nums transition-colors ${
                  b.time === t
                    ? "border-espresso bg-espresso text-cream"
                    : "border-espresso/15 text-espresso/75 hover:border-espresso/50"
                }`}
              >
                {fmtTime(t)}
              </button>
            ))
          ) : (
            <p className="font-body text-sm text-espresso/55">We're fully closed for the rest of that day — pick another date.</p>
          )}
        </div>
      </Field>

      <Field id="occasion" label="Occasion">
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={b.occasion === o}
              onClick={() => set("occasion", o)}
              className={`rounded-full border px-3.5 py-2 font-body text-xs font-semibold transition-colors ${
                b.occasion === o ? "border-terracotta bg-terracotta text-cream" : "border-espresso/15 text-espresso/75 hover:border-espresso/50"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Name" error={err("name")}>
          <input
            id="name"
            autoComplete="name"
            value={b.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Your name"
            className={inputCls(err("name"))}
            {...aria("name")}
          />
        </Field>
        <Field id="phone" label="Phone" error={err("phone")}>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={b.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+91 …"
            className={inputCls(err("phone"))}
            {...aria("phone")}
          />
        </Field>
      </div>

      <Field id="email" label="Email" hint="optional" error={err("email")}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={b.email}
          onChange={(e) => set("email", e.target.value)}
          placeholder="you@example.com"
          className={inputCls(err("email"))}
          {...aria("email")}
        />
      </Field>

      <Field id="notes" label="Anything we should know?" hint="optional">
        <textarea
          id="notes"
          rows={3}
          value={b.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="High chair, allergies, a window seat…"
          className={`${inputCls()} resize-none`}
        />
      </Field>

      <button
        type="submit"
        className="w-full rounded-full bg-espresso px-6 py-4 font-body text-sm font-semibold text-cream transition-colors hover:bg-terracotta"
      >
        Request this table
      </button>
    </form>
  );
}

function Confirmation({ b, onReset }: { b: Booking; onReset: () => void }) {
  const still = useReducedMotion() ?? false;
  const when = `${parseDate(b.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} at ${fmtTime(b.time)}`;
  const message = [
    `Hi ${SITE.name}! I'd like to book a table.`,
    `• ${when}`,
    `• ${b.guests} ${b.guests === 1 ? "guest" : "guests"}${b.occasion !== OCCASIONS[0] ? ` (${b.occasion.toLowerCase()})` : ""}`,
    `• Name: ${b.name.trim()} · ${b.phone.trim()}`,
    b.notes.trim() ? `• Notes: ${b.notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const downloadIcs = () => {
    const url = URL.createObjectURL(new Blob([icsFor(b)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "aroma-haven-reservation.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <motion.div initial={still ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <motion.div
        initial={still ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="mb-7 flex h-16 w-16 items-center justify-center rounded-full bg-[#6f7d4a] text-cream"
      >
        <Check className="h-8 w-8" />
      </motion.div>
      <h3 className="font-display text-4xl font-light tracking-[-0.02em] text-espresso">
        Almost there, {b.name.trim().split(" ")[0]}.
      </h3>
      <p className="mt-3 max-w-md font-body text-base leading-relaxed text-warm-charcoal">
        Send this to us on WhatsApp and we'll hold the table and confirm within the hour.
      </p>
      <dl className="mt-8 divide-y divide-espresso/10 rounded-3xl border border-espresso/10 bg-white/60 font-body text-sm">
        {[
          ["When", when],
          ["Guests", String(b.guests)],
          ["Occasion", b.occasion],
          ["Contact", `${b.phone.trim()}${b.email ? ` · ${b.email}` : ""}`],
          ...(b.notes.trim() ? [["Notes", b.notes.trim()]] : []),
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 px-5 py-3.5">
            <dt className="text-espresso/55">{k}</dt>
            <dd className="text-right font-medium text-espresso">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-body text-sm font-semibold text-white transition-colors hover:bg-[#1fb457]"
        >
          Send on WhatsApp
        </a>
        <button
          onClick={downloadIcs}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/20 px-6 py-4 font-body text-sm font-semibold text-espresso transition-colors hover:border-espresso"
        >
          <CalendarPlus className="h-4 w-4" /> Add to calendar
        </button>
      </div>
      <button onClick={onReset} className="mt-6 font-body text-sm text-espresso/60 underline-offset-4 hover:text-terracotta hover:underline">
        Change the details
      </button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
export default function ContactPage() {
  const [done, setDone] = useState<Booking | null>(null);
  const still = useReducedMotion() ?? false;
  const [webgl] = useState(hasWebGL);
  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(stage, { margin: "20% 0px 20% 0px" });
  const day = new Date().getDay();

  return (
    <Layout>
      <PageHeader
        eyebrow="Reservations & contact"
        title={[words("Save us"), words("a *seat.*")]}
        intro="Walk-ins are always welcome, but weekend mornings fill up fast. Book a table below, or just drop us a line."
      />

      <section data-nav="light" className="bg-[#f3ebdf] py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <p className="mb-8 flex items-center gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-terracotta">
              <span className="h-px w-10 bg-terracotta/60" />
              Book a table
            </p>
            <AnimatePresence mode="wait">
              {done ? (
                <Confirmation key="done" b={done} onReset={() => setDone(null)} />
              ) : (
                <motion.div key="form" exit={{ opacity: 0, y: -12 }}>
                  <ReservationForm onDone={setDone} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl bg-[#140b07]">
              <div ref={stage} aria-hidden className="h-[20rem] sm:h-[24rem]">
                {webgl && near && (
                  <Suspense fallback={null}>
                    <VisitScene active={near} animate={!still} />
                  </Suspense>
                )}
              </div>
              <div className="border-t border-cream/10 p-6 text-cream">
                <p className="flex gap-3 font-body text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <span>
                    {SITE.address.join(", ")}
                    <span className="block text-cream/50">Look for the orange awning.</span>
                  </span>
                </p>
              </div>
            </div>

            <div className="grid gap-6 rounded-3xl border border-espresso/10 bg-white/50 p-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <p className="mb-3 font-body text-[10px] uppercase tracking-[0.28em] text-espresso/50">Hours</p>
                <dl className="space-y-2 font-body text-sm">
                  {HOURS_ROWS.map((r) => (
                    <div key={r.label} className={r.days.includes(day) ? "text-espresso" : "text-espresso/55"}>
                      <dt className="font-semibold">{r.label}</dt>
                      <dd>{r.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <p className="mb-3 font-body text-[10px] uppercase tracking-[0.28em] text-espresso/50">Say hello</p>
                <ul className="space-y-2 font-body text-sm">
                  <li>
                    <a href={SITE.phone.href} className="flex items-center gap-2 text-espresso hover:text-terracotta">
                      <Phone className="h-4 w-4 text-terracotta" /> {SITE.phone.display}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 text-espresso hover:text-terracotta">
                      <Mail className="h-4 w-4 text-terracotta" /> {SITE.email}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </Layout>
  );
}
