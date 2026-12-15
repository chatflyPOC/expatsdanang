'use client'
import { useState } from 'react'
import { useEditor, EditorContent, type JSONContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { clsx } from 'clsx'
import {
  Bold, Italic, Underline as UnderlineIcon, Heading2, Heading3, List, ListOrdered,
  Quote, Link as LinkIcon, ImagePlus, Undo, Redo, Loader2,
} from 'lucide-react'
import { GUIDE_MAX_IMAGES, GUIDE_MAX_LINKS, GUIDE_MAX_WORDS, GUIDE_MIN_WORDS } from '@/lib/advertise'
import { renderTiptapDoc } from '@/lib/tiptap-render'
import { uploadSubmissionImage } from './ImageUploader'

export interface DocStats {
  words: number
  links: number
  images: number
}

/** Same counting the server applies, so the limits shown here are the ones enforced. */
export function docStats(doc: JSONContent | undefined): DocStats {
  if (!doc) return { words: 0, links: 0, images: 0 }
  const { words, links, images } = renderTiptapDoc(doc, { imagePrefix: 'https://' })
  return { words, links, images }
}

function TB({ onClick, active, disabled, title, children }: {
  onClick: () => void; active?: boolean; disabled?: boolean; title: string; children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick() }}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={clsx(
        'h-8 w-8 flex items-center justify-center rounded transition-colors',
        active ? 'bg-[#1D9E75] text-white' : 'text-gray-600 hover:bg-gray-100',
        disabled && 'opacity-30 cursor-not-allowed'
      )}
    >
      {children}
    </button>
  )
}

interface Props {
  initialContent?: JSONContent
  onChange: (doc: JSONContent, stats: DocStats) => void
  error?: string
}

export function GuideEditor({ initialContent, onChange, error }: Props) {
  const [stats, setStats] = useState<DocStats>(() => docStats(initialContent))
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', protocols: ['http', 'https'] },
      }),
      Image,
      Placeholder.configure({
        placeholder: 'Start with what the reader needs to know. Use headings (H2) to split the article into sections…',
      }),
    ],
    content: initialContent ?? '',
    editorProps: {
      attributes: {
        class: 'ProseMirror min-h-[420px] px-4 py-3 outline-none text-[15px] leading-relaxed',
      },
    },
    onUpdate: ({ editor }) => {
      const doc = editor.getJSON()
      const s = docStats(doc)
      setStats(s)
      onChange(doc, s)
    },
  })

  function setLink() {
    if (!editor) return
    const prev = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Link URL (https://…). Leave empty to remove the link.', prev ?? 'https://')
    if (url === null) return
    if (!url.trim() || url.trim() === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    if (!/^https?:\/\//i.test(url.trim())) {
      window.alert('Links must start with https:// or http://')
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  async function addImage(file: File | undefined) {
    if (!editor || !file) return
    setUploadError(null)
    setUploading(true)
    try {
      const src = await uploadSubmissionImage(file)
      editor.chain().focus().setImage({ src, alt: '' }).run()
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const wordsOk = stats.words >= GUIDE_MIN_WORDS && stats.words <= GUIDE_MAX_WORDS
  const linksOk = stats.links <= GUIDE_MAX_LINKS
  const imagesOk = stats.images <= GUIDE_MAX_IMAGES

  return (
    <div>
      {/* No overflow-hidden here: it would make this box the sticky toolbar's scroll container. */}
      <div className={clsx('border rounded-xl', error ? 'border-red-400' : 'border-[#E5E7EB]')}>
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-[#E5E7EB] bg-gray-50 rounded-t-xl sticky top-16 z-10">
          <TB title="Heading" active={editor?.isActive('heading', { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={16} /></TB>
          <TB title="Subheading" active={editor?.isActive('heading', { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={16} /></TB>
          <span className="w-px h-5 bg-gray-200 mx-1" />
          <TB title="Bold" active={editor?.isActive('bold')} onClick={() => editor?.chain().focus().toggleBold().run()}><Bold size={15} /></TB>
          <TB title="Italic" active={editor?.isActive('italic')} onClick={() => editor?.chain().focus().toggleItalic().run()}><Italic size={15} /></TB>
          <TB title="Underline" active={editor?.isActive('underline')} onClick={() => editor?.chain().focus().toggleUnderline().run()}><UnderlineIcon size={15} /></TB>
          <span className="w-px h-5 bg-gray-200 mx-1" />
          <TB title="Bullet list" active={editor?.isActive('bulletList')} onClick={() => editor?.chain().focus().toggleBulletList().run()}><List size={16} /></TB>
          <TB title="Numbered list" active={editor?.isActive('orderedList')} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></TB>
          <TB title="Quote" active={editor?.isActive('blockquote')} onClick={() => editor?.chain().focus().toggleBlockquote().run()}><Quote size={15} /></TB>
          <span className="w-px h-5 bg-gray-200 mx-1" />
          <TB title="Link" active={editor?.isActive('link')} onClick={setLink}><LinkIcon size={15} /></TB>
          <label
            title="Insert image"
            className={clsx(
              'h-8 w-8 flex items-center justify-center rounded text-gray-600 hover:bg-gray-100 cursor-pointer',
              (uploading || stats.images >= GUIDE_MAX_IMAGES) && 'opacity-30 pointer-events-none'
            )}
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
              onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <span className="w-px h-5 bg-gray-200 mx-1" />
          <TB title="Undo" disabled={!editor?.can().undo()} onClick={() => editor?.chain().focus().undo().run()}><Undo size={15} /></TB>
          <TB title="Redo" disabled={!editor?.can().redo()} onClick={() => editor?.chain().focus().redo().run()}><Redo size={15} /></TB>
        </div>
        <EditorContent editor={editor} />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
        <span className={wordsOk ? 'text-[#0F6E56]' : 'text-gray-500'}>
          {stats.words.toLocaleString('en-US')} words (need {GUIDE_MIN_WORDS}–{GUIDE_MAX_WORDS.toLocaleString('en-US')})
        </span>
        <span className={linksOk ? 'text-gray-500' : 'text-red-500'}>{stats.links}/{GUIDE_MAX_LINKS} links</span>
        <span className={imagesOk ? 'text-gray-500' : 'text-red-500'}>{stats.images}/{GUIDE_MAX_IMAGES} images</span>
      </div>
      {(uploadError || error) && <p className="text-xs text-red-500 mt-1">{uploadError || error}</p>}
    </div>
  )
}
