'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input, Textarea } from '@/components/ui/Input'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { AMENITIES, CATEGORIES, DISTRICTS, PAYMENT_LABELS, PaymentMethod } from '@/types/directory'
import {
  LISTING_MAX_IMAGES, PACKAGES, agreementSchema, contactSchema, listingSchema, formatUsd,
} from '@/lib/advertise'
import {
  AgreementFields, Checkbox, ContactSection, FieldError, FieldLabel, FormSection, Select,
} from './FormParts'
import { ImageUploader } from './ImageUploader'
import { SubmitError, applyServerIssues, submitOrder, useSessionDraft } from './submit'

const formSchema = z.object({ data: listingSchema, contact: contactSchema, agreement: agreementSchema })
type FormIn = z.input<typeof formSchema>
type FormOut = z.output<typeof formSchema>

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

export function ListingForm() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tagDraft, setTagDraft] = useState('')

  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      data: {
        name: '', short_description: '', description: '', address: '', maps_url: '', hours: '',
        phone: '', zalo: '', website: '', facebook: '', email: '',
        english_level: '', payment_methods: [], amenities: [], good_for: [], images: [],
      },
      contact: { contact_name: '', contact_email: '', contact_phone: '' },
      agreement: { hp: '' },
    },
  })
  const { register, control, handleSubmit, formState: { errors }, watch } = form
  useSessionDraft(DRAFT_KEY, form)

  const shortLen = watch('data.short_description')?.length ?? 0
  const e = errors.data ?? {}

  async function onSubmit(values: FormOut) {
    setSubmitting(true)
    setError(null)
    try {
      const id = await submitOrder('listing', values)
      sessionStorage.removeItem(DRAFT_KEY)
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
          <p className="text-xs text-gray-400 mt-1 text-right">{shortLen}/160</p>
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
                  <Chip key={a.key} label={a.label} selected={field.value?.includes(a.key)} className="!text-xs !px-3 !py-1.5"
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
                  <div className="flex flex-wrap gap-2 mb-2">
                    {tags.map((t) => (
                      <span key={t} className="text-xs bg-[#E1F5EE] text-[#085041] border border-[#5DCAA5] rounded-full pl-3 pr-1 py-1 flex items-center gap-1">
                        {t}
                        <button type="button" onClick={() => field.onChange(tags.filter((x) => x !== t))}
                          className="w-4 h-4 rounded-full hover:bg-white/70 text-[#085041]" aria-label={`Remove ${t}`}>×</button>
                      </span>
                    ))}
                  </div>
                  {tags.length < 5 && (
                    <div className="flex gap-2">
                      <input
                        value={tagDraft}
                        onChange={(ev) => setTagDraft(ev.target.value)}
                        onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); add() } }}
                        maxLength={30}
                        placeholder="Add a tag"
                        className="border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] flex-1"
                      />
                      <Button type="button" variant="secondary" size="sm" onClick={add}>Add</Button>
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

      <div className="space-y-4">
        <AgreementFields register={register} errors={errors} />
        {error && <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">{error}</p>}
        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Sending…' : `Continue to payment — ${formatUsd(PACKAGES.listing.priceUsd)}`}
        </Button>
      </div>
    </form>
  )
}
