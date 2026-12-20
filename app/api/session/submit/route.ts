import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { sessionErrorResponse } from '@/lib/game/http';
import { getIdentity } from '@/lib/game/identity';
import { finishSession } from '@/lib/game/session';
import { TODAY_LEADERBOARD_TAG } from '@/lib/guestCache';

const bodySchema = z.object({
  sessionId: z.number().int().positive(),
  letters: z.array(z.array(z.string().max(1).nullable())),
});

export async function POST(req: Request): Promise<NextResponse> {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
  try {
    const identity = await getIdentity();
    const result = await finishSession(getDb(), { ...parsed.data, identity });
    // Misafirlere önbellekten gösterilen bugünkü sıralama, yeni bitirişle
    // birlikte tazelensin (bkz. lib/guestCache.ts).
    revalidateTag(TODAY_LEADERBOARD_TAG);
    return NextResponse.json(result);
  } catch (err) {
    const res = sessionErrorResponse(err);
    if (res) return res;
    throw err;
  }
}
