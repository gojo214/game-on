import { eq } from "drizzle-orm"
import type { UIMessage } from "ai"

import { db, games } from "@/lib/db"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getGameMessages(gameId: string): Promise<UIMessage[]> {
  if (!UUID_RE.test(gameId)) {
    return []
  }

  const [game] = await db
    .select({ messages: games.messages })
    .from(games)
    .where(eq(games.id, gameId))
    .limit(1)

  return game?.messages ?? []
}

/**
 * Replaces a game's chat thread.
 *
 * The thread is stored whole on every turn, so the caller passes the complete
 * message list rather than an append.
 */
export async function saveGameMessages({
  gameId,
  messages,
}: {
  gameId: string
  messages: UIMessage[]
}): Promise<void> {
  await db.update(games).set({ messages }).where(eq(games.id, gameId))
}


/**
 * Replaces a game's chat thread and the stream cursor for it.
 *
 * One statement, so the two can't diverge: a reload landing between separate
 * writes would resume from a cursor that points past messages the row doesn't
 * have yet, and replay the assistant turn on top of itself.
 */
export async function saveGameChatState({
  gameId,
  messages,
  lastEventId,
  publicAccessToken,
}: {
  gameId: string
  messages: UIMessage[]
  lastEventId?: string | null
  publicAccessToken?: string | null
}): Promise<void> {
  if (!UUID_RE.test(gameId)) {
    return
  }

  await db
    .update(games)
    .set({
      messages,
      ...(lastEventId !== undefined ? { lastEventId } : {}),
      ...(publicAccessToken !== undefined ? { publicAccessToken } : {}),
    })
    .where(eq(games.id, gameId))
}
