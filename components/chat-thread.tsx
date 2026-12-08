"use client"

import { useChat } from "@ai-sdk/react"
import { UserAvatar } from "@clerk/nextjs"
import type { UIMessage } from "ai"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { useTriggerChatTransport } from "@trigger.dev/sdk/chat/react"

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
import { mintChatAccessToken, startChatSession } from "@/app/actions/chat"
import type { myChat } from "@/trigger/chat"

export function ChatThread({
  gameId,
  initialMessages,
  initialLastEventId,
  initialPublicAccessToken,
}: {
  gameId: string
  initialMessages: UIMessage[]
  initialLastEventId?: string | null
  initialPublicAccessToken?: string | null
}) {
  const [prompt, setPrompt] = useState("")
  const transport = useTriggerChatTransport<typeof myChat>({
    task: "my-chat",
    accessToken: ({ chatId }) => mintChatAccessToken(chatId),
    startSession: ({ chatId, clientData }) => startChatSession({ chatId, clientData }),
    sessions:
      initialLastEventId && initialPublicAccessToken
        ? {
            [gameId]: {
              publicAccessToken: initialPublicAccessToken,
              lastEventId: initialLastEventId,
            },
          }
        : undefined,
  })
  const { messages, sendMessage, status, stop: aiStop } = useChat({
    id: gameId,
    messages: initialMessages,
    transport,
    resume: initialMessages.length > 0,
  })

 // A game is created with its opening prompt already stored as the thread's
  // first message, so a new thread arrives with a user turn and no reply. Ask
  // for that reply once per game: `sendMessage()` with no argument submits the
  // messages already in the thread instead of appending another one.
  const submittedGameId = useRef<string | null>(null)

  useEffect(() => {
    if (submittedGameId.current === gameId) {
      return
    }

    submittedGameId.current = gameId

    if (initialMessages.at(-1)?.role === "user") {
      sendMessage()
    }
  }, [gameId, initialMessages, sendMessage])

  function handleSubmit(value: string) {
    sendMessage({ text: value })
    setPrompt("")
  }

  function handleStop() {
    aiStop()
    transport.stopGeneration(gameId)
  }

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
                          <BubbleContent>
                            {message.parts.map((part, partIndex) =>
                              part.type === "text" ? (
                                <span
                                  key={`${message.id}-${partIndex}`}
                                  className="whitespace-pre-wrap"
                                >
                                  {part.text}
                                </span>
                              ) : null,
                            )}
                          </BubbleContent>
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
            <ChatComposer
              value={prompt}
              onValueChange={setPrompt}
              onSubmit={handleSubmit}
              onStop={handleStop}
              placeholder="Describe changes or ask a question..."
              disabled={status !== "ready"}
              isStreaming={status === "streaming" || status === "submitted"}
            />
          </div>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
