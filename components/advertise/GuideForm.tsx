'use client'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { JSONContent } from '@tiptap/react'
import { ArrowRightIcon, PlusIcon, TrashIcon } from '@/components/icons'
import { Input, Textarea, fieldClass } from '@/components/ui/Input'
import { Button, IconButton } from '@/components/ui/Button'
import {
  GUIDE_CATEGORIES, GUIDE_MAX_IMAGES, GUIDE_MAX_LINKS, GUIDE_MAX_WORDS, GUIDE_MIN_WORDS,
  agreementSchema, contactSchema, guideSchema, formatUsd, type AdvertisePackage,
} from '@/lib/advertise'
import {
  AgreementFields, CharCount, Checkbox, ContactSection, FieldError, FieldLabel, FormError, FormSection,
  PromoNote, Select, SubmitPanel,
} from './FormParts'
import { ImageUploader } from './ImageUploader'
import { GuideEditor, docStats } from './GuideEditor'
import { SubmitError, applyServerIssues, submitOrder, useSessionDraft } from './submit'

const formSchema = z.object({ data: guideSchema, contact: contactSchema, agreement: agreementSchema })
type FormIn = z.input<typeof formSchema>
type FormOut = z.output<typeof formSchema>

const DRAFT_KEY = 'advertise-guide-draft'

/** A single photo held in a string field, through the multi-photo uploader. */
function SinglePhoto({ value, onChange, error }: { value?: string; onChange: (v: string) => void; error?: string }) {
  return <ImageUploader value={value ? [value] : []} onChange={(urls) => onChange(urls[0] ?? '')} max={1} error={error} />
}

export function GuideForm({ pkg }: { pkg: AdvertisePackage }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Remounts the editor with restored content when a draft is loaded.
  const [editorSeed, setEditorSeed] = useState<{ key: number; doc?: JSONContent }>({ key: 0 })

  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      data: {
        title: '', excerpt: '', content_json: {}, cover_image: '',
        author_name: '', author_title: '', author_bio: '', author_avatar_url: '',
        business_name: '', business_url: '', key_takeaways: [], faqs: [],
      },
      contact: { contact_name: '', contact_email: '', contact_phone: '' },
      agreement: { hp: '' },
    },
  })
  const { register, control, handleSubmit, setValue, setError: setFieldError, formState: { errors }, watch } = form

  const onRestore = useCallback((values: FormIn) => {
    const doc = values.data?.content_json as JSONContent | undefined
    if (doc && Object.keys(doc).length) setEditorSeed((s) => ({ key: s.key + 1, doc }))
  }, [])
  useSessionDraft(DRAFT_KEY, form, onRestore)

  const faqs = useFieldArray({ control, name: 'data.faqs' })
  const e = errors.data ?? {}
  const excerptLen = watch('data.excerpt')?.length ?? 0

  async function onSubmit(values: FormOut) {
    const stats = docStats(values.data.content_json as JSONContent)
    const problem =
      stats.words < GUIDE_MIN_WORDS ? `The article has ${stats.words} words — the minimum is ${GUIDE_MIN_WORDS}.`
      : stats.words > GUIDE_MAX_WORDS ? `The article has ${stats.words} words — the maximum is ${GUIDE_MAX_WORDS}.`
      : stats.links > GUIDE_MAX_LINKS ? `Use at most ${GUIDE_MAX_LINKS} links in the article.`
      : stats.images > GUIDE_MAX_IMAGES ? `Use at most ${GUIDE_MAX_IMAGES} images in the article.`
      : null
    if (problem) {
      setFieldError('data.content_json', { message: problem })
      setError(problem)
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const id = await submitOrder('guide', { ...values, quoted_usd: pkg.priceUsd })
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
      <FormSection step={1} title="The article" hint="In English. Useful advice first — the business can be mentioned, but it is not an advert.">
        <Input
          label="Title"
          required
          maxLength={90}
          placeholder="e.g. How dental check-ups work in Da Nang, and what they cost"
          error={e.title?.message}
          {...register('data.title')}
        />
        <Select
          label="Section"
          required
          placeholder="Choose a section"
          options={GUIDE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          error={e.category?.message && 'Choose a section'}
          {...register('data.category')}
        />
        <div>
          <Textarea
            label="Summary (shown under the title and in search results)"
            rows={3}
            maxLength={220}
            error={e.excerpt?.message}
            {...register('data.excerpt')}
          />
          <CharCount value={excerptLen} max={220} />
        </div>
        <div>
          <FieldLabel required hint="Wide photo (landscape), used when the guide is shared.">Cover photo</FieldLabel>
          <Controller
            control={control}
            name="data.cover_image"
            render={({ field }) => <SinglePhoto value={field.value} onChange={field.onChange} error={e.cover_image?.message} />}
          />
        </div>
        <div>
          <FieldLabel
            required
            hint={`${GUIDE_MIN_WORDS}–${GUIDE_MAX_WORDS.toLocaleString('en-US')} words, up to ${GUIDE_MAX_LINKS} links and ${GUIDE_MAX_IMAGES} images. Pasting from Word or Google Docs keeps headings and lists.`}
          >
            Article
          </FieldLabel>
          <GuideEditor
            key={editorSeed.key}
            initialContent={editorSeed.doc}
            onChange={(doc) => setValue('data.content_json', doc as Record<string, unknown>, { shouldDirty: true })}
            error={typeof e.content_json?.message === 'string' ? e.content_json.message : undefined}
          />
        </div>
      </FormSection>

      <FormSection step={2} title="Author & business" hint="Shown on the guide. Readers trust a real name and role.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Author name" required error={e.author_name?.message} {...register('data.author_name')} />
          <Input label="Role" required placeholder="e.g. Head dentist" error={e.author_title?.message} {...register('data.author_title')} />
        </div>
        <Textarea
          label="Short bio"
          rows={3}
          maxLength={400}
          placeholder="Experience that makes the author worth listening to on this topic."
          error={e.author_bio?.message}
          {...register('data.author_bio')}
        />
        <div>
          <FieldLabel hint="Optional, a clear face photo.">Author photo</FieldLabel>
          <Controller
            control={control}
            name="data.author_avatar_url"
            render={({ field }) => <SinglePhoto value={field.value} onChange={field.onChange} error={e.author_avatar_url?.message} />}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Business name" required error={e.business_name?.message} {...register('data.business_name')} />
          <Input label="Business website" required placeholder="https://…" error={e.business_url?.message} {...register('data.business_url')} />
        </div>
      </FormSection>

      <FormSection step={3} title="Extras (optional)" hint="Key takeaways appear in a box at the top; FAQs at the bottom.">
        <div>
          <FieldLabel hint="Up to 5 one-line points.">Key takeaways</FieldLabel>
          <Controller
            control={control}
            name="data.key_takeaways"
            render={({ field }) => {
              const items = field.value ?? []
              return (
                <div className="space-y-2">
                  {items.map((t, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        value={t}
                        maxLength={160}
                        aria-label={`Takeaway ${i + 1}`}
                        onChange={(ev) => field.onChange(items.map((x, idx) => (idx === i ? ev.target.value : x)))}
                        className={fieldClass(false, 'h-11 flex-1')}
                      />
                      <IconButton label={`Remove takeaway ${i + 1}`} variant="quiet" onClick={() => field.onChange(items.filter((_, idx) => idx !== i))}>
                        <TrashIcon />
                      </IconButton>
                    </div>
                  ))}
                  {items.length < 5 && (
                    <Button type="button" variant="secondary" size="sm" onClick={() => field.onChange([...items, ''])}>
                      <PlusIcon /> Add takeaway
                    </Button>
                  )}
                  <FieldError message={e.key_takeaways?.message || (Array.isArray(e.key_takeaways) ? 'Each takeaway needs at least 5 characters' : undefined)} />
                </div>
              )
            }}
          />
        </div>
        <div>
          <FieldLabel hint="Up to 6 questions readers actually ask.">FAQs</FieldLabel>
          <div className="space-y-3">
            {faqs.fields.map((f, i) => (
              <div key={f.id} className="rounded-2xl border border-[#E7E4DC] bg-[#FBFAF6] p-3 sm:p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input placeholder="Question" aria-label={`Question ${i + 1}`} maxLength={200} {...register(`data.faqs.${i}.q`)}
                    className={fieldClass(!!e.faqs?.[i]?.q, 'h-11 flex-1')} />
                  <IconButton label={`Remove question ${i + 1}`} variant="quiet" onClick={() => faqs.remove(i)}>
                    <TrashIcon />
                  </IconButton>
                </div>
                <textarea placeholder="Answer" aria-label={`Answer ${i + 1}`} rows={3} maxLength={800} {...register(`data.faqs.${i}.a`)}
                  className={fieldClass(!!e.faqs?.[i]?.a, 'py-2.5 leading-relaxed resize-y')} />
                <FieldError message={e.faqs?.[i] ? 'Question and answer need at least 5 characters each' : undefined} />
              </div>
            ))}
            {faqs.fields.length < 6 && (
              <Button type="button" variant="secondary" size="sm" onClick={() => faqs.append({ q: '', a: '' })}>
                <PlusIcon /> Add question
              </Button>
            )}
          </div>
        </div>
      </FormSection>

      <ContactSection step={4} register={register} errors={errors} />

      <SubmitPanel>
        <Checkbox
          label="The article is my own work and has not been published anywhere else."
          error={e.original_content?.message}
          {...register('data.original_content')}
        />
        <Checkbox
          label="I agree it is labelled “Sponsored” and its links are marked as sponsored."
          error={e.sponsored_label?.message}
          {...register('data.sponsored_label')}
        />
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
