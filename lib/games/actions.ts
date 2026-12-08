"use server"

import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

import { db, games } from "../db"
import { google } from "@ai-sdk/google"
import { generateText } from "ai"
import { generateMessageId } from "./queries"
import { refresh } from "next/cache"


const TITLE_MAX_LENGTH = 80

function truncate(title: string) {
  return title.length > TITLE_MAX_LENGTH
    ? `${title.slice(0, TITLE_MAX_LENGTH - 1).trimEnd()}…`
    : title
}


async function generateTitle(prompt: string) {
  try {
    const { text } = await generateText({
      model: google("gemini-3.5-flash"),
      instructions:
        "You name games from the prompt that created them. Reply with a title " +
        "of at most four words in title case. No quotes, no punctuation at the " +
        "end, no explanation — the title only.",
      prompt,
      maxOutputTokens: 32,
    })

    // Models like to wrap a bare title in quotes even when told not to.
    const title = text.trim().replace(/^["'“”]+|["'“”]+$/g, "")

    return title || truncate(prompt)
  } catch {
    return truncate(prompt)
  }
}

export async function createGame(prompt: string) {
  const { orgId } = await auth()
  if (!orgId) {
    redirect(`/choose-organisation`)
  }

    const trimmedPrompt = typeof prompt === "string" ? prompt.trim() : ""

  if (!trimmedPrompt) {
    return
  }

  const [game] = await db
    .insert(games)
    .values({
      orgId,
      title: truncate(await generateTitle(trimmedPrompt)),
      messages: [
        {
          id: generateMessageId(),
          role: "user",
          parts: [{ type: "text", text: trimmedPrompt }],
        },
      ],
    })
    .returning({ id: games.id })

    refresh();
    
    redirect(`/games/${game.id}`)
}
