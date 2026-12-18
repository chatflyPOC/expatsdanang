import Link from 'next/link'
import { clsx } from 'clsx'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * The site's one button family. Buttons are soft rectangles (10–14px radius),
 * not pills: pills are kept for filter chips, so the two never get confused.
 *
 *  - primary    teal-dark #0F6E56 with white text (6.1:1). A 2px inner shade
 *               along the bottom edge reads as a key; pressing removes it and
 *               scales to 97%, so the press is felt, not just seen.
 *  - secondary  white with a warm hairline border, for the second choice.
 *  - ghost      text-only teal, for "View all" style links beside headings.
 *  - quiet      text-only ink, for icon buttons in chrome (menu, close).
 *  - whatsapp   WhatsApp green with dark green text (7.5:1). White on #25D366
 *               fails contrast, so the brand green carries ink instead.
 *  - inverse    white on a teal or navy band.
 *
 * Every size clears a 44px touch target: `sm` is 40px tall and grows its hit
 * area with an invisible ::before. Focus shows a 2px outline offset from the
 * edge, navy on light grounds and white on `inverse`.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'quiet' | 'whatsapp' | 'inverse'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface StyleProps {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Square button holding only an icon. Give it an aria-label (or use IconButton). */
  iconOnly?: boolean
  /** Stretch to the container's width. */
  block?: boolean
}

const BASE =
  'group/btn relative inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap select-none cursor-pointer ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-disabled:pointer-events-none aria-disabled:opacity-50 ' +
  '[&_svg]:shrink-0'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0F6E56] text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)] hover:bg-[#0B5C48] active:bg-[#094A3A] active:shadow-none focus-visible:outline-[#0A3A5C]',
  secondary:
    'bg-white text-[#0E1E2B] border border-[#D8D3C7] hover:border-[#0E1E2B]/35 hover:bg-[#FBFAF6] active:bg-[#F1EEE6] focus-visible:outline-[#0A3A5C]',
  ghost:
    'text-[#0F6E56] hover:bg-[#0F6E56]/[0.07] hover:text-[#0B5C48] active:bg-[#0F6E56]/[0.12] focus-visible:outline-[#0A3A5C]',
  quiet:
    'text-[#0E1E2B] hover:bg-[#0E1E2B]/[0.05] active:bg-[#0E1E2B]/[0.09] focus-visible:outline-[#0A3A5C]',
  whatsapp:
    'bg-[#25D366] text-[#06301F] shadow-[inset_0_-2px_0_rgba(0,0,0,0.16)] hover:bg-[#22C35E] active:bg-[#1EAE54] active:shadow-none focus-visible:outline-[#0A3A5C]',
  inverse:
    'bg-white text-[#0B4D3C] hover:bg-[#E9F6F0] active:bg-[#D7EFE5] focus-visible:outline-white',
}

const SIZES: Record<ButtonSize, { text: string; square: string }> = {
  sm: {
    text: "h-10 px-3.5 gap-1.5 text-sm rounded-[10px] [&_svg]:size-4 before:absolute before:-inset-y-0.5 before:inset-x-0 before:content-['']",
    square: "size-10 rounded-[10px] [&_svg]:size-[18px] before:absolute before:-inset-0.5 before:content-['']",
  },
  md: {
    text: 'h-11 px-[18px] gap-2 text-[15px] rounded-xl [&_svg]:size-[18px]',
    square: 'size-11 rounded-xl [&_svg]:size-5',
  },
  lg: {
    text: 'h-[52px] px-6 gap-2 text-base rounded-[14px] [&_svg]:size-5',
    square: 'size-[52px] rounded-[14px] [&_svg]:size-[22px]',
  },
}

/** The class string on its own, for elements that are neither <button> nor <a>. */
export function buttonClass(
  { variant = 'primary', size = 'md', iconOnly = false, block = false }: StyleProps = {},
  className?: string,
) {
  const s = SIZES[size]
  return clsx(BASE, VARIANTS[variant], iconOnly ? s.square : s.text, block && 'w-full', className)
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="animate-spin">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M20.5 12A8.5 8.5 0 0 0 12 3.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleProps {
  /** Shows a spinner in place of the label and blocks further clicks. */
  loading?: boolean
}

export function Button({
  variant,
  size,
  iconOnly,
  block,
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass({ variant, size, iconOnly, block }, className)}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible inline-flex items-center gap-[inherit]">{children}</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
        </>
      ) : (
        children
      )}
    </button>
  )
}

export interface ButtonLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>,
    StyleProps {
  href: string
  /**
   * Open outside the site in a new tab. Defaults to true for http(s) links,
   * so WhatsApp links leave the page open behind them.
   */
  external?: boolean
}

/** A link that looks like a button: next/link inside the site, <a> outside. */
export function ButtonLink({
  href,
  external,
  variant,
  size,
  iconOnly,
  block,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const cls = buttonClass({ variant, size, iconOnly, block }, className)
  const isExternal = external ?? /^https?:\/\//.test(href)
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...props}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={cls} {...props}>
      {children}
    </Link>
  )
}

export interface IconButtonProps extends Omit<ButtonProps, 'iconOnly' | 'children'> {
  /** What the button does, read by screen readers and shown as a tooltip. */
  label: string
  children: ReactNode
}

/** Square icon-only button. `label` is required, so it is never unnamed. */
export function IconButton({ label, variant = 'ghost', ...props }: IconButtonProps) {
  return <Button iconOnly aria-label={label} title={label} variant={variant} {...props} />
}
