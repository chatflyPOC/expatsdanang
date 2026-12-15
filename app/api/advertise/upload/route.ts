import { NextRequest, NextResponse } from 'next/server'
import { UPLOAD_MAX_BYTES } from '@/lib/advertise'
import { SUBMISSION_UPLOAD_FOLDER } from '@/lib/advertise-server'
import { randomObjectName, saveToGcs } from '@/lib/gcs'
import { clientIp, rateLimit } from '@/lib/rate-limit'

/**
 * Public photo upload for the paid-submission forms.
 *
 * Unlike /api/upload this needs no login, so it accepts far less: images only,
 * 5 MB, into one folder. The type is decided from the file's first bytes, not
 * from the browser-supplied MIME type or extension, so an HTML file renamed to
 * .jpg is refused rather than stored and served from our bucket.
 */

function detectImage(bytes: Buffer): { ext: string; type: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', type: 'image/jpeg' }
  }
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: 'png', type: 'image/png' }
  }
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    return { ext: 'webp', type: 'image/webp' }
  }
  return null
}

export async function POST(req: NextRequest) {
  if (!rateLimit(`adv-upload:${clientIp(req.headers)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many uploads — please wait a few minutes.' }, { status: 429 })
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  if (file.size > UPLOAD_MAX_BYTES) {
    return NextResponse.json({ error: 'Photo too large (max 5 MB)' }, { status: 413 })
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  const image = detectImage(bytes)
  if (!image) {
    return NextResponse.json({ error: 'Use a JPG, PNG or WebP photo' }, { status: 415 })
  }

  const month = new Date().toISOString().slice(0, 7)
  try {
    const url = await saveToGcs(
      `${SUBMISSION_UPLOAD_FOLDER}${month}/${randomObjectName(image.ext)}`,
      bytes,
      image.type
    )
    return NextResponse.json({ url })
  } catch (e) {
    console.error('[advertise/upload]', e)
    return NextResponse.json({ error: 'Upload failed, please try again' }, { status: 500 })
  }
}
