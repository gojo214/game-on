import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import "server-only"
import { db, games } from "../db"
import { desc, eq } from "drizzle-orm"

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
