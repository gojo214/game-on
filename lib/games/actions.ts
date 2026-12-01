"use server"

import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { db, games } from "../db"

export async function createGame(formData: FormData) {
  const { orgId } = await auth()
  if (!orgId) {
    redirect(`/choose-organisation`)
  }

  const prompt = formData.get("prompt")
  const title = typeof prompt === "string" ? prompt.trim() : ""

  if (!title) {
    return
  }

  const [newGame] = await db.insert(games).values({
    orgId,
    title,
  }).returning()

  redirect(`/games/${newGame.id}`)
}
