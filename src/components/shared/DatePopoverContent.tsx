import styled from "@emotion/styled"
import { useWindowEvent } from "@mantine/hooks"
import { type ComponentProps, useRef } from "react"
import { PopoverContent } from "../ui/popover"

interface DatePopoverContentProps
	extends ComponentProps<typeof PopoverContent> {
	onClose: () => void
}

/** Popover content for date pickers that closes when the page behind it scrolls. */
function DatePopoverContent({ onClose, ...props }: DatePopoverContentProps) {
	const contentRef = useRef<HTMLDivElement>(null)
	const isClosedByScroll = useRef(false)

	function handleScroll(event: Event) {
		const content = contentRef.current
		// Content is null while the popover is closed
		if (!content || content.contains(event.target as Node)) {
			return
		}
		isClosedByScroll.current = true
		onClose()
	}

	// Returning focus to the trigger would scroll it back into view mid-scroll
	function handleCloseAutoFocus(event: Event) {
		if (isClosedByScroll.current) {
			event.preventDefault()
		}
		isClosedByScroll.current = false
	}

	// Scroll events don't bubble, so they are caught in the capture phase
	useWindowEvent("scroll", handleScroll, true)

	return (
		<Content
			ref={contentRef}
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
