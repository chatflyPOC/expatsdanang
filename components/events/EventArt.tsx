import type { EventCategory } from '@/lib/events'

/**
 * The poster drawn for an event with no artwork of its own: one scene per
 * category in flat shapes, on a 400×300 field, anchored to the bottom edge.
 */

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const arch = (x: number, y: number, r: number, w: number) =>
  `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + r - w}A${r - w} ${r - w} 0 0 0 ${x - r + w} ${y}Z`
const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`
const wave = (y: number, a: number) => `M0 ${y}Q50 ${y - a} 100 ${y}T200 ${y}T300 ${y}T400 ${y}V300H0Z`
const lantern = (x: number, y: number, s: number) =>
  `M${x - 1.5} 0h3v${y - 46 * s}h-3ZM${x - 14 * s} ${y - 46 * s}h${28 * s}v${8 * s}h${-28 * s}ZM${x} ${y - 38 * s}c${58 * s} 0 ${58 * s} ${76 * s} 0 ${76 * s}c${-58 * s} 0 ${-58 * s} ${-76 * s} 0 ${-76 * s}ZM${x - 14 * s} ${y + 38 * s}h${28 * s}v${8 * s}h${-28 * s}ZM${x - 2} ${y + 46 * s}h4v${30 * s}h-4Z`
const kite = (x: number, y: number, s: number) =>
  `M${x} ${y - 60 * s}L${x + 42 * s} ${y}L${x} ${y + 74 * s}L${x - 42 * s} ${y}Z`

const TEAL = '#0F6E56'
const LEAF = '#1D9E75'
const NAVY = '#0A3A5C'
const AMBER = '#F5A623'
const SKY = '#1AA5D8'
const BRICK = '#C9432C'
const SAND = '#FBFAF6'
const INK = '#0E1E2B'

const SCENES: Record<EventCategory, [path: string, fill: string][]> = {
  // Two speech bubbles
  social: [
    [`${rect(36, 70, 200, 124, 30)}M80 180l46 8l-46 40Z`, AMBER],
    [`${rect(168, 142, 200, 118, 30)}M322 250v44l-48-40Z`, SAND],
    [circle(222, 201, 12) + circle(268, 201, 12) + circle(314, 201, 12), TEAL],
    [rect(70, 106, 120, 12, 6) + rect(70, 134, 80, 12, 6), INK],
  ],
  // Sound waves under a moon
  music: [
    [circle(318, 92, 44), AMBER],
    [arch(140, 300, 140, 26), SKY],
    [arch(140, 300, 100, 26), SAND],
    [arch(140, 300, 60, 26), AMBER],
    [arch(330, 300, 100, 26), SKY],
    [arch(330, 300, 60, 26), SAND],
  ],
  // A noodle bowl with chopsticks
  food: [
    ['M236 40l12-6l44 150h-14ZM286 30l12-4l14 158h-13Z', INK],
    [arch(150, 176, 64, 14) + arch(232, 176, 54, 14), BRICK],
    [circle(196, 150, 20), SAND],
    ['M62 170H338A138 122 0 0 1 62 170Z', SAND],
    ['M76 204H324q-6 20-18 34H94q-12-14-18-34Z', BRICK],
    [rect(146, 284, 108, 16, 4), SAND],
  ],
  // A surfboard in the sea
  sport: [
    [circle(306, 96, 46), AMBER],
    [wave(196, 34), NAVY],
    ['M122 60c44 34 58 128 34 206c-52-60-66-150-34-206Z', BRICK],
    ['M124 76c20 40 30 110 30 176h-5c-4-66-14-136-28-172Z', SAND],
    [wave(236, 30), SAND],
    [wave(266, 24), TEAL],
  ],
  // Three lanterns
  arts: [
    [lantern(92, 120, 1.1), AMBER],
    [lantern(210, 176, 1.45), SAND],
    [lantern(326, 96, 1), NAVY],
  ],
  // Marble Mountains at sunrise
  wellness: [
    [circle(204, 166, 78), AMBER],
    ['M-20 300L110 130L240 300Z', LEAF],
    ['M150 300L292 158L440 300Z', TEAL],
    [wave(276, 14), SAND],
  ],
  // Rising towers
  business: [
    [rect(44, 196, 70, 104, 8), SKY],
    [rect(126, 146, 70, 154, 8), SAND],
    [rect(208, 176, 70, 124, 8), AMBER],
    [rect(290, 96, 70, 204, 8), LEAF],
    [circle(325, 58, 18), AMBER],
  ],
  // Kites over grass
  family: [
    ['M118 190q40 40 6 70t10 60h-5q-42-34-8-62t-8-64Z', INK],
    [kite(118, 120, 1.1), BRICK],
    [kite(286, 150, 1.35), SKY],
    ['M286 69L343 150L286 150ZM286 150V250L229 150Z', NAVY],
    [wave(280, 14), LEAF],
  ],
}

export function EventArt({ category, fit = 'slice', className }: {
  category: EventCategory
  /** `slice` fills its box; `meet` always shows the whole scene. */
  fit?: 'slice' | 'meet'
  className?: string
}) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio={`xMidYMax ${fit}`} aria-hidden="true" className={className}>
      {SCENES[category].map(([d, fill]) => <path key={d} d={d} fill={fill} />)}
    </svg>
  )
}
