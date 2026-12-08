import { google } from "@ai-sdk/google";
import { chat, upsertIncomingMessage } from "@trigger.dev/sdk/ai";

import { getGameMessages, saveGameChatState, saveGameMessages } from "@/lib/games/chat-store";

export const myChat = chat.agent({
  id: "my-chat",
  hydrateMessages: async ({ chatId, trigger, incomingMessages }) => {
    const stored = await getGameMessages(chatId);

    // Pushes a fresh user message; no-ops on tool-approval continuations.
    if (upsertIncomingMessage(stored, { trigger, incomingMessages })) {
      await saveGameMessages({
        gameId: chatId,
        messages: stored,
      });
    }

    return stored;
  },
  onTurnComplete: async ({ chatId, uiMessages, chatAccessToken, lastEventId }) => {
    // One transaction: persist the final messages and the resume cursor together.
    await saveGameChatState({
      gameId: chatId,
      messages: uiMessages,
      lastEventId,
      publicAccessToken: chatAccessToken,
    });
  },
  run: async ({ messages, signal, streamText }) => {
    return streamText({
      model: google("gemini-3.5-flash"),
      instructions:
        "You are sandbox, an assistant that helps people design 3D browser games.",
      messages,
      abortSignal: signal,
    });
  },
});
