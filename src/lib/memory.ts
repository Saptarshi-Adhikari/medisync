import { Geniffy } from 'geniffy';

// Single shared Geniffy client per server process (reads GENIFFY_API_KEY).
// Lazy-initialized so build-time module evaluation never fails when the key is absent.
let sharedClient: Geniffy | null = null;

function getClient(): Geniffy {
  if (!sharedClient) {
    if (!process.env.GENIFFY_API_KEY) {
      throw new Error('GENIFFY_API_KEY is not configured on the server.');
    }
    sharedClient = new Geniffy();
  }
  return sharedClient;
}

function logGeniffyError(action: string, error: unknown): void {
  const err = error as {
    message?: string;
    status?: number;
    requestId?: string;
    headers?: { get?: (name: string) => string | null };
  };
  const requestId =
    err?.requestId ||
    err?.headers?.get?.('x-request-id') ||
    err?.headers?.get?.('X-Request-ID') ||
    'unknown';
  console.error(`[Geniffy:${action}] error (X-Request-ID: ${requestId}):`, err?.message || error);
}

/**
 * Returns the isolated Geniffy memory space for a single authenticated user.
 */
export function spaceFor(userId: string) {
  const cleanId = userId.trim();
  if (!cleanId) {
    throw new Error('userId is required to access a Geniffy memory space.');
  }
  return getClient().space(`user_${cleanId}`);
}

/**
 * Recalls relevant memory notes for a user before the AI responds.
 */
export async function recall(userId: string, cue: string): Promise<string> {
  try {
    const briefing = await spaceFor(userId).briefing({ cue });
    if (typeof briefing === 'string' && briefing.trim().length > 0) {
      return briefing;
    }
    if (briefing && typeof briefing === 'object') {
      const text = JSON.stringify(briefing);
      if (text && text !== '{}' && text !== '[]') return text;
    }
    return 'Nothing is known about this user yet.';
  } catch (error) {
    logGeniffyError('recall', error);
    return 'Nothing is known about this user yet.';
  }
}

/**
 * Saves ONLY what the user said (never model guesses or assistant replies).
 */
export async function remember(userId: string, userMessage: string): Promise<string | null> {
  const content = userMessage.trim();
  if (!content) return null;
  try {
    const source = await spaceFor(userId).memories.add({
      messages: [{ role: 'user', content }],
    });
    return (source as { id?: string } | undefined)?.id ?? null;
  } catch (error) {
    logGeniffyError('remember', error);
    return null;
  }
}

/**
 * Returns the user's current memory context for the "What do you remember?" view.
 */
export async function getContext(userId: string): Promise<unknown> {
  try {
    const mem = spaceFor(userId) as unknown as {
      context?: () => Promise<unknown>;
      briefing: (args?: { cue?: string }) => Promise<unknown>;
    };
    if (typeof mem.context === 'function') {
      return await mem.context();
    }
    return await mem.briefing({});
  } catch (error) {
    logGeniffyError('getContext', error);
    throw error;
  }
}

/**
 * Corrects a specific memory when the user flags it as wrong.
 */
export async function correctMemory(userId: string, id: number | string, text: string): Promise<unknown> {
  try {
    return await spaceFor(userId).memories.correct(Number(id), text);
  } catch (error) {
    logGeniffyError('correctMemory', error);
    throw error;
  }
}

/**
 * Completely erases a user's Geniffy memory space ("Forget me").
 */
export async function forget(userId: string): Promise<void> {
  const cleanId = userId.trim();
  if (!cleanId) return;
  try {
    await getClient().forgetSpace(`user_${cleanId}`);
  } catch (error) {
    logGeniffyError('forget', error);
    throw error;
  }
}
