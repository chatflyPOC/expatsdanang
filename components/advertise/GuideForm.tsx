'use client'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { JSONContent } from '@tiptap/react'
import { PlusIcon, TrashIcon } from '@/components/icons'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import {
  GUIDE_CATEGORIES, GUIDE_MAX_IMAGES, GUIDE_MAX_LINKS, GUIDE_MAX_WORDS, GUIDE_MIN_WORDS,
  PACKAGES, agreementSchema, contactSchema, guideSchema, formatUsd,
} from '@/lib/advertise'
import {
  AgreementFields, Checkbox, ContactSection, FieldError, FieldLabel, FormSection, Select,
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

export function GuideForm() {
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
      const id = await submitOrder('guide', values)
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
          <p className="text-xs text-gray-400 mt-1 text-right">{excerptLen}/220</p>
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
                    <div key={i} className="flex gap-2">
                      <input
                        value={t}
                        maxLength={160}
                        onChange={(ev) => field.onChange(items.map((x, idx) => (idx === i ? ev.target.value : x)))}
                        className="border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] flex-1"
                      />
                      <button type="button" onClick={() => field.onChange(items.filter((_, idx) => idx !== i))}
                        className="text-gray-400 hover:text-red-500 px-2" aria-label="Remove takeaway"><TrashIcon size={15} /></button>
                    </div>
                  ))}
                  {items.length < 5 && (
                    <Button type="button" variant="secondary" size="sm" onClick={() => field.onChange([...items, ''])}>
                      <PlusIcon size={14} className="mr-1" /> Add takeaway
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
              <div key={f.id} className="border border-[#E5E7EB] rounded-lg p-3 space-y-2">
                <div className="flex gap-2">
                  <input placeholder="Question" maxLength={200} {...register(`data.faqs.${i}.q`)}
                    className="border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] flex-1" />
                  <button type="button" onClick={() => faqs.remove(i)} className="text-gray-400 hover:text-red-500 px-2" aria-label="Remove question">
                    <TrashIcon size={15} />
                  </button>
                </div>
                <textarea placeholder="Answer" rows={2} maxLength={800} {...register(`data.faqs.${i}.a`)}
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75]" />
                <FieldError message={e.faqs?.[i] ? 'Question and answer need at least 5 characters each' : undefined} />
              </div>
            ))}
            {faqs.fields.length < 6 && (
              <Button type="button" variant="secondary" size="sm" onClick={() => faqs.append({ q: '', a: '' })}>
                <PlusIcon size={14} className="mr-1" /> Add question
              </Button>
            )}
          </div>
        </div>
      </FormSection>

      <ContactSection step={4} register={register} errors={errors} />

      <div className="space-y-4">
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
        {error && <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">{error}</p>}
        <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Sending…' : `Continue to payment — ${formatUsd(PACKAGES.guide.priceUsd)}`}
        </Button>
      </div>
    </form>
  )
}
