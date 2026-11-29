import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"
import { SACMS_TAG, cacheEnabled, webhookSecret } from "@/lib/sacms/cache"
import { isContentChangeEvent, verifyWebhookSignature } from "@/lib/sacms/webhook"

// POST /api/revalidate: SaCMS webhook → expire the cached SaCMS reads.
// Part of the optional cache module (SACMS_CACHE=1). Point the SaCMS webhook
// at https://<your-site>/api/revalidate with the secret in SACMS_WEBHOOK_SECRET.
export async function POST(request: Request) {
  const secret = webhookSecret()
  if (!secret) {
    return NextResponse.json({ error: "Webhook belum dikonfigurasi (SACMS_WEBHOOK_SECRET kosong)." }, { status: 503 })
  }
  const rawBody = await request.text()
  if (!verifyWebhookSignature(rawBody, request.headers.get("x-webhook-signature"), secret)) {
    return NextResponse.json({ error: "Tanda tangan tidak valid." }, { status: 401 })
  }
  const event = request.headers.get("x-webhook-event")
  if (!isContentChangeEvent(event)) {
    return NextResponse.json({ revalidated: false, event, reason: "Event ini tidak mengubah konten publik." })
  }
  if (!cacheEnabled()) {
    return NextResponse.json({ revalidated: false, event, reason: "Cache tidak aktif (SACMS_CACHE bukan 1); konten sudah dibaca langsung." })
  }
  // A webhook is not a Server Action, so updateTag is not available here.
  // { expire: 0 } makes the next request read SaCMS instead of stale data.
  revalidateTag(SACMS_TAG, { expire: 0 })
  return NextResponse.json({ revalidated: true, event, tag: SACMS_TAG })
}
