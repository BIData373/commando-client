import { useWindowEvent } from "@mantine/hooks"
import type { RefObject } from "react"

/**
 * Closes a portaled dropdown once its anchor scrolls away, since the dropdown
 * would otherwise stay put. Only a scroll of an element containing the anchor
 * counts: scrolling the dropdown's own list or inside the anchor keeps it open.
 */
export function useCloseOnScroll(
	anchorRef: RefObject<HTMLElement | null>,
	isOpen: boolean,
	onClose: () => void,
) {
	function handleScroll({ target }: Event) {
		const anchor = anchorRef.current

		if (isOpen && anchor && target instanceof Node && target.contains(anchor)) {
			onClose()
		}
	}

	// Capture phase: scroll does not bubble, so a scrolling modal body is
	// only seen here
	useWindowEvent("scroll", handleScroll, true)
}
