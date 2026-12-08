import "server-only"

import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

import { db, games } from "../db"
import { and, desc, eq } from "drizzle-orm"
import { createIdGenerator, UIMessage } from "ai"

export async function listGames() {
  const { userId, orgId } = await auth()

  if (!userId) {
    redirect(`/sign-in`)
  }

  if (!orgId) {
    redirect(`/choose-organisation`)
  }

  return db
    .select()
    .from(games)
    .where(eq(games.orgId, orgId))
    .orderBy(desc(games.createdAt))
}

// Postgres rejects a malformed uuid with an error rather than an empty result,
// so bad ids from the URL are filtered out before they reach the query.
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i



export async function getGame (id: string) {
 const { userId, orgId } = await auth()

  if (!userId) {
    redirect(`/sign-in`)
  }

  if (!orgId) {
    redirect(`/choose-organisation`)
  }

  if (!UUID_RE.test(id)) {
    return undefined;
  }

  const [game] = await db.select().from(games).where(and(eq(games.id, id), eq(games.orgId, orgId))).limit(1);

  return game;

}

export async function getGameForOwner(id: string) {
  const { userId, orgId } = await auth()

  if (!userId || !orgId) {
    return undefined
  }

  if (!UUID_RE.test(id)) {
    return undefined
  }

  const [game] = await db
    .select()
    .from(games)
    .where(and(eq(games.id, id), eq(games.orgId, orgId)))
    .limit(1)

  return game
}

export const generateMessageId = createIdGenerator({ prefix: "msg", size: 16 })


export async function saveGameMessages({
  gameId,
  orgId,
  messages,
  lastEventId,
  publicAccessToken,
}: {
  gameId: string
  orgId: string
  messages: UIMessage[]
  lastEventId?: string | null
  publicAccessToken?: string | null
}): Promise<void> {
  await db
    .update(games)
    .set({
      messages,
      ...(lastEventId !== undefined ? { lastEventId } : {}),
      ...(publicAccessToken !== undefined ? { publicAccessToken } : {}),
    })
    .where(and(eq(games.id, gameId), eq(games.orgId, orgId)))
}
