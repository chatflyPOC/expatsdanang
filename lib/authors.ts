/**
 * The people named on the site.
 *
 * Real people only: name, photo and profile links must belong to the person.
 * A byline is a claim that somebody stands behind the page, and an invented one
 * costs more trust than none at all. To add someone, get their agreement and use
 * their own photo and profile URL.
 */

export interface Author {
  id: string
  name: string
  title: string
  bio: string
  avatar_url?: string
  /** What this person looks after, for the profile page and `knowsAbout`. */
  topics?: string[]
  social?: {
    twitter?: string
    linkedin?: string
    website?: string
  }
}

const NAM: Author = {
  id: 'nam',
  name: 'Nam Tran',
  title: 'Relocation Specialist & Founder',
  bio: 'Nam has helped 200+ expats settle in Da Nang since 2023. As founder of Expats Da Nang, he specializes in housing, visas, and relocation logistics for English-speaking professionals.',
  avatar_url: '/authors/nam-tran.png',
  topics: ['Housing in Da Nang', 'Vietnam visas', 'Relocation to Da Nang'],
  social: {
    linkedin: 'https://www.linkedin.com/in/namtp54478/',
  },
}

export const AUTHORS: Record<string, Author> = { nam: NAM }

/** The person responsible for everything we publish; see /editorial-policy. */
export const RESPONSIBLE_EDITOR: Author = NAM

export function authorPath(author: Author): string {
  return `/authors/${author.id}`
}

/**
 * The profile behind a byline, or undefined when the name is not one of ours: a
 * team byline, or the author of a sponsored guide. Those must not link to
 * somebody else's profile.
 */
export function findAuthorByName(name?: string | null): Author | undefined {
  const wanted = name?.trim().toLowerCase()
  if (!wanted) return undefined
  return Object.values(AUTHORS).find((a) => a.name.toLowerCase() === wanted)
}
