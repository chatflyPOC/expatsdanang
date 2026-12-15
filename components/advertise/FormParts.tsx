'use client'
import Link from 'next/link'
import { clsx } from 'clsx'
import { forwardRef, SelectHTMLAttributes } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Input } from '@/components/ui/Input'
import { AdvertisePackage, formatUsd, formatVnd, usdToVnd, REVIEW_TIME } from '@/lib/advertise'

export function FormSection({
  step, title, hint, children,
}: {
  step: number
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section className="border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
      <div className="flex items-start gap-3 mb-5">
        <span className="w-7 h-7 rounded-full bg-[#1D9E75] text-white text-sm font-semibold flex items-center justify-center flex-none">
          {step}
        </span>
        <div>
          <h2 className="font-semibold text-gray-900">{title}</h2>
          {hint && <p className="text-sm text-gray-500 mt-0.5">{hint}</p>}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  )
}

export function FieldLabel({ children, required, hint }: { children: React.ReactNode; required?: boolean; hint?: string }) {
  return (
    <div className="mb-2">
      <p className="text-sm font-medium text-gray-700">
        {children}
        {required && <span className="text-red-400"> *</span>}
      </p>
      {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
    </div>
  )
}

export function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-red-500 mt-1">{message}</p> : null
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  required?: boolean
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, required, error, options, placeholder, className, ...props }, ref) => (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>
      <select
        ref={ref}
        className={clsx(
          'border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm outline-none bg-white transition-colors',
          'focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]',
          error && 'border-red-400',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
)
Select.displayName = 'Select'

export function Checkbox({
  label, error, ...props
}: { label: React.ReactNode; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="flex items-start gap-2.5 text-sm text-gray-600 cursor-pointer">
        <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#1D9E75] flex-none" {...props} />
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
        <Input label="Your name" required error={e.contact_name?.message} {...register('contact.contact_name')} />
        <Input label="Email" type="email" required placeholder="you@business.com" error={e.contact_email?.message} {...register('contact.contact_email')} />
      </div>
      <Input
        label="Phone / WhatsApp / Zalo"
        required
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
            <Link href="/advertise#rules" target="_blank" className="text-[#1AA5D8] hover:underline">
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

export function OrderSummary({ pkg, children }: { pkg: AdvertisePackage; children?: React.ReactNode }) {
  return (
    <div className="border border-[#E5E7EB] rounded-2xl p-6 bg-white">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Your order</p>
      <p className="font-semibold text-gray-900">{pkg.name}</p>
      <p className="text-sm text-gray-500">{pkg.durationMonths} months</p>
      <div className="mt-4 pt-4 border-t border-[#F3F4F6] flex items-baseline justify-between">
        <span className="text-sm text-gray-600">Total</span>
        <span className="text-right">
          <span className="block text-2xl font-bold text-[#0A3A5C]">{formatUsd(pkg.priceUsd)}</span>
          <span className="block text-xs text-gray-400">{formatVnd(usdToVnd(pkg.priceUsd))}</span>
        </span>
      </div>
      <ul className="mt-4 space-y-1.5 text-xs text-gray-500">
        <li>• Pay by bank transfer (VietQR) after you submit</li>
        <li>• Reviewed and published within {REVIEW_TIME} of payment</li>
        <li>• No VAT added · no VAT invoice issued</li>
        <li>• Full refund if we cannot publish it</li>
      </ul>
      {children}
    </div>
  )
}
