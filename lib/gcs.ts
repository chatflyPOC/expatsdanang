import { Storage } from '@google-cloud/storage'

/**
 * Google Cloud Storage access for uploads. Public read is granted at the
 * bucket level (allUsers → Storage Object Viewer), so a saved object is
 * reachable at its public URL straight away.
 */

export function gcsBucketName(): string | undefined {
  return process.env.GCS_BUCKET_NAME
}

/** Public URL prefix for objects under `folder` in our bucket. */
export function gcsPublicPrefix(folder = ''): string {
  return `https://storage.googleapis.com/${gcsBucketName()}/${folder}`
}

function getStorage(): Storage {
  const projectId = process.env.GCS_PROJECT_ID
  const clientEmail = process.env.GCS_CLIENT_EMAIL
  const privateKey = process.env.GCS_PRIVATE_KEY?.replace(/\\n/g, '\n')
  if (!projectId || !gcsBucketName() || !clientEmail || !privateKey) {
    throw new Error(
      'Missing GCS environment variables: GCS_PROJECT_ID, GCS_BUCKET_NAME, GCS_CLIENT_EMAIL, GCS_PRIVATE_KEY'
    )
  }
  return new Storage({ projectId, credentials: { client_email: clientEmail, private_key: privateKey } })
}

/** Saves bytes and returns the object's public URL. Throws if GCS is not configured. */
export async function saveToGcs(objectPath: string, bytes: Buffer, contentType: string): Promise<string> {
  const storage = getStorage()
  await storage
    .bucket(gcsBucketName()!)
    .file(objectPath)
    .save(bytes, { metadata: { contentType }, resumable: false })
  return gcsPublicPrefix(objectPath)
}

export function randomObjectName(ext: string): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
}
