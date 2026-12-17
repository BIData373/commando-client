import * as React from "react"
import { useMergedRef } from "@mantine/hooks"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "src/lib/utils"
import { useCloseOnScroll } from "src/hooks/useCloseOnScroll"

interface PopoverElements {
  anchorRef: React.RefObject<HTMLElement | null>
  triggerRef: React.RefObject<HTMLElement | null>
}

interface PopoverContentProps
  extends React.ComponentProps<typeof PopoverPrimitive.Content> {
  /** Called to close the dropdown when a container of its anchor (or trigger) scrolls */
  closeWhenDetached?: () => void
}

const PopoverElementsContext = React.createContext<PopoverElements | null>(null)

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const anchorRef = React.useRef<HTMLElement>(null)
  const triggerRef = React.useRef<HTMLElement>(null)

  return (
    <PopoverElementsContext.Provider value={{ anchorRef, triggerRef }}>
      <PopoverPrimitive.Root data-slot="popover" {...props} />
    </PopoverElementsContext.Provider>
  )
}

function PopoverTrigger({
  ref,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  const elements = React.useContext(PopoverElementsContext)
  const mergedRef = useMergedRef(ref, elements?.triggerRef)

  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      ref={mergedRef}
      {...props}
    />
  )
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ref,
  closeWhenDetached,
  ...props
}: PopoverContentProps) {
  const elements = React.useContext(PopoverElementsContext)
  const [contentNode, setContentNode] = React.useState<HTMLDivElement | null>(
    null
  )
  const mergedRef = useMergedRef(ref, setContentNode)

  // Radix positions against the Anchor when there is one, else the Trigger
  function getAnchor() {
    return elements?.anchorRef.current ?? elements?.triggerRef.current ?? null
  }

  // Listens only while the content is mounted, i.e. open
  useCloseOnScroll(getAnchor, contentNode ? closeWhenDetached : undefined)

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        ref={mergedRef}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 flex w-72 origin-(--radix-popover-content-transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor({
  ref,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  const elements = React.useContext(PopoverElementsContext)
  const mergedRef = useMergedRef(ref, elements?.anchorRef)

  return (
    <PopoverPrimitive.Anchor
      data-slot="popover-anchor"
      ref={mergedRef}
      {...props}
    />
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <div
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
