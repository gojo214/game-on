"use client"

import {
  ArrowRightIcon,
  ChevronDownIcon,
  GripIcon,
  SquareIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"

const models = ["Kimi K3", "Claude Opus 5", "GPT-5", "Gemini 3 Pro"]

type ChatComposerProps = {
  value: string
  onValueChange: (value: string) => void
  onSubmit: (value: string) => void | Promise<void>
  onStop?: () => void
  placeholder?: string
  disabled?: boolean
  isStreaming?: boolean
}

export function ChatComposer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  placeholder = "Describe the game you want to build...",
  disabled = false,
  isStreaming = false,
}: ChatComposerProps) {
  const prompt = value.trim();
  const canStop = isStreaming && !!onStop;
  const submitable = prompt.length > 0 && !disabled && !isStreaming;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!submitable) {
      return;
    }

    onSubmit(prompt);
  }


  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter keeps the newline.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }
  return (
    <div className="flex w-full flex-col gap-6">
      <form onSubmit={handleSubmit}>
        <InputGroup className="bg-popover">
          <InputGroupTextarea
            name="prompt"
            required
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Game idea"
            rows={1}
            disabled={disabled}
            className="field-sizing-content max-h-48 min-h-10"
          />
          <InputGroupAddon align="block-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <InputGroupButton>
                    <GripIcon />
                    Kimi K3
                    <ChevronDownIcon />
                  </InputGroupButton>
                }
              />
              <DropdownMenuContent className="w-auto">
                {models.map((model) => (
                  <DropdownMenuItem key={model}>{model}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              type={canStop ? "button" : "submit"}
              size="icon-lg"
              className="ml-auto rounded-full"
              disabled={canStop ? false : !submitable}
              aria-label={canStop ? "Stop generating" : "Send message"}
              onClick={canStop ? onStop : undefined}
            >
              {canStop ? <SquareIcon className="size-4 fill-current" /> : <ArrowRightIcon />}
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
