'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRightIcon, CloseIcon, PenIcon } from '@/components/icons'
import { Input, Textarea, fieldClass } from '@/components/ui/Input'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { AMENITIES, CATEGORIES, DISTRICTS, PAYMENT_LABELS, PaymentMethod } from '@/types/directory'
import {
  LISTING_MAX_IMAGES, agreementSchema, contactSchema, listingSchema, formatUsd, type AdvertisePackage,
} from '@/lib/advertise'
import {
  AgreementFields, CharCount, Checkbox, ContactSection, FieldError, FieldLabel, FormError, FormSection,
  PromoNote, Select, SubmitPanel,
} from './FormParts'
import { ImageUploader } from './ImageUploader'
import { SubmitError, applyServerIssues, submitOrder, useSessionDraft } from './submit'
import type { ListingDraftData } from '@/lib/listing-drafts'

const formSchema = z.object({
  data: listingSchema,
  contact: contactSchema,
  agreement: agreementSchema,
  draft_checked: z.boolean().optional(),
})
// A form the team prepared asks the business to say it has checked our text:
// it is their listing, and they answer for it.
const draftFormSchema = formSchema.extend({
  draft_checked: z.literal(true, 'Please confirm you have checked the details'),
})
type FormIn = z.input<typeof formSchema>
type FormOut = z.output<typeof formSchema>

export interface ListingFormDraft {
  token: string
  businessName: string
  data: ListingDraftData
}

const ENGLISH_OPTIONS = [
  { value: 'fluent', label: 'Fluent — staff hold a conversation' },
  { value: 'basic', label: 'Basic — prices, simple questions' },
  { value: 'none', label: 'Vietnamese only' },
] as const

const PRICE_OPTIONS = [
  { value: 1, label: '$ — budget' },
  { value: 2, label: '$$ — mid-range' },
  { value: 3, label: '$$$ — premium' },
] as const

const DRAFT_KEY = 'advertise-listing-draft'

function toggle<T>(list: T[] | undefined, item: T): T[] {
  const cur = list ?? []
  return cur.includes(item) ? cur.filter((x) => x !== item) : [...cur, item]
}

export function ListingForm({ pkg, draft }: { pkg: AdvertisePackage; draft?: ListingFormDraft }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tagDraft, setTagDraft] = useState('')

  // A draft gets its own saved-progress slot, so one business's half-finished
  // edits never appear in another business's link.
  const draftKey = draft ? `${DRAFT_KEY}-${draft.token}` : DRAFT_KEY

  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(draft ? draftFormSchema : formSchema) as Resolver<FormIn, unknown, FormOut>,
    defaultValues: {
      data: {
        name: '', short_description: '', description: '', address: '', maps_url: '', hours: '',
        phone: '', zalo: '', website: '', facebook: '', email: '',
        english_level: '', payment_methods: [], amenities: [], good_for: [], images: [],
        ...draft?.data,
      },
      contact: { contact_name: '', contact_email: '', contact_phone: '' },
      agreement: { hp: '' },
    },
  })
  const { register, control, handleSubmit, formState: { errors }, watch } = form
  useSessionDraft(draftKey, form)

  // Tells the admin the link was opened. From the script, not the server
  // render, so link previews in chat apps do not count.
  const reportedOpen = useRef(false)
  useEffect(() => {
    if (!draft || reportedOpen.current) return
    reportedOpen.current = true
    fetch(`/api/advertise/drafts/${draft.token}/opened`, { method: 'POST', keepalive: true }).catch(() => {})
  }, [draft])

  const shortLen = watch('data.short_description')?.length ?? 0
  const e = errors.data ?? {}

  async function onSubmit(values: FormOut) {
    setSubmitting(true)
    setError(null)
    try {
      const { data, contact, agreement } = values
      const id = await submitOrder('listing', { data, contact, agreement, draft_token: draft?.token, quoted_usd: pkg.priceUsd })
      sessionStorage.removeItem(draftKey)
      router.push(`/advertise/order/${id}`)
    } catch (err) {
      if (err instanceof SubmitError) applyServerIssues(form, err.issues)
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => setError('Some fields need attention — see the messages in red.'))}
      className="space-y-6 relative"
      noValidate
    >
      {draft && (
        <div className="flex items-start gap-3.5 rounded-[22px] border border-[#B6E5D4] bg-[#F2FAF6] p-5 sm:p-6">
          <span className="size-10 shrink-0 rounded-xl bg-white border border-[#B6E5D4] text-[#0F6E56] flex items-center justify-center">
            <PenIcon size={20} />
          </span>
          <div className="text-[15px] leading-relaxed text-[#3E4E59]">
            <p className="font-bold text-[#0E1E2B] mb-1">We started this listing for {draft.businessName}</p>
            <p>
              We filled in what we found from public information. Please check every detail and change
              anything that is wrong, then add your photos, address and contact details. Nothing goes live
              until you send it and we have reviewed it.
            </p>
          </div>
        </div>
      )}

      <FormSection step={1} title="Your business" hint="Write in English — the readers are foreigners.">
        <Input label="Business name" required placeholder="e.g. Sunrise Dental Clinic" error={e.name?.message} {...register('data.name')} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            required
            placeholder="Choose a category"
            options={CATEGORIES.map((c) => ({ value: c.slug, label: c.label }))}
            error={e.category?.message && 'Choose a category'}
            {...register('data.category')}
          />
          <Select
            label="Area"
            required
            placeholder="Choose an area"
            options={DISTRICTS.map((d) => ({ value: d.value, label: d.label }))}
            error={e.district?.message && 'Choose an area'}
            {...register('data.district')}
          />
        </div>
        <div>
          <Input
            label="One-line description"
            required
            maxLength={160}
            placeholder="e.g. Family dental clinic with English-speaking dentists and posted prices"
            error={e.short_description?.message}
            {...register('data.short_description')}
          />
          <CharCount value={shortLen} max={160} />
        </div>
        <Textarea
          label="About the business (optional)"
          rows={5}
          maxLength={1500}
          placeholder="What you offer, typical prices, what an expat should know before coming…"
          error={e.description?.message}
          {...register('data.description')}
        />
      </FormSection>

      <FormSection step={2} title="Location & contact" hint="Shown publicly on your listing.">
        <Input label="Street address" required placeholder="123 Ngo Thi Si, My An, Ngu Hanh Son" error={e.address?.message} {...register('data.address')} />
        <Input
          label="Google Maps link"
          required
          placeholder="https://maps.app.goo.gl/…"
          error={e.maps_url?.message}
          {...register('data.maps_url')}
        />
        <Input label="Opening hours" placeholder="e.g. Mon–Sat 8:00–20:00, closed Sunday" error={e.hours?.message} {...register('data.hours')} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Phone" placeholder="+84 …" error={e.phone?.message} {...register('data.phone')} />
          <Input label="Zalo" placeholder="Zalo number" error={e.zalo?.message} {...register('data.zalo')} />
          <Input label="Website" placeholder="https://…" error={e.website?.message} {...register('data.website')} />
          <Input label="Facebook page" placeholder="https://facebook.com/…" error={e.facebook?.message} {...register('data.facebook')} />
        </div>
        <Input label="Public email" type="email" placeholder="hello@business.com" error={e.email?.message} {...register('data.email')} />
      </FormSection>

      <FormSection
        step={3}
        title="What expats want to know"
        hint="Shown on the listing as information provided by the business."
      >
        <div>
          <FieldLabel>English level of staff</FieldLabel>
          <Controller
            control={control}
            name="data.english_level"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {ENGLISH_OPTIONS.map((o) => (
                  <Chip key={o.value} label={o.label} selected={field.value === o.value}
                    onClick={() => field.onChange(field.value === o.value ? '' : o.value)} />
                ))}
              </div>
            )}
          />
        </div>
        <div>
          <FieldLabel>Price level</FieldLabel>
          <Controller
            control={control}
            name="data.price_level"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {PRICE_OPTIONS.map((o) => (
                  <Chip key={o.value} label={o.label} selected={field.value === o.value}
                    onClick={() => field.onChange(field.value === o.value ? undefined : o.value)} />
                ))}
              </div>
            )}
          />
        </div>
        <div>
          <FieldLabel>Payment accepted</FieldLabel>
          <Controller
            control={control}
            name="data.payment_methods"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((m) => (
                  <Chip key={m} label={PAYMENT_LABELS[m]} selected={field.value?.includes(m)}
                    onClick={() => field.onChange(toggle(field.value, m))} />
                ))}
              </div>
            )}
          />
        </div>
        <div>
          <FieldLabel hint="Tick only what is true every day.">Features</FieldLabel>
          <Controller
            control={control}
            name="data.amenities"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((a) => (
                  <Chip key={a.key} label={a.label} selected={field.value?.includes(a.key)} size="sm"
                    onClick={() => field.onChange(toggle(field.value, a.key))} />
                ))}
              </div>
            )}
          />
        </div>
        <div>
          <FieldLabel hint="Up to 5 short tags, e.g. “Teeth whitening”, “Day passes”.">Good for</FieldLabel>
          <Controller
            control={control}
            name="data.good_for"
            render={({ field }) => {
              const tags = field.value ?? []
              const add = () => {
                const t = tagDraft.trim().slice(0, 30)
                if (t && !tags.includes(t) && tags.length < 5) field.onChange([...tags, t])
                setTagDraft('')
              }
              return (
                <div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {tags.map((t) => (
                        <span key={t} className="inline-flex items-center gap-1 h-9 pl-3.5 pr-1 rounded-full bg-[#E1F5EE] border border-[#0F6E56] text-[13px] font-bold text-[#0B4D3C]">
                          {t}
                          <button
                            type="button"
                            onClick={() => field.onChange(tags.filter((x) => x !== t))}
                            className="size-7 rounded-full flex items-center justify-center hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-[#0A3A5C]"
                            aria-label={`Remove ${t}`}
                          >
                            <CloseIcon size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {tags.length < 5 && (
                    <div className="flex gap-2">
                      <input
                        value={tagDraft}
                        onChange={(ev) => setTagDraft(ev.target.value)}
                        onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); add() } }}
                        maxLength={30}
                        placeholder="Add a tag"
                        aria-label="New tag"
                        className={fieldClass(false, 'h-11 flex-1')}
                      />
                      <Button type="button" variant="secondary" onClick={add}>Add</Button>
                    </div>
                  )}
                  <FieldError message={e.good_for?.message} />
                </div>
              )
            }}
          />
        </div>
      </FormSection>

      <FormSection step={4} title="Photos" hint="The first photo is the cover. Shopfront, interior, your team — real photos, no stock images.">
        <Controller
          control={control}
          name="data.images"
          render={({ field }) => (
            <ImageUploader value={field.value ?? []} onChange={field.onChange} max={LISTING_MAX_IMAGES} showCover
              error={e.images?.message} />
          )}
        />
        <Checkbox
          label="These photos are mine, or I have the right to use them."
          error={e.images_rights?.message}
          {...register('data.images_rights')}
        />
      </FormSection>

      <ContactSection step={5} register={register} errors={errors} />

      <SubmitPanel>
        {draft && (
          <Checkbox
            label="I have checked every detail above, corrected anything that was wrong, and the listing is accurate."
            error={errors.draft_checked?.message}
            {...register('draft_checked')}
          />
        )}
        <AgreementFields register={register} errors={errors} />
        <PromoNote pkg={pkg} />
        <FormError message={error} />
        <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
          Continue to payment — {formatUsd(pkg.priceUsd)}
          <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
        </Button>
      </SubmitPanel>
    </form>
  )
}
