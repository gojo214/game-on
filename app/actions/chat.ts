"use server";

import { auth as clerkAuth } from "@clerk/nextjs/server";
import { auth } from "@trigger.dev/sdk";
import { chat, type ChatStartSessionParams } from "@trigger.dev/sdk/ai";

import { getGameForOwner } from "@/lib/games/queries";
import type { myChat } from "@/trigger/chat";

const start = chat.createStartSessionAction<typeof myChat>("my-chat");

async function requireGameOwner(chatId: string) {
  const { userId, orgId } = await clerkAuth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  const game = await getGameForOwner(chatId);

  if (!game) {
    throw new Error("Not found");
  }

  return game;
}

export async function startChatSession(params: ChatStartSessionParams<typeof myChat>) {
  await requireGameOwner(params.chatId);
  return start(params);
}

// The transport calls this on 401/403 to refresh the session token.
export async function mintChatAccessToken(chatId: string) {
  await requireGameOwner(chatId);

  return auth.createPublicToken({
    scopes: {
      read: { sessions: chatId },
      write: { sessions: chatId },
    },
    expirationTime: "1h",
  });
}
