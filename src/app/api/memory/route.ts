import { NextResponse } from 'next/server';
import { authenticateDashboardUser } from '@/lib/deviceAuth';
import { correctMemory, forget, getContext, remember } from '@/lib/memory';

export const runtime = 'nodejs';

/**
 * POST /api/memory — Save a user note into the authenticated user's Geniffy space.
 */
export async function POST(req: Request) {
  const actor = await authenticateDashboardUser(req);
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { text?: string };
    const text = (body.text || '').trim();
    if (!text) {
      return NextResponse.json({ error: 'text is required.' }, { status: 400 });
    }
    const sourceId = await remember(actor.uid, text);
    return NextResponse.json({ success: Boolean(sourceId), sourceId, space: `user_${actor.uid}` });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json(
      { error: err.message || 'Failed to save memory.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/memory — "What do you remember?" view for the authenticated user.
 */
export async function GET(req: Request) {
  const actor = await authenticateDashboardUser(req);
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const context = await getContext(actor.uid);
    return NextResponse.json({ success: true, space: `user_${actor.uid}`, context });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json(
      { error: err.message || 'Failed to load memory context.' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/memory — Correct an inaccurate memory entry for the authenticated user.
 */
export async function PATCH(req: Request) {
  const actor = await authenticateDashboardUser(req);
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { id?: string; text?: string };
    if (!body.id?.trim() || !body.text?.trim()) {
      return NextResponse.json({ error: 'Both id and text are required.' }, { status: 400 });
    }
    const result = await correctMemory(actor.uid, body.id.trim(), body.text.trim());
    return NextResponse.json({ success: true, result });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json(
      { error: err.message || 'Failed to correct memory.' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/memory — "Forget me": erases the authenticated user's Geniffy space.
 */
export async function DELETE(req: Request) {
  const actor = await authenticateDashboardUser(req);
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    await forget(actor.uid);
    return NextResponse.json({ success: true, forgotten: true, space: `user_${actor.uid}` });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json(
      { error: err.message || 'Failed to forget memory space.' },
      { status: 500 }
    );
  }
}
