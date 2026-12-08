import { google } from "@ai-sdk/google"
import { auth } from "@clerk/nextjs/server"
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  validateUIMessages,
  type UIMessage,
} from "ai"
import { and, eq } from "drizzle-orm"
import { generateMessageId, saveGameMessages } from '@/lib/games/queries'
import { db, games } from "@/lib/db"
import { getGame } from "@/lib/games/queries"

export const maxDuration = 30

export async function POST(req: Request) {
  const { userId, orgId } = await auth()

  if (!userId || !orgId) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { messages, gameId }: { messages: UIMessage[]; gameId: string } =
    await req.json()

  if (!gameId) {
    return new Response("Not found", { status: 400 })
  }

 const game = await getGame(gameId);


  if (!game) {
    return new Response("Not Found", { status: 404 })
  }

    // The thread is persisted, so guard the shape of what gets written back.
  const validatedMessages = await validateUIMessages({ messages })

  const result = streamText({
  model: google("gemini-3.5-flash"),
    instructions:
      "You are sandbox, an assistant that helps people design 3D browser games.",
    messages: await convertToModelMessages(messages),
  })

   // Run the stream to completion even if the client goes away, so the turn is
  // still saved.
  result.consumeStream()
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: validatedMessages,
      generateMessageId,
      onEnd: async ({ messages }) => {
        saveGameMessages({ gameId:game.id, orgId, messages})
      },
    }),
  })
}
