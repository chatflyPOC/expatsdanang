'use client'
import { Controller, useWatch } from 'react-hook-form'
import { PlusIcon, TrashIcon } from '@/components/icons'
import { Input, Textarea, fieldClass, labelClass } from '@/components/ui/Input'
import { Button, IconButton } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { CharCount, Checkbox, FieldError, FieldLabel, Select } from '@/components/advertise/FormParts'
import { ImageUploader } from '@/components/advertise/ImageUploader'
import { DISTRICTS } from '@/types/directory'
import {
  DAY, EVENT_CATEGORIES, EVENT_LANGUAGES, EVENT_MAX_DATES, EVENT_MAX_DAYS_AHEAD, EVENT_MIN_LEAD_HOURS,
  EVENT_TITLE_MAX, HOUR, addDays, formatDayShort, formatEventPrice, isEventCategory, vnDay,
} from '@/lib/events'
import { Poster } from './EventBits'

/** The useForm() result of any form holding the event under `data`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- three form shapes share it, and react-hook-form's types are invariant
type AnyForm = any

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

function DatesField({ form, now, lockCount, note, anyDate }: {
  form: AnyForm
  now: number
  lockCount?: boolean
  note?: string
  anyDate?: boolean
}) {
  const min = anyDate ? undefined : vnDay(now + (lockCount ? 0 : EVENT_MIN_LEAD_HOURS * HOUR))
  const max = anyDate ? undefined : vnDay(now + EVENT_MAX_DAYS_AHEAD * DAY)
  return (
    <Controller
      control={form.control}
      name="data.dates"
      render={({ field, fieldState }) => {
        const dates: string[] = field.value ?? []
        const last = dates[dates.length - 1]
        const set = (next: string[]) => {
          field.onChange(next)
          if (fieldState.error) form.clearErrors('data.dates')
        }
        // zod reports "date 2 is empty" on the item and "two are the same" on the list.
        const error = fieldState.error as unknown as { message?: string } | { message?: string }[] | undefined
        const message = Array.isArray(error) ? error.find((e) => e)?.message : error?.message
        return (
          <fieldset>
            <legend className={labelClass}>
              {dates.length > 1 ? 'Dates' : 'Date'}<span className="text-[#B42318]" aria-hidden="true"> *</span>
            </legend>
            {note && <p className="mt-0.5 text-[13px] text-[#5B6B76]">{note}</p>}
            <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {dates.map((d, i) => (
                // The position is the date's identity: it stays put while it is edited.
                <li key={i} className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={d}
                    min={min}
                    max={max}
                    aria-label={`Date ${i + 1}`}
                    aria-invalid={message ? true : undefined}
                    onChange={(e) => set(dates.map((x, j) => (j === i ? e.target.value : x)))}
                    onBlur={field.onBlur}
                    className={fieldClass(!!message, 'h-11')}
                  />
                  {!lockCount && dates.length > 1 && (
                    <IconButton label={`Remove date ${i + 1}`} variant="quiet" onClick={() => set(dates.filter((_, j) => j !== i))}>
                      <TrashIcon />
                    </IconButton>
                  )}
                </li>
              ))}
            </ul>
            {!lockCount && dates.length < EVENT_MAX_DATES && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-2.5"
                onClick={() => set([...dates, DAY_RE.test(last ?? '') ? addDays(last, 7) : ''])}
              >
                <PlusIcon /> Add another date
              </Button>
            )}
            <FieldError message={message} />
          </fieldset>
        )
      }}
    />
  )
}

export function EventFields({ form, now, dateNote, lockDates, editorial, anyDate }: {
  form: AnyForm
  now: number
  dateNote?: string
  /** Editing a paid event: its dates can move, not grow or shrink. */
  lockDates?: boolean
  /** An event the team adds itself: it needs a source link, and no contact. */
  editorial?: boolean
  /** The admin is not held to the lead time or the 90 days. */
  anyDate?: boolean
}) {
  const { register, control, formState } = form
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = (formState.errors.data ?? {}) as Record<string, any>
  const [title, start, end] = useWatch({ control, name: ['data.title', 'data.start_time', 'data.end_time'] }) as string[]

  return (
    <div className="space-y-5">
      <div>
        <Input label="Event name" required maxLength={EVENT_TITLE_MAX} placeholder="e.g. Around the world potluck" error={e.title?.message} {...register('data.title')} />
        <CharCount value={title?.length ?? 0} max={EVENT_TITLE_MAX} />
      </div>

      <div>
        <FieldLabel required>Type</FieldLabel>
        <Controller
          control={control}
          name="data.category"
          render={({ field }) => (
            <div role="group" aria-label="Type" className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((c) => (
                <Chip key={c.slug} label={c.label} selected={field.value === c.slug} onClick={() => field.onChange(c.slug)} />
              ))}
            </div>
          )}
        />
        <FieldError message={e.category?.message} />
      </div>

      <DatesField form={form} now={now} lockCount={lockDates} note={dateNote} anyDate={anyDate} />

      <div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Starts" type="time" required error={e.start_time?.message} {...register('data.start_time')} />
          <Input label="Ends" type="time" required error={e.end_time?.message} {...register('data.end_time')} />
        </div>
        {start && end && end < start && end <= '08:00' && (
          <p className="mt-1.5 text-[13px] text-[#5B6B76]">Ends at {end} the next morning.</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Venue" required placeholder="e.g. Garden House" error={e.venue?.message} {...register('data.venue')} />
        <Select
          label="Area"
          required
          placeholder="Choose an area"
          options={DISTRICTS.map((d) => ({ value: d.value, label: d.label }))}
          error={e.district?.message}
          {...register('data.district')}
        />
      </div>
      <Input label="Google Maps link" required placeholder="https://maps.app.goo.gl/…" error={e.maps_url?.message} {...register('data.maps_url')} />

      <div>
        <FieldLabel required>Price per person</FieldLabel>
        <Controller
          control={control}
          name="data.price_vnd"
          render={({ field }) => (
            <div className="flex flex-wrap items-center gap-2">
              <Chip label="Free" selected={field.value === 0} onClick={() => field.onChange(0)} />
              <Chip label="Paid" selected={field.value !== 0} onClick={() => { if (field.value === 0) field.onChange(null) }} />
              {field.value !== 0 && (
                <span className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Price in VND"
                    placeholder="150,000"
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={typeof field.value === 'number' ? field.value.toLocaleString('en-US') : ''}
                    onChange={(ev) => {
                      const digits = ev.target.value.replace(/\D/g, '').slice(0, 9)
                      // An emptied box stays "Paid" with no price yet; 0 would flip it to Free.
                      field.onChange(Number(digits) > 0 ? Number(digits) : null)
                    }}
                    className={fieldClass(!!e.price_vnd, 'h-11 !w-36 tabular-nums')}
                  />
                  <span className="text-sm font-semibold text-[#3E4E59]">VND</span>
                </span>
              )}
            </div>
          )}
        />
        <FieldError message={e.price_vnd?.message} />
      </div>
      <Input label="Price note (optional)" maxLength={80} placeholder="e.g. Includes one drink" error={e.price_note?.message} {...register('data.price_note')} />

      <div>
        <FieldLabel required>Languages spoken</FieldLabel>
        <Controller
          control={control}
          name="data.languages"
          render={({ field }) => {
            const picked: string[] = field.value ?? []
            return (
              <div role="group" aria-label="Languages spoken" className="flex flex-wrap gap-2">
                {EVENT_LANGUAGES.map((l) => (
                  <Chip key={l} size="sm" label={l} selected={picked.includes(l)}
                    onClick={() => field.onChange(EVENT_LANGUAGES.filter((x) => (x === l ? !picked.includes(l) : picked.includes(x))))} />
                ))}
              </div>
            )
          }}
        />
        <FieldError message={e.languages?.message} />
      </div>
      <Checkbox label="Easy to join alone: someone welcomes newcomers." {...register('data.solo_friendly')} />

      <Textarea
        label="What happens there, in English"
        required
        rows={5}
        maxLength={1500}
        placeholder="What people do, who it suits, what to bring…"
        error={e.description?.message}
        {...register('data.description')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Host name shown on the page" required error={e.host_name?.message} {...register('data.host_name')} />
        <Input
          label={editorial ? 'WhatsApp number or booking link (optional)' : 'WhatsApp number or booking link'}
          required={!editorial}
          placeholder="+84 … or https://…"
          error={e.contact?.message}
          {...register('data.contact')}
        />
      </div>
      {editorial && (
        <Input label="Source link" required placeholder="https:// where the information came from" error={e.source_url?.message} {...register('data.source_url')} />
      )}

      <div>
        <FieldLabel hint="No artwork? We draw one from the event type, as in the preview.">Poster (optional)</FieldLabel>
        <Controller
          control={control}
          name="data.poster_url"
          render={({ field }) => (
            <ImageUploader value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? '')} max={1} error={e.poster_url?.message} />
          )}
        />
      </div>
    </div>
  )
}

/** The event's card as it will look in the calendar, live from the form. */
export function EventPreview({ form }: { form: AnyForm }) {
  const d = useWatch({ control: form.control, name: 'data' }) ?? {}
  const first = [...(d.dates ?? [])].filter((x: string) => DAY_RE.test(x)).sort()[0]
  const area = DISTRICTS.find((x) => x.value === d.district)?.label
  return (
    <div>
      <p className="mb-3 text-base font-bold text-[#0E1E2B]">How expats will see it</p>
      <div className="mx-auto max-w-[360px]">
        <Poster
          category={isEventCategory(d.category) ? d.category : 'social'}
          title={d.title || 'Your event name'}
          when={first ? formatDayShort(first) : 'Date'}
          price={typeof d.price_vnd === 'number' ? formatEventPrice(d.price_vnd) : 'Price'}
          time={d.start_time && d.end_time ? `${d.start_time} – ${d.end_time}` : 'Time'}
          place={[d.venue || 'Venue', area].filter(Boolean).join(', ')}
          posterUrl={d.poster_url || null}
          big
          sizes="360px"
        />
      </div>
    </div>
  )
}
