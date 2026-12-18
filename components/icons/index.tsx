import type { SVGProps } from 'react'

/**
 * Expats Da Nang icon set.
 *
 * Drawn for this site on one grid so they read as a family rather than a
 * borrowed library: 24×24 viewBox, 1.75 stroke, round caps and joins, no fills
 * except where `filled` asks for one (heart, star). A few shapes are local on
 * purpose: the house has upturned eaves, "motorbike" is a step-through scooter
 * (what people here actually rent, not a bicycle), stories are vertical phone
 * videos, the directory is a shopfront with an awning, and the catch-all
 * service is a concierge bell.
 *
 * Decorative by default (`aria-hidden`). Pass `title` when the icon is the only
 * thing that names a control and there is no `aria-label` on the control itself.
 */
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string
  /** Fill the shape with currentColor (heart and star have a solid state). */
  filled?: boolean
  title?: string
}

function Svg({
  size = 24,
  strokeWidth = 1.75,
  filled = false,
  title,
  children,
  ...rest
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      {...rest}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  )
}

/** House with upturned eaves and an arched door. */
export function HomeIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M2.5 10.1c.55.12 1.05.02 1.5-.3L12 4l8 5.8c.45.32.95.42 1.5.3" />
      <path d="M5 9.4v9.85c0 .69.56 1.25 1.25 1.25h11.5c.69 0 1.25-.56 1.25-1.25V9.4" />
      <path d="M10 20.5v-4.25a2 2 0 0 1 4 0v4.25" />
    </Svg>
  )
}

/** Apartment block with a lower wing — the housing hub. */
export function BuildingIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4.5 20.5V5.25C4.5 4.56 5.06 4 5.75 4h6.5c.69 0 1.25.56 1.25 1.25V20.5" />
      <path d="M13.5 9.5h4.75c.69 0 1.25.56 1.25 1.25v9.75" />
      <path d="M2.75 20.5h18.5" />
      <path d="M7.5 8h3M7.5 11.5h3M7.5 15h3M16.25 13.25h.5M16.25 16.5h.5" />
    </Svg>
  )
}

/** Step-through scooter, side on. */
export function ScooterIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="6" cy="17" r="2.75" />
      <circle cx="18.25" cy="17" r="2.75" />
      <path d="M2.75 15.25c0-2.85 2.2-4.75 5.25-4.75h3.75" />
      <path d="M8.75 17H13c1.9 0 2.95-1.1 3.35-3l1.25-7" />
      <path d="M15.5 6.25h4" />
      <path d="m16.7 11.75 1.55 5.25" />
    </Svg>
  )
}

/** Passport booklet with its crest. */
export function PassportIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M6.25 3h10.5c.69 0 1.25.56 1.25 1.25v15.5c0 .69-.56 1.25-1.25 1.25H6.25C5.56 21 5 20.44 5 19.75V4.25C5 3.56 5.56 3 6.25 3Z" />
      <circle cx="11.5" cy="10" r="3" />
      <path d="M8.5 10h6M11.5 7c-.95.85-1.45 1.85-1.45 3s.5 2.15 1.45 3c.95-.85 1.45-1.85 1.45-3s-.5-2.15-1.45-3Z" />
      <path d="M9 16.75h5" />
    </Svg>
  )
}

/** Shopfront with a scalloped awning — the directory of places. */
export function StorefrontIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3.5 8.75 5 4h14l1.5 4.75" />
      <path d="M3.5 8.75a2.83 2.83 0 0 0 5.67 0 2.83 2.83 0 0 0 5.66 0 2.83 2.83 0 0 0 5.67 0" />
      <path d="M5 11.5v8.25c0 .41.34.75.75.75h12.5c.41 0 .75-.34.75-.75V11.5" />
      <path d="M10 20.5v-4.25c0-.41.34-.75.75-.75h2.5c.41 0 .75.34.75.75v4.25" />
    </Svg>
  )
}

/** A vertical phone video with a play mark — expat stories. */
export function StoryIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="6" y="2.75" width="12" height="18.5" rx="2.5" />
      <path d="M10.5 9.6v4.8c0 .3.33.48.58.32l3.6-2.4a.38.38 0 0 0 0-.64l-3.6-2.4a.38.38 0 0 0-.58.32Z" />
    </Svg>
  )
}

/** Play triangle with softened corners; fill it for a solid play button. */
export function PlayIcon({ filled, ...props }: IconProps) {
  return (
    <Svg {...props} filled={filled}>
      <path d="M7.5 5.6v12.8c0 .78.85 1.26 1.52.86l10.3-6.4a1 1 0 0 0 0-1.72L9.02 4.74A1 1 0 0 0 7.5 5.6Z" />
    </Svg>
  )
}

/** Round speech bubble, tail bottom-left — WhatsApp and chat. */
export function ChatIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 3.5a8.5 8.5 0 1 1-3.9 16.06L4 20.5l1.05-3.75A8.5 8.5 0 0 1 12 3.5Z" />
      <path d="M8.6 12h.01M12 12h.01M15.4 12h.01" strokeWidth={2.4} />
    </Svg>
  )
}

/** Magnifier with a glint on the lens. */
export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m15.4 15.4 4.6 4.6" />
      <path d="M8.1 9.4a2.9 2.9 0 0 1 2-1.65" />
    </Svg>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 21.25s-6.75-5.6-6.75-11.1a6.75 6.75 0 0 1 13.5 0c0 5.5-6.75 11.1-6.75 11.1Z" />
      <circle cx="12" cy="10" r="2.25" />
    </Svg>
  )
}

export function HeartIcon({ filled, ...props }: IconProps) {
  return (
    <Svg {...props} filled={filled}>
      <path d="M12 19.75s-7.75-4.5-7.75-10.1A4.15 4.15 0 0 1 12 7.35a4.15 4.15 0 0 1 7.75 2.3c0 5.6-7.75 10.1-7.75 10.1Z" />
    </Svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="m5 12.75 4.25 4.25L19 7.25" />
    </Svg>
  )
}

/** A tick that runs out through a gap in its circle — "checked by us". */
export function VerifiedIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M19.97 9.87A8.25 8.25 0 1 1 16.73 5.24" />
      <path d="m8 12.25 3 3 8.75-9.5" />
    </Svg>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4.5 12h14.25M13.75 7l5 5-5 5" />
    </Svg>
  )
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 19.5V5.25M7 10.25l5-5 5 5" />
    </Svg>
  )
}

/** Two lines, the lower one shorter. */
export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4 8.5h16M4 15.5h10" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </Svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="m7 10 5 5 5-5" />
    </Svg>
  )
}

export function StarIcon({ filled, ...props }: IconProps) {
  return (
    <Svg {...props} filled={filled}>
      <path d="M12 3.6 14.5 9l5.9.7-4.37 4.03 1.17 5.82L12 16.65l-5.2 2.9 1.17-5.82L3.6 9.7 9.5 9 12 3.6Z" />
    </Svg>
  )
}

/** Concierge bell — "anything else, just ask". */
export function BellIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0" />
      <path d="M3 16.5h18M5.5 19.75h13" />
      <path d="M12 9V7M10.5 7h3" />
    </Svg>
  )
}

/** Open book — guides. */
export function BookIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 6.75C10.2 5.4 7.7 4.75 4.5 4.75v13.5c3.2 0 5.7.65 7.5 2 1.8-1.35 4.3-2 7.5-2V4.75c-3.2 0-5.7.65-7.5 2Z" />
      <path d="M12 6.75v13.5" />
    </Svg>
  )
}

/** Photo placeholder: a frame with Marble Mountain peaks and the sun. */
export function PhotoIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="3.25" y="4.75" width="17.5" height="14.5" rx="2" />
      <path d="m3.75 17 4.5-5.25 3.25 3.5 2.25-2.5 6.5 6" />
      <circle cx="16.25" cy="9" r="1.5" />
    </Svg>
  )
}

/* ------------------------------------------------------------------ */
/* Listing, service and directory pages                                */
/* ------------------------------------------------------------------ */

/** Any icon in this set, for props and config tables (e.g. directory categories). */
export type IconComponent = (props: IconProps) => React.JSX.Element

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="m10 7 5 5-5 5" />
    </Svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="m14 7-5 5 5 5" />
    </Svg>
  )
}

/** Two sliders with their knobs offset — filters. */
export function FiltersIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4 8h9M17 8h3M4 16h3M11 16h9" />
      <circle cx="15" cy="8" r="2" />
      <circle cx="9" cy="16" r="2" />
    </Svg>
  )
}

/** Banknote — price and budget. */
export function MoneyIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="3" y="6.5" width="18" height="11" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6.25 12h.01M17.75 12h.01" strokeWidth={2.4} />
    </Svg>
  )
}

/** Bed from the side, pillow at the head — bedrooms. */
export function BedIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3 5.5v13M21 18.5V14M3 14h18" />
      <path d="M10.5 14V9.5h7.75A2.75 2.75 0 0 1 21 12.25V14" />
      <circle cx="6.75" cy="11.5" r="1.75" />
    </Svg>
  )
}

/** Tub with a tap — bathrooms. */
export function BathIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3.5 12h17v2.5a4.5 4.5 0 0 1-4.5 4.5H8a4.5 4.5 0 0 1-4.5-4.5V12Z" />
      <path d="m7.25 19-1 1.75M16.75 19l1 1.75" />
      <path d="M6 12V5.75a1.75 1.75 0 0 1 3.25-.9" />
    </Svg>
  )
}

/** A ruler laid on the diagonal, long and short ticks — floor area. */
export function RulerIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M15.5 3.5 20.5 8.5 8.5 20.5 3.5 15.5 15.5 3.5Z" />
      <path d="m6 13 1.6 1.6M8.5 10.5l2.5 2.5M11 8l1.6 1.6M13.5 5.5 16 8" />
    </Svg>
  )
}

/** Two rows of waves — pool, sea view, the beach. */
export function WavesIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3 9c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0" />
      <path d="M3 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0" />
    </Svg>
  )
}

/** Box with an arrow leaving it — share. */
export function ShareIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 3.75v11M8 7.5l4-4 4 4" />
      <path d="M8.5 10.5H7A1.5 1.5 0 0 0 5.5 12v7A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1.5" />
    </Svg>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.75v5" />
      <path d="M12 16.25h.01" strokeWidth={2.4} />
    </Svg>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 11v5.25" />
      <path d="M12 7.75h.01" strokeWidth={2.4} />
    </Svg>
  )
}

/** A cà phê phin dripping into a glass — cafés. */
export function CoffeeIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M11 3h2M8 5.5h8l-.75 4.5h-6.5L8 5.5Z" />
      <path d="M6.5 10h11" />
      <path d="m8 10.5.9 9.1a1 1 0 0 0 1 .9h4.2a1 1 0 0 0 1-.9l.9-9.1" />
      <path d="M8.55 15.25h6.9" />
    </Svg>
  )
}

export function LaptopIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M5.5 15.5V6.25C5.5 5.56 6.06 5 6.75 5h10.5c.69 0 1.25.56 1.25 1.25v9.25" />
      <path d="M3 15.5h18l-.6 1.9a1.5 1.5 0 0 1-1.43 1.1H5.03a1.5 1.5 0 0 1-1.43-1.1L3 15.5Z" />
    </Svg>
  )
}

export function BagIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M5.5 8.5h13l-.9 10.6a1.5 1.5 0 0 1-1.5 1.4H7.9a1.5 1.5 0 0 1-1.5-1.4L5.5 8.5Z" />
      <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
    </Svg>
  )
}

/** Four corners pulled outward — view larger. */
export function ExpandIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
    </Svg>
  )
}

/** Shield with a tick — deposit protection, insurance. */
export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 3.25 19 6v5.25c0 4.4-2.95 7.9-7 9.5-4.05-1.6-7-5.1-7-9.5V6l7-2.75Z" />
      <path d="m9 12 2.1 2.1L15.25 10" />
    </Svg>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  )
}

/** Stacked floor plates — which floor. */
export function FloorsIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 3.5 20.5 8 12 12.5 3.5 8 12 3.5Z" />
      <path d="M3.5 12 12 16.5 20.5 12M3.5 16 12 20.5 20.5 16" />
    </Svg>
  )
}

/** Compass needle — which way the windows face. */
export function CompassIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="m14.9 9.1-1.75 4.05-4.05 1.75 1.75-4.05 4.05-1.75Z" />
    </Svg>
  )
}

/** Lightning — engine size, automatic. */
export function BoltIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M13 3 5.5 13.25h5.75L10.5 21 18 10.75h-5.75L13 3Z" />
    </Svg>
  )
}

/** Delivery van — bikes brought to your door. */
export function DeliveryIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M14 16.5V7.25C14 6.56 13.44 6 12.75 6h-8.5C3.56 6 3 6.56 3 7.25v8c0 .69.56 1.25 1.25 1.25h.85" />
      <path d="M8.9 16.5h6.2" />
      <path d="M14 9.5h3.55l2.95 3.3v2.45c0 .69-.56 1.25-1.25 1.25h-.35" />
      <circle cx="7" cy="16.75" r="1.9" />
      <circle cx="17" cy="16.75" r="1.9" />
    </Svg>
  )
}

/** Cross in a circle — not included, failed. */
export function CircleXIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="m9.25 9.25 5.5 5.5M14.75 9.25l-5.5 5.5" />
    </Svg>
  )
}

/** Loading ring. Add `animate-spin` where it is used. */
export function SpinnerIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" strokeOpacity={0.25} />
      <path d="M20.25 12A8.25 8.25 0 0 0 12 3.75" />
    </Svg>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="3.75" y="5" width="16.5" height="15.25" rx="2" />
      <path d="M3.75 10h16.5M8 3.25v3.5M16 3.25v3.5" />
    </Svg>
  )
}

/** Paint palette — colour. */
export function PaletteIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.1 0 1.75-.8 1.75-1.7 0-.45-.17-.85-.45-1.15-.27-.3-.43-.68-.43-1.12 0-.92.75-1.68 1.68-1.68h1.95a4 4 0 0 0 4-4C20.5 6.8 16.7 3.5 12 3.5Z" />
      <path d="M7.75 12.25h.01M9.25 8h.01M13.75 7h.01M17 9.75h.01" strokeWidth={2.4} />
    </Svg>
  )
}

/** Rosette with ribbons — type, class, award. */
export function AwardIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="9.25" r="5.25" />
      <path d="M8.75 13.4 7.5 20.5l4.5-2.25 4.5 2.25-1.25-7.1" />
    </Svg>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M5.5 3.75h3l1.5 4-2 1.25a11 11 0 0 0 5.5 5.5l1.25-2 4 1.5v3a2 2 0 0 1-2 2A15.25 15.25 0 0 1 3.5 5.75a2 2 0 0 1 2-2Z" />
    </Svg>
  )
}

export function GlobeIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M3.75 12h16.5" />
      <path d="M12 3.75c2.2 2.25 3.3 5 3.3 8.25s-1.1 6-3.3 8.25c-2.2-2.25-3.3-5-3.3-8.25s1.1-6 3.3-8.25Z" />
    </Svg>
  )
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="3.25" y="5.5" width="17.5" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </Svg>
  )
}

/** Pen writing on a line — write a review. */
export function PenIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M14.5 5.5 18.5 9.5 9 19H5v-4l9.5-9.5Z" />
      <path d="m12.5 7.5 4 4M13 19h6" />
    </Svg>
  )
}

/* Directory categories ---------------------------------------------- */

/** Medical cross — healthcare and dental. */
export function MedicalIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5V4Z" />
    </Svg>
  )
}

export function DumbbellIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M6.5 7.5v9M17.5 7.5v9M3.75 9.75v4.5M20.25 9.75v4.5M6.5 12h11" />
    </Svg>
  )
}

/** A steaming bowl with chopsticks — food and drink. */
export function FoodIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3.5 11.5h17c0 4.4-3.8 8-8.5 8s-8.5-3.6-8.5-8Z" />
      <path d="m13 9.5 6.5-6M15.75 9.75 21 5.75" />
      <path d="M8 8.75c-.75-.9-.75-1.8 0-2.75M10.75 8.75c-.75-.9-.75-1.8 0-2.75" />
    </Svg>
  )
}

export function GradCapIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 4.5 2.75 9 12 13.5 21.25 9 12 4.5Z" />
      <path d="M6.5 11v4.25c0 1.5 2.45 2.75 5.5 2.75s5.5-1.25 5.5-2.75V11M21.25 9v5" />
    </Svg>
  )
}

export function ScissorsIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="6.5" cy="7" r="2.5" />
      <circle cx="6.5" cy="17" r="2.5" />
      <path d="M8.6 8.4 20 16.5M8.6 15.6 20 7.5" />
    </Svg>
  )
}

export function PawIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 12.5c-2.6 0-5 2.6-5 4.75 0 1.6 1.4 2.25 2.75 2.25 1 0 1.5-.5 2.25-.5s1.25.5 2.25.5c1.35 0 2.75-.65 2.75-2.25 0-2.15-2.4-4.75-5-4.75Z" />
      <circle cx="5.75" cy="10.25" r="1.6" />
      <circle cx="9.5" cy="6.5" r="1.75" />
      <circle cx="14.5" cy="6.5" r="1.75" />
      <circle cx="18.25" cy="10.25" r="1.6" />
    </Svg>
  )
}

export function WrenchIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M15.75 3.75a4.5 4.5 0 0 0-3.9 6.25L4.6 17.25a1.9 1.9 0 0 0 2.7 2.7l7.25-7.25a4.5 4.5 0 0 0 6.25-3.9l-2.65 2.65-2.4-.6-.6-2.4 2.6-2.65Z" />
    </Svg>
  )
}

/* Stories, guides and the advertise flow ----------------------------- */

/** Arrow leaving a box — opens on another site. */
export function ExternalIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M13.5 4.5h6v6M19.5 4.5 11 13" />
      <path d="M17.5 14v4.25c0 .69-.56 1.25-1.25 1.25H5.75c-.69 0-1.25-.56-1.25-1.25V7.75c0-.69.56-1.25 1.25-1.25H10" />
    </Svg>
  )
}

export function LightbulbIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M9.25 17.5h5.5M10 20.5h4" />
      <path d="M9.25 17.5c0-1.6-.6-2.5-1.55-3.6A5.75 5.75 0 1 1 18.3 13.9c-.95 1.1-1.55 2-1.55 3.6" />
    </Svg>
  )
}

/** Speaker with a cross — sound off. */
export function MuteIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
      <path d="m16 10 4 4M20 10l-4 4" />
    </Svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" />
      <path d="M15.5 5.5V5.25c0-.69-.56-1.25-1.25-1.25h-9C4.56 4 4 4.56 4 5.25v9c0 .69.56 1.25 1.25 1.25h.25" />
    </Svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M4.5 7h15M9.5 7V5.25c0-.69.56-1.25 1.25-1.25h2.5c.69 0 1.25.56 1.25 1.25V7" />
      <path d="m6.25 7 .85 11.6a1.5 1.5 0 0 0 1.5 1.4h6.8a1.5 1.5 0 0 0 1.5-1.4L17.75 7M10.25 11v5M13.75 11v5" />
    </Svg>
  )
}

export function WifiIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M3 9.25a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9 15.75a4 4 0 0 1 6 0" />
      <path d="M12 19h.01" strokeWidth={2.6} />
    </Svg>
  )
}

/** Photo with a plus — add pictures. */
export function PhotoAddIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M12.5 4.5H6.25C5.28 4.5 4.5 5.28 4.5 6.25v11.5c0 .97.78 1.75 1.75 1.75h11.5c.97 0 1.75-.78 1.75-1.75V11.5" />
      <path d="m4.75 16.5 4-4 3.5 3.5 2-2 4.5 4.25" />
      <path d="M18 3v6M15 6h6" />
    </Svg>
  )
}

/** QR code — VietQR bank transfer. */
export function QrIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 20h.01M20 14h.01" />
    </Svg>
  )
}

/** Paper plane — send. */
export function SendIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M20.5 3.5 3.5 10.25l6.75 3 3 6.75L20.5 3.5Z" />
      <path d="m10.25 13.25 4-4" />
    </Svg>
  )
}

/** Sofa — furnishing. */
export function SofaIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M5.5 11V8.25A2.25 2.25 0 0 1 7.75 6h8.5a2.25 2.25 0 0 1 2.25 2.25V11" />
      <path d="M3.5 12.75a1.75 1.75 0 0 1 3.5 0V14h10v-1.25a1.75 1.75 0 0 1 3.5 0v4.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-4.5Z" />
      <path d="M6 18.5v1.5M18 18.5v1.5" />
    </Svg>
  )
}

/** Key — move-in, available from. */
export function KeyIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <circle cx="8" cy="15.5" r="4" />
      <path d="m10.85 12.65 8.4-8.4M16.5 7l2.5 2.5M14 9.5l2 2" />
    </Svg>
  )
}

/** Signed sheet — contract. */
export function ContractIcon(props: IconProps) {
  return (
    <Svg {...props} fill="none">
      <path d="M17.5 10V5.25c0-.69-.56-1.25-1.25-1.25h-9.5c-.69 0-1.25.56-1.25 1.25v13.5c0 .69.56 1.25 1.25 1.25H11" />
      <path d="M8.75 8h6M8.75 11.5h4" />
      <path d="M13.5 17.5c1-.9 1.6-2.9 2.4-2.9.75 0 .1 2.4.9 2.4.6 0 1-1 1.7-1 .45 0 .55.9 1.5 1" />
    </Svg>
  )
}
