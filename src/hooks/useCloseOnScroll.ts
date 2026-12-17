import { useWindowEvent } from "@mantine/hooks"

/**
 * Closes a portaled dropdown once its anchor scrolls away, since the dropdown
 * would otherwise float past the scroll container's edge. Only a scroll of an
 * element containing the anchor counts: scrolling the dropdown's own list or
 * inside the anchor keeps it open. Without `onClose` scrolls are ignored.
 */
export function useCloseOnScroll(
	getAnchor: () => HTMLElement | null,
	onClose?: () => void,
) {
	function handleScroll({ target }: Event) {
		const anchor = getAnchor()

		if (
			onClose &&
			anchor &&
			target instanceof Node &&
			target.contains(anchor)
		) {
			onClose()
		}
	}

	// Capture phase: scroll does not bubble, so a scrolling modal body is
	// only seen here
	useWindowEvent("scroll", handleScroll, true)
}
