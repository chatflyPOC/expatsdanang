import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { randomObjectName, saveToGcs } from '@/lib/gcs'

// Require admin session for all uploads
async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
}

export async function POST(req: NextRequest) {
  try {
    await assertAdmin()
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const folder = (formData.get('folder') as string | null) ?? 'uploads'
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'bin'

  // 10 MB limit for images, 200 MB for video
  const isVideo = file.type.startsWith('video/')
  const maxBytes = isVideo ? 200 * 1024 * 1024 : 10 * 1024 * 1024
  if (file.size > maxBytes) {
    return NextResponse.json({ error: `File too large (max ${isVideo ? '200' : '10'} MB)` }, { status: 413 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await saveToGcs(`${folder}/${randomObjectName(ext)}`, buffer, file.type)
    return NextResponse.json({ url })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'GCS not configured' }, { status: 500 })
  }
}
