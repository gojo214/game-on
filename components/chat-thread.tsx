
import { UserAvatar } from "@clerk/nextjs"
import Image from "next/image"

import { ChatComposer } from "@/components/chat-composer"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"

const messages = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hey! Tell me what kind of game you want to build and I'll put a playable version together.",
  },
  {
    id: "idea",
    role: "user",
    content:
      "A neon arcade racer where I drift through a rainy city at night.",
  },
  {
    id: "plan",
    role: "assistant",
    content:
      "Nice. I'm setting up a third-person racer with wet road reflections, drift scoring, and a lap timer. Sound right?",
  },
  {
    id: "detail",
    role: "user",
    content: "Yes — and put a boost pad on every straight.",
  },
  {
    id: "ready",
    role: "assistant",
    content:
      "Done. The car physics, city track, HUD, and boost pads are ready. Hit preview when you want to drive.",
  },
] as const

export function ChatThread({
  gameId,
  initialMessages,
}: {
  gameId: string
  initialMessages: []
}) {
  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <div className="flex h-svh flex-col">
        <MessageScroller className="flex-1">
          <MessageScrollerViewport aria-label="Conversation">
            <MessageScrollerContent className="mx-auto w-full max-w-3xl px-4 py-6">
              {messages.map((message, index) => {
                const isUser = message.role === "user"

                return (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor={index === messages.length - 1}
                  >
                    <Message align={isUser ? "end" : "start"}>
                      {isUser ? (
                        <MessageAvatar>
                          <UserAvatar />
                        </MessageAvatar>
                      ) : (
                        <MessageAvatar>
                          <Image
                            src="/logo.svg"
                            alt="Gameon"
                            width={32}
                            height={32}
                            unoptimized
                            className="size-8 object-contain bg-transparent rounded-lg"
                          />
                        </MessageAvatar>
                      )}
                      <MessageContent>
                        <Bubble
                          align={isUser ? "end" : "start"}
                          variant={isUser ? "default" : "secondary"}
                        >
                          <BubbleContent>{message.content}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
        <div className="border-t bg-background p-4">
          <div className="mx-auto w-full max-w-3xl">
            <ChatComposer />
          </div>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
