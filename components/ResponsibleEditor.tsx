import Image from 'next/image'
import Link from 'next/link'
import { authorPath, RESPONSIBLE_EDITOR } from '@/lib/authors'
import { COMPANY } from '@/lib/company'

/**
 * Who answers for a page: the named editor, the company, the policy and how to
 * report a mistake. It says "responsible for", not "fact-checked by": a review
 * date appears only where a guide really has one.
 */
export function ResponsibleEditor({ className = '' }: { className?: string }) {
  const editor = RESPONSIBLE_EDITOR
  return (
    <aside aria-label="Who is responsible for this page" className={`flex gap-4 border-t border-[#E5E7EB] pt-8 ${className}`}>
      {editor.avatar_url && (
        <Image src={editor.avatar_url} alt={editor.name} width={48} height={48} className="size-12 flex-none rounded-full object-cover" />
      )}
      <div className="min-w-0 text-sm leading-relaxed text-gray-600">
        <p className="font-semibold text-gray-900">
          Responsible for this content:{' '}
          <Link href={authorPath(editor)} className="text-[#0F6E56] underline underline-offset-2">{editor.name}</Link>
        </p>
        <p>{editor.title}, Expats Da Nang ({COMPANY.legalName})</p>
        <p className="mt-2">
          Read our <Link href="/editorial-policy" className="text-[#0F6E56] underline underline-offset-2">editorial policy</Link>.
          {' '}Found a mistake? Email{' '}
          <a href={`mailto:${COMPANY.email}`} className="text-[#0F6E56] underline underline-offset-2">{COMPANY.email}</a>.
        </p>
      </div>
    </aside>
  )
}
