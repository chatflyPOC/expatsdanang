'use client'
import Link from 'next/link'
import { clsx } from 'clsx'
import { forwardRef, SelectHTMLAttributes, useId } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { AlertIcon, CheckIcon, ChevronDownIcon } from '@/components/icons'
import { Input, errorClass, fieldClass, labelClass } from '@/components/ui/Input'
import { AdvertisePackage, LIFETIME, PROMO_LAST_DAY, formatUsd, formatVnd, usdToVnd, REVIEW_TIME } from '@/lib/advertise'

/** One numbered card of the form. */
export function FormSection({
  step, title, hint, children,
}: {
  step: number
  title: string
  hint?: string
  children: React.ReactNode
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="rounded-[22px] border border-[#E7E4DC] bg-white p-5 sm:p-7">
      <div className="flex items-start gap-3.5 mb-6">
        <span className="size-8 shrink-0 rounded-[10px] bg-[#0F6E56] text-white text-sm font-bold tabular-nums flex items-center justify-center">
          {step}
        </span>
        <div className="pt-0.5">
          <h2 id={headingId} className="text-[19px] font-bold leading-tight text-[#0E1E2B]">{title}</h2>
          {hint && <p className="text-[15px] leading-snug text-[#5B6B76] mt-1">{hint}</p>}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  )
}

/** Label for a group of controls (chips, an uploader) rather than one input. */
export function FieldLabel({ children, required, hint }: { children: React.ReactNode; required?: boolean; hint?: string }) {
  return (
    <div className="mb-2.5">
      <p className={labelClass}>
        {children}
        {required && <span className="text-[#B42318]" aria-hidden="true"> *</span>}
      </p>
      {hint && <p className="text-[13px] text-[#5B6B76] mt-0.5">{hint}</p>}
    </div>
  )
}

export function FieldError({ message }: { message?: string }) {
  return message ? <p className={clsx(errorClass, 'mt-1.5')}>{message}</p> : null
}

/** "12/160" under a field with a length limit. */
export function CharCount({ value, max }: { value: number; max: number }) {
  return (
    <p className={clsx('text-[13px] mt-1.5 text-right tabular-nums', value >= max ? 'text-[#B42318]' : 'text-[#9AA5AD]')}>
      {value}/{max}
    </p>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  required?: boolean
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, required, error, options, placeholder, className, id, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id ?? autoId
    const errorId = `${fieldId}-error`
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className={labelClass}>
          {label}
          {required && <span className="text-[#B42318]" aria-hidden="true"> *</span>}
        </label>
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            aria-required={required || undefined}
            className={fieldClass(!!error, clsx('h-11 appearance-none pr-10 cursor-pointer', className))}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon
            size={18}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5B6B76]"
          />
        </div>
        {error && <p id={errorId} className={errorClass}>{error}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'

export function Checkbox({
  label, error, ...props
}: { label: React.ReactNode; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="flex items-start gap-3 py-1 text-[15px] leading-snug text-[#3E4E59] cursor-pointer">
        <input
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className="mt-0.5 size-5 shrink-0 rounded accent-[#0F6E56] cursor-pointer"
          {...props}
        />
        <span>{label}</span>
      </label>
      <FieldError message={error} />
    </div>
  )
}

/** The fields shared by both forms: who placed the order. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- shared across two form shapes
export function ContactSection({ step, register, errors }: { step: number; register: UseFormRegister<any>; errors: FieldErrors<any> }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = (errors.contact ?? {}) as Record<string, any>
  return (
    <FormSection step={step} title="Your contact details" hint="Private — used for the receipt and questions about this order, never shown on the site.">
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Your name" required autoComplete="name" error={e.contact_name?.message} {...register('contact.contact_name')} />
        <Input label="Email" type="email" required autoComplete="email" placeholder="you@business.com" error={e.contact_email?.message} {...register('contact.contact_email')} />
      </div>
      <Input
        label="Phone / WhatsApp / Zalo"
        required
        type="tel"
        autoComplete="tel"
        placeholder="+84 …"
        error={e.contact_phone?.message}
        {...register('contact.contact_phone')}
      />
    </FormSection>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function AgreementFields({ register, errors }: { register: UseFormRegister<any>; errors: FieldErrors<any> }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = (errors.agreement ?? {}) as Record<string, any>
  return (
    <>
      <Checkbox
        label={
          <>
            I accept the{' '}
            <Link
              href="/advertise#rules"
              target="_blank"
              className="font-semibold text-[#0F6E56] underline decoration-[#B6E5D4] decoration-2 underline-offset-4 hover:decoration-[#0F6E56]"
            >
              rules for paid content
            </Link>
            , and understand the price includes no VAT and no VAT invoice is issued.
          </>
        }
        error={e.agree_rules?.message}
        {...register('agreement.agree_rules')}
      />
      {/* Honeypot — hidden from people, filled in by naive bots */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] w-px h-px opacity-0"
        {...register('agreement.hp')}
      />
    </>
  )
}

/** The form-wide message above the submit button. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-[#F3C4C4] bg-[#FDF3F3] px-4 py-3 text-[15px] text-[#B42318]">
      <AlertIcon size={18} className="shrink-0 mt-px" />
      {message}
    </p>
  )
}

/** The closing card: agreements, the form-wide error and the submit button. */
export function SubmitPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] border border-[#E7E4DC] bg-white p-5 sm:p-7 space-y-4">
      {children}
      <p className="text-[13px] text-[#5B6B76]">
        Next you get a VietQR code for the bank transfer. Nothing is paid until you make it.
      </p>
    </div>
  )
}

/** The struck-through regular price next to a discounted one. */
export function RegularPrice({ pkg, className }: { pkg: AdvertisePackage; className?: string }) {
  return (
    <s className={clsx('font-semibold tracking-normal text-[#5B6B76]', className)}>
      <span className="sr-only">Regular price </span>
      {formatUsd(pkg.regularPriceUsd)}
    </s>
  )
}

/** When the discount ends and what the price is after that. Nothing outside the promo. */
export function PromoNote({ pkg, className }: { pkg: AdvertisePackage; className?: string }) {
  if (!pkg.promo) return null
  return (
    <p className={clsx('rounded-xl bg-[#E1F5EE] px-4 py-3 text-sm leading-snug text-[#0F6E56]', className)}>
      <strong className="font-bold">{formatUsd(pkg.priceUsd)} until {PROMO_LAST_DAY}</strong>, then{' '}
      {formatUsd(pkg.regularPriceUsd)}.
      {pkg.durationMonths === LIFETIME && ' Guides ordered by then stay online for good.'}
    </p>
  )
}

export function OrderSummary({ pkg, children }: { pkg: AdvertisePackage; children?: React.ReactNode }) {
  return (
    <div className="rounded-[22px] border border-[#E7E4DC] bg-white p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-[#5B6B76] mb-3">Your order</p>
      <p className="text-[17px] font-bold text-[#0E1E2B]">{pkg.name}</p>
      <p className="text-sm text-[#5B6B76]">{pkg.durationMonths === LIFETIME ? 'Stays online with no end date' : `Live for ${pkg.durationMonths} months`}</p>
      <div className="mt-5 pt-5 border-t border-[#EFECE4] flex items-end justify-between gap-4">
        <span className="text-[15px] text-[#3E4E59]">Total</span>
        <span className="text-right">
          <span className="block font-display text-[32px] font-extrabold leading-none tracking-[-0.02em] tabular-nums text-[#0E1E2B]">
            {pkg.promo && <RegularPrice pkg={pkg} className="mr-2 text-[18px]" />}
            {formatUsd(pkg.priceUsd)}
          </span>
          <span className="block text-[13px] text-[#5B6B76] mt-1">{formatVnd(usdToVnd(pkg.priceUsd))}</span>
        </span>
      </div>
      <PromoNote pkg={pkg} className="mt-4" />
      <ul className="mt-5 space-y-2.5">
        {[
          'Pay by bank transfer (VietQR) after you submit',
          `Reviewed and published within ${REVIEW_TIME} of payment`,
          'No VAT added · no VAT invoice issued',
          'Full refund if we cannot publish it',
        ].map((line) => (
          <li key={line} className="flex items-start gap-2 text-sm leading-snug text-[#3E4E59]">
            <CheckIcon size={16} className="shrink-0 mt-px text-[#0F6E56]" />
            {line}
          </li>
        ))}
      </ul>
      {children}
    </div>
  )
}
