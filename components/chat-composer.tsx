"use client"

import { ArrowRightIcon, ChevronDownIcon, Gamepad2Icon, GripIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { suggestions } from "@/lib/utils"
import { createGame } from "@/lib/games/actions"


const models = ["Kimi K3", "Claude Opus 5", "GPT-5", "Gemini 3 Pro"]

export function ChatComposer() {
  return (
    <div className="flex w-full flex-col gap-6">
      <form action={createGame}>
      <InputGroup className="bg-popover">
        <InputGroupTextarea
          name="prompt"
          required
          placeholder="Describe the game you want to build..."
          aria-label="Game idea"
          rows={1}
          className="field-sizing-content max-h-48 min-h-10"
        />
        <InputGroupAddon align="block-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={  <InputGroupButton>
                    <GripIcon />
                    Kimi K3
                    <ChevronDownIcon />
                  </InputGroupButton>}
            >
              <Gamepad2Icon />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-auto">
                {models.map((model) => (
                  <DropdownMenuItem key={model}>{model}</DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button type="submit" size="icon-lg" className="ml-auto rounded-full">
            <ArrowRightIcon />
          </Button>
        </InputGroupAddon>
      </InputGroup>

      </form>
      <div className="flex flex-wrap justify-center gap-2">
        {suggestions.map(({ icon: Icon, label }) => (
          <Button
            key={label}
            variant={"outline"}
            size={"sm"}
            className="rounded-full font-normal text-muted-foreground"
          >
            <Icon />
            <span>{label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
