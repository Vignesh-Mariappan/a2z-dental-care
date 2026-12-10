"use client";
/**
 * Booking form (client island): react-hook-form + zod, WhatsApp-first, mailto fallback,
 * pluggable submit adapter (BookingAdapter.ts). Pre-filled via onBookingIntent().
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Controller, useForm, useWatch, type FieldError, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { m } from "motion/react";
import { CalendarDays, Check, Mail, MessageCircle } from "lucide-react";
import { booking, hours, services } from "@/content/site";
import { Button } from "@/components/ui/button";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { onBookingIntent } from "@/lib/booking-intent";
import { hasSlotClosed, istDateString } from "@/lib/hours";
import { buildMailtoUrl, parsePhone, PHONE_MAX_LENGTH, type BookingRequest } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { getBookingAdapter, type SubmitResult } from "./BookingAdapter";
import DatePicker, { maxBookingDate } from "./DatePicker";

const extra = booking.messages;

/** Visitor clock, available only after hydration (SSR snapshot is null → no hydration mismatch). */
let clientNow: number | null = null;
const subscribeNever = () => () => {};
const getClientNow = () => (clientNow ??= Date.now());
const getServerNow = () => null;

const GENERAL = "general";
const treatmentIds = [GENERAL, ...services.map((s) => s.id)];
const slotIds = booking.timeSlots.map((s) => s.id) as [string, ...string[]];
const e = booking.errors;

const schema = z.object({
  name: z.string().trim().min(2, e.nameRequired),
  phone: z
    .string()
    .trim()
    .refine((v) => parsePhone(v) !== null, e.phoneInvalid),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.email().safeParse(v).success, e.emailInvalid),
  treatment: z.string().refine((v) => treatmentIds.includes(v), e.treatmentRequired),
  date: z
    .string()
    .min(1, e.dateRequired)
    .refine((v) => v === "" || v >= istDateString(new Date()), e.datePast),
  slot: z.string().refine((v) => slotIds.includes(v), e.slotRequired),
  message: z.string().trim().max(500),
});

type FormValues = z.infer<typeof schema>;

/** Visual (DOM) order of the fields, for focusing the first invalid one on submit. */
const fieldOrder: (keyof FormValues)[] = [
  "name",
  "phone",
  "email",
  "treatment",
  "date",
  "slot",
  "message",
];

const defaults: FormValues = {
  name: "",
  phone: "",
  email: "",
  treatment: "",
  date: "",
  slot: "",
  message: "",
};

const inputClass =
  "block h-12 w-full rounded-2xl border border-input bg-white/90 px-4 text-base text-ink shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-slate-text/70 focus-visible:border-brand-blue-700 focus-visible:ring-[3px] focus-visible:ring-brand-blue/30 aria-[invalid=true]:border-signal aria-[invalid=true]:ring-signal/20";

function Field({
  id,
  label,
  error,
  hint,
  confirm,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: FieldError;
  hint?: string;
  /** Positive read-back of a valid value (e.g. the parsed phone number). Hidden while there's an error. */
  confirm?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-ink"
      >
        {label}
        {required && <span className="sr-only"> ({extra.required})</span>}
      </label>
      {children}
      {confirm !== undefined && (
        <p
          id={`${id}-confirm`}
          aria-live="polite"
          className="mt-1.5 flex min-h-0 items-center gap-1.5 text-sm font-semibold text-teal-ink empty:hidden"
        >
          {!error && confirm}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-text">
          {hint}
        </p>
      )}
      {/* Always rendered so assistive tech announces changes (aria-live). */}
      <p
        id={`${id}-error`}
        aria-live="polite"
        className="min-h-5 pt-1 text-sm font-medium text-signal"
      >
        {error?.message}
      </p>
    </div>
  );
}

const CONFETTI = ["#2e7dbe", "#5db6e8", "#00c2cb", "#3c9c58", "#5cc27a", "#c9302c"];

function SuccessBurst({ reduced }: { reduced: boolean }) {
  // Deterministic pseudo-random layout (no Math.random during render).
  const pieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 60 + ((i * 37) % 40);
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 10,
          r: (i * 53) % 360,
          color: CONFETTI[i % CONFETTI.length],
        };
      }),
    [],
  );
  return (
    <MotionRoot>
      <div className="relative mx-auto grid size-24 place-items-center" aria-hidden="true">
        <m.svg
          viewBox="0 0 52 52"
          className="size-20"
          initial={reduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <circle
            cx="26"
            cy="26"
            r="24"
            fill="var(--color-pearl-mint)"
            stroke="var(--color-leaf)"
            strokeWidth="2"
          />
          <m.path
            d="M15 27 l8 8 l15 -17"
            fill="none"
            stroke="var(--color-leaf-ink)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.15, duration: 0.45, ease: "easeOut" }}
          />
        </m.svg>
        {!reduced &&
          pieces.map((p, i) => (
            <m.span
              key={i}
              className="absolute top-1/2 left-1/2 block h-2 w-1.5 rounded-[1px]"
              style={{ backgroundColor: p.color }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
              animate={{ x: p.x, y: p.y + 24, opacity: 0, rotate: p.r + 180, scale: 1 }}
              transition={{ duration: 1.1, delay: 0.25, ease: "easeOut" }}
            />
          ))}
      </div>
    </MotionRoot>
  );
}

export default function BookingForm() {
  const reduced = usePrefersReducedMotion();
  const nowMs = useSyncExternalStore(subscribeNever, getClientNow, getServerNow);
  const now = useMemo(() => (nowMs === null ? null : new Date(nowMs)), [nowMs]);
  const today = now ? istDateString(now) : undefined;
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  const {
    register: registerField,
    handleSubmit,
    setValue,
    control,
    reset,
    trigger,
    getFieldState,
    setFocus,
    formState: { errors, touchedFields },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
    // Validate when the visitor leaves a field (and on submit), never mid-typing…
    mode: "onBlur",
    reValidateMode: "onBlur",
    // Controller-registered fields (date) register after plain inputs, so RHF's built-in focus
    // would skip ahead to the slot radios; focus the first invalid field in visual order instead.
    shouldFocusError: false,
  });

  /** …but once a field shows an error, re-check on every change so it clears as soon as it's fixed. */
  const register = (name: FieldPath<FormValues>) => {
    const r = registerField(name);
    return {
      ...r,
      onChange: async (event: { target: unknown; type?: unknown }) => {
        const out = await r.onChange(event);
        if (getFieldState(name).error) void trigger(name);
        return out;
      },
    };
  };

  // Pre-fill from the Services dialog / `#book?treatment=<id>`.
  useEffect(
    () =>
      onBookingIntent((id) =>
        setValue("treatment", id, { shouldDirty: true, shouldValidate: true }),
      ),
    [setValue],
  );

  const watched = useWatch({ control });
  const values: FormValues = { ...defaults, ...watched };
  const date = values.date;
  const isToday = !!today && date === today;
  const closedSlot = (index: number) =>
    isToday && now !== null && hasSlotClosed(hours.slots[index], now);
  const isSunday = date !== "" && new Date(`${date}T00:00:00Z`).getUTCDay() === 0;

  // Drop a selected slot that has already closed today.
  useEffect(() => {
    const idx = booking.timeSlots.findIndex((s) => s.id === values.slot);
    if (idx >= 0 && closedSlot(idx)) setValue("slot", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- closedSlot derives from the deps below
  }, [isToday, now, values.slot]);

  useEffect(() => {
    if (result) successRef.current?.focus();
  }, [result]);

  function toRequest(v: FormValues): BookingRequest {
    return {
      name: v.name,
      phone: parsePhone(v.phone)?.display ?? v.phone,
      email: v.email || undefined,
      treatment:
        v.treatment === GENERAL
          ? booking.fields.treatment.notSure
          : (services.find((s) => s.id === v.treatment)?.name ?? v.treatment),
      date: v.date,
      slot: booking.timeSlots.find((s) => s.id === v.slot)?.label ?? v.slot,
      message: v.message || undefined,
    };
  }

  function onInvalid(errs: Partial<Record<keyof FormValues, unknown>>) {
    const first = fieldOrder.find((n) => errs[n]);
    if (first) setFocus(first);
  }

  async function onSubmit(v: FormValues) {
    setSubmitting(true);
    try {
      setResult(await getBookingAdapter()(toRequest(v)));
    } finally {
      setSubmitting(false);
    }
  }

  const mailto = buildMailtoUrl(
    toRequest({ ...defaults, ...values, treatment: values.treatment || GENERAL }),
  );
  const f = booking.fields;
  const errorCount = Object.keys(errors).length;
  // Read the parsed number back once the visitor has left the field, so a foreign number typed
  // without its country code ("415 555 2671" → +91 41555 52671) is caught by the visitor.
  const parsedPhone = touchedFields.phone ? parsePhone(values.phone) : null;

  if (result) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-3xl glass p-8 text-center outline-none sm:p-10"
      >
        <SuccessBurst reduced={reduced} />
        <h3 className="mt-4 font-display text-2xl font-bold text-ink">{booking.success.title}</h3>
        <p className="mx-auto mt-3 max-w-md text-slate-text">
          {result.channel === "remote"
            ? extra.remoteSuccess
            : result.fellBack
              ? extra.remoteFallback
              : booking.success.body}
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {result.channel === "whatsapp" && (
            <Button asChild variant="whatsapp">
              <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                {extra.openWhatsApp}
              </a>
            </Button>
          )}
          <Button
            variant="glass"
            onClick={() => {
              setResult(null);
              reset(defaults);
            }}
          >
            {booking.success.again}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      aria-labelledby={`${booking.id}-heading`}
      className="rounded-3xl glass p-5 sm:p-8"
    >
      {errorCount > 0 && (
        <p
          role="alert"
          className="mb-4 rounded-2xl bg-signal-soft px-4 py-3 text-sm font-semibold text-signal"
        >
          {extra.summaryHeading}
        </p>
      )}
      <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
        <Field id="bk-name" label={f.name.label} error={errors.name} required>
          <input
            id="bk-name"
            type="text"
            autoComplete="name"
            placeholder={f.name.placeholder}
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby="bk-name-error"
            className={inputClass}
            {...register("name")}
          />
        </Field>
        <Field
          id="bk-phone"
          label={f.phone.label}
          error={errors.phone}
          hint={f.phone.hint}
          confirm={
            parsedPhone ? (
              <>
                <Check aria-hidden="true" className="size-4 shrink-0" />
                <span>
                  {f.phone.confirm} <span className="whitespace-nowrap">{parsedPhone.display}</span>
                </span>
              </>
            ) : null
          }
          required
        >
          <input
            id="bk-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={PHONE_MAX_LENGTH}
            placeholder={f.phone.placeholder}
            aria-required="true"
            aria-invalid={!!errors.phone}
            aria-describedby={`bk-phone-confirm bk-phone-hint bk-phone-error`}
            className={inputClass}
            {...register("phone")}
          />
        </Field>
        <Field id="bk-email" label={f.email.label} error={errors.email}>
          <input
            id="bk-email"
            type="email"
            autoComplete="email"
            placeholder={f.email.placeholder}
            aria-invalid={!!errors.email}
            aria-describedby="bk-email-error"
            className={inputClass}
            {...register("email")}
          />
        </Field>
        <Field id="bk-treatment" label={f.treatment.label} error={errors.treatment} required>
          <select
            id="bk-treatment"
            aria-required="true"
            aria-invalid={!!errors.treatment}
            aria-describedby="bk-treatment-error"
            className={cn(
              inputClass,
              "appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10",
            )}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234a5568' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            }}
            {...register("treatment")}
          >
            <option value="">{f.treatment.placeholder}</option>
            <option value={GENERAL}>{f.treatment.notSure}</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id="bk-date"
          label={f.date.label}
          error={errors.date}
          hint={isSunday ? hours.sundayFallbackLabel : undefined}
          required
        >
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <DatePicker
                id="bk-date"
                triggerRef={field.ref}
                value={field.value}
                onChange={(v) =>
                  setValue("date", v, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  })
                }
                onBlur={field.onBlur}
                min={today ?? istDateString(new Date())}
                max={maxBookingDate(today ?? istDateString(new Date()))}
                invalid={!!errors.date}
                labelledBy="bk-date-label"
                describedBy={`${isSunday ? "bk-date-hint " : ""}bk-date-error`}
                labels={f.date}
                className={inputClass}
              />
            )}
          />
        </Field>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 block text-sm font-semibold text-ink">
            {f.slot.label}
            <span className="sr-only"> ({extra.required})</span>
          </legend>
          <div className="grid gap-2" aria-describedby="bk-slot-error">
            {booking.timeSlots.map((s, i) => {
              const closed = closedSlot(i);
              return (
                <div key={s.id}>
                  <input
                    id={`bk-slot-${s.id}`}
                    type="radio"
                    value={s.id}
                    disabled={closed}
                    className="peer sr-only"
                    {...register("slot")}
                  />
                  <label
                    htmlFor={`bk-slot-${s.id}`}
                    className="flex tap-target cursor-pointer items-center gap-3 rounded-2xl border border-input bg-white/90 px-4 py-2.5 text-sm font-medium text-ink transition-colors peer-checked:border-brand-blue-700 peer-checked:bg-pearl peer-checked:ring-2 peer-checked:ring-brand-blue-700/30 peer-focus-visible:ring-[3px] peer-focus-visible:ring-brand-blue/40 peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-5 shrink-0 place-items-center rounded-full border border-brand-blue-700/50 bg-white"
                    >
                      <Check
                        className={cn(
                          "size-3 text-brand-blue-700",
                          values.slot !== s.id && "invisible",
                        )}
                      />
                    </span>
                    <span>
                      {s.label}
                      {closed && (
                        <span className="block text-xs text-slate-text">{extra.closedToday}</span>
                      )}
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
          <p
            id="bk-slot-error"
            aria-live="polite"
            className="min-h-5 pt-1 text-sm font-medium text-signal"
          >
            {errors.slot?.message}
          </p>
        </fieldset>
        <div className="sm:col-span-2">
          <Field id="bk-message" label={f.message.label} error={errors.message}>
            <textarea
              id="bk-message"
              rows={3}
              maxLength={500}
              placeholder={f.message.placeholder}
              aria-invalid={!!errors.message}
              aria-describedby="bk-message-error"
              className={cn(inputClass, "h-auto min-h-24 resize-y py-3")}
              {...register("message")}
            />
          </Field>
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="submit"
          variant="brand"
          size="lg"
          disabled={submitting}
          className="sm:min-w-56"
        >
          <MessageCircle aria-hidden="true" />
          {submitting ? booking.submitting : booking.submit}
        </Button>
        <a
          href={mailto}
          className="inline-flex tap-target items-center gap-2 rounded-full px-3 text-sm font-semibold text-brand-blue-700 underline-offset-4 hover:underline"
        >
          <Mail className="size-4" aria-hidden="true" />
          {booking.emailFallback}
        </a>
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm text-slate-text">
        <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {booking.privacyNote}
      </p>
    </form>
  );
}
