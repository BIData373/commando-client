import styled from "@emotion/styled"
import { useWindowEvent } from "@mantine/hooks"
import type { ComponentProps, RefObject } from "react"
import { PopoverContent } from "../ui/popover"

interface DatePopoverContentProps
	extends ComponentProps<typeof PopoverContent> {
	triggerRef: RefObject<HTMLElement | null>
	onClose: () => void
}

function DatePopoverContent({
	triggerRef,
	onClose,
	...props
}: DatePopoverContentProps) {
	useWindowEvent("scroll", onClose, true)

	// Radix's default focus return scrolls the page back to the trigger
	function handleCloseAutoFocus(event: Event) {
		event.preventDefault()
		triggerRef.current?.focus({ preventScroll: true })
	}

	return (
		<Content
			align="start"
			sideOffset={4}
			onCloseAutoFocus={handleCloseAutoFocus}
			{...props}
		/>
	)
}

export default DatePopoverContent

const Content = styled(PopoverContent)`
  width: auto;
  padding: 0;
  z-index: var(--z-dropdown);
`
