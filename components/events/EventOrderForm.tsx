'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { clsx } from 'clsx'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRightIcon, CheckIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AgreementFields, Checkbox, ContactSection, FormError, FormSection } from '@/components/advertise/FormParts'
import { SubmitError, applyServerIssues, submitOrder, useSessionDraft } from '@/components/advertise/submit'
import { agreementSchema, contactSchema, formatUsd, formatVnd, usdToVnd } from '@/lib/advertise'
import { EMPTY_EVENT, checkEventDates, eventPassSchema, eventPromiseSchema, eventSchema } from '@/lib/event-form'
import {
  EVENT_DATE_PRICE_USD, EVENT_MAX_DAYS_AHEAD, EVENT_PASS_MONTHS, EVENT_PASS_PRICE_USD, EVENT_PASS_USES,
  EVENT_REVIEW_TIME, dateCount,
} from '@/lib/events'
import { EventFields, EventPreview } from './EventFields'
import { useNow } from './useNow'

export type EventPlan = 'date' | 'pass'

const orderSchema = z.object({
  data: eventSchema, promise: eventPromiseSchema, contact: contactSchema, agreement: agreementSchema,
})
type OrderIn = z.input<typeof orderSchema>
type OrderOut = z.output<typeof orderSchema>

const passSchema = z.object({ data: eventPassSchema, contact: contactSchema, agreement: agreementSchema })
type PassIn = z.input<typeof passSchema>
type PassOut = z.output<typeof passSchema>

const EMPTY_CONTACT = { contact_name: '', contact_email: '', contact_phone: '' }
const FIX_FIELDS = 'Some fields need attention. See the messages in red.'

export function EventOrderForm({ initialPlan, renderedAt }: { initialPlan: EventPlan; renderedAt: number }) {
  const [plan, setPlan] = useState<EventPlan>(initialPlan)
  const perUse = (EVENT_PASS_PRICE_USD / EVENT_PASS_USES).toFixed(2)
  const plans = [
    {
      id: 'date' as const, name: 'Pay per date', usd: EVENT_DATE_PRICE_USD,
      text: 'For one date. Repeat events pay for each date.',
    },
    {
      id: 'pass' as const, name: 'Year pass', usd: EVENT_PASS_PRICE_USD,
      text: `${EVENT_PASS_USES} dates in ${EVENT_PASS_MONTHS} months. That is $${perUse} each if you use them all.`,
    },
  ]
  return (
    <div>
      <fieldset>
        <legend className="mb-3.5 text-[22px] font-extrabold text-[#0E1E2B]">Choose how to pay</legend>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:max-w-[732px]">
          {plans.map((p) => {
            const on = plan === p.id
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => setPlan(p.id)}
                className={clsx(
                  'rounded-[18px] border-2 p-5 text-left text-[#0E1E2B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]',
                  on ? 'border-[#0F6E56] bg-[#E1F5EE]' : 'border-[#E7E4DC] bg-white hover:border-[#0E1E2B]/35'
                )}
              >
                <span className="flex justify-between text-base font-bold">
                  {p.name}
                  {on && <span className="inline-flex items-center gap-1 text-[#0F6E56]"><CheckIcon size={16} /> Selected</span>}
                </span>
                <span className="mt-2.5 block text-[40px] font-extrabold leading-none tracking-[-0.03em]">{formatUsd(p.usd)}</span>
                <span className="mt-2 block text-sm text-[#4E5D68]">{formatVnd(usdToVnd(p.usd))}</span>
                <span className="mt-3 block text-[15px] leading-snug">{p.text}</span>
              </button>
            )
          })}
        </div>
      </fieldset>
      {/* Both stay mounted, so changing your mind loses nothing you typed. */}
      <div hidden={plan !== 'date'}><SingleForm renderedAt={renderedAt} /></div>
      <div hidden={plan !== 'pass'}><PassForm /></div>
    </div>
  )
}

function TotalCard({ label, usd, children, submitting, error }: {
  label: string
  usd: number
  children?: React.ReactNode
  submitting: boolean
  error: string | null
}) {
  return (
    <div className="rounded-[18px] border border-[#E7E4DC] bg-white p-5">
      <p className="flex justify-between gap-3 font-bold text-[#0E1E2B]" aria-live="polite"><span>{label}</span><span>{formatUsd(usd)}</span></p>
      <p className="mt-1 mb-4 text-sm text-[#4E5D68]">{formatVnd(usdToVnd(usd))} by bank transfer, no VAT added</p>
      {error && <div className="mb-4"><FormError message={error} /></div>}
      <Button type="submit" size="lg" block loading={submitting}>
        Continue to payment <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
      </Button>
      <p className="mt-3 text-sm text-[#4E5D68]">{children}</p>
    </div>
  )
}

const COLUMNS = 'mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-11 relative'

function SingleForm({ renderedAt }: { renderedAt: number }) {
  const router = useRouter()
  const now = useNow(renderedAt)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const form = useForm<OrderIn, unknown, OrderOut>({
    resolver: zodResolver(orderSchema) as Resolver<OrderIn, unknown, OrderOut>,
    defaultValues: { data: EMPTY_EVENT, contact: EMPTY_CONTACT, agreement: { hp: '' } },
  })
  const { register, handleSubmit, control, formState: { errors } } = form
  useSessionDraft('advertise-event-draft', form)
  const count = Math.max(1, useWatch({ control, name: 'data.dates' })?.length ?? 1)

  async function onSubmit(values: OrderOut) {
    const problem = checkEventDates(values.data, now, { isNew: true })
    if (problem) {
      form.setError('data.dates', { message: problem })
      setError(problem)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const id = await submitOrder('event', values)
      sessionStorage.removeItem('advertise-event-draft')
      router.push(`/advertise/order/${id}`)
    } catch (err) {
      if (err instanceof SubmitError) applyServerIssues(form, err.issues)
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, () => setError(FIX_FIELDS))} noValidate className={COLUMNS}>
      <div className="min-w-0 space-y-6">
        <FormSection step={1} title="Your event" hint="Write in English: the readers are foreigners.">
          <EventFields
            form={form}
            now={now}
            dateNote={`Each date costs ${formatUsd(EVENT_DATE_PRICE_USD)}. All dates share one event page. Up to ${EVENT_MAX_DAYS_AHEAD} days ahead.`}
          />
        </FormSection>
        <ContactSection step={2} register={register} errors={errors} />
        <div className="space-y-4 rounded-[22px] border border-[#E7E4DC] bg-white p-5 sm:p-7">
          <EventPromises form={form} />
          <AgreementFields register={register} errors={errors} />
        </div>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-24">
        <EventPreview form={form} />
        <TotalCard label={dateCount(count)} usd={EVENT_DATE_PRICE_USD * count} submitting={submitting} error={error}>
          We check and publish within {EVENT_REVIEW_TIME} of payment. Not approved? You get the full amount back.
        </TotalCard>
      </aside>
    </form>
  )
}

/** The two promises every host makes, on the order form and on the pass page. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- shared by two form shapes
export function EventPromises({ form }: { form: any }) {
  const e = form.formState.errors.promise ?? {}
  return (
    <>
      <Checkbox
        label="This event is open to foreigners, the details are correct, and I may use the images."
        error={e.details_ok?.message}
        {...form.register('promise.details_ok')}
      />
      <Checkbox
        label="I am responsible for any permit or notice this event needs."
        error={e.permits_ok?.message}
        {...form.register('promise.permits_ok')}
      />
    </>
  )
}

function PassForm() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const form = useForm<PassIn, unknown, PassOut>({
    resolver: zodResolver(passSchema) as Resolver<PassIn, unknown, PassOut>,
    defaultValues: { data: { host_name: '' }, contact: EMPTY_CONTACT, agreement: { hp: '' } },
  })
  const { register, handleSubmit, formState: { errors } } = form

  async function onSubmit(values: PassOut) {
    setSubmitting(true)
    setError(null)
    try {
      const id = await submitOrder('event_pass', values)
      router.push(`/advertise/order/${id}`)
    } catch (err) {
      if (err instanceof SubmitError) applyServerIssues(form, err.issues)
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, () => setError(FIX_FIELDS))} noValidate className={COLUMNS}>
      <div className="min-w-0 space-y-6">
        <FormSection step={1} title="Who is hosting?" hint="You add the events after paying, from a private page we email you.">
          <Input label="Host name" required placeholder="Your venue, club or company" error={errors.data?.host_name?.message} {...register('data.host_name')} />
        </FormSection>
        <ContactSection step={2} register={register} errors={errors} />
        <div className="space-y-4 rounded-[22px] border border-[#E7E4DC] bg-white p-5 sm:p-7">
          <AgreementFields register={register} errors={errors} />
        </div>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-24">
        <TotalCard label="Year pass" usd={EVENT_PASS_PRICE_USD} submitting={submitting} error={error}>
          The {EVENT_PASS_MONTHS} months start when we confirm your payment. Dates you do not use by then expire. If we do
          not approve an event, you get its dates back.
        </TotalCard>
      </aside>
    </form>
  )
}
