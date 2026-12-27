import styled from "@emotion/styled"
import { findLastIndex, isEqual, last, takeWhile } from "lodash"
import { type ReactElement, useLayoutEffect, useRef, useState } from "react"

interface OverflowRowProps {
	items: ReactElement[]
	renderOverflow: (
		remaining: number,
		hiddenItems: ReactElement[],
	) => ReactElement
	gap?: number
	preserveOrder?: boolean
	/** Lines the items may wrap across before the rest collapse into the overflow indicator */
	maxLines?: number
}

interface LinePlacement {
	line: number
	lineWidth: number
}

interface RowLayout {
	itemCount: number
	order: number[]
	visibleCount: number
}

function identityLayout(items: ReactElement[]): RowLayout {
	return {
		itemCount: items.length,
		order: items.map((_, i) => i),
		visibleCount: items.length,
	}
}

/**
 * Places an item after the previous one the way `flex-wrap` does: on the same line
 * if it fits, otherwise at the start of the next line.
 */
function placeItem(
	previous: LinePlacement | undefined,
	width: number | undefined,
	containerWidth: number,
	gap: number,
): LinePlacement {
	// An unmeasured item or one wider than a whole line never fits, and neither does anything after it
	if (width === undefined || width > containerWidth) {
		return { line: Infinity, lineWidth: 0 }
	}

	if (!previous) {
		return { line: 0, lineWidth: width }
	}

	const widthOnLine = previous.lineWidth + gap + width

	return widthOnLine <= containerWidth
		? { line: previous.line, lineWidth: widthOnLine }
		: { line: previous.line + 1, lineWidth: width }
}

/**
 * Places items into lines, keeps the ones within `maxLines`, then drops items from
 * the end until the overflow indicator fits after the last one on the last line.
 */
function packByWidth(
	order: number[],
	widths: (number | undefined)[],
	containerWidth: number,
	overflowWidth: number,
	gap: number,
	maxLines: number,
): { order: number[]; visibleCount: number } {
	const placements = order.reduce<LinePlacement[]>((placed, itemIndex) => {
		placed.push(placeItem(last(placed), widths[itemIndex], containerWidth, gap))
		return placed
	}, [])

	const fitting = takeWhile(placements, ({ line }) => line < maxLines)

	if (fitting.length === order.length) {
		return { order, visibleCount: order.length }
	}

	const lastWithRoomForOverflow = findLastIndex(
		fitting,
		({ line, lineWidth }) =>
			line < maxLines - 1 || lineWidth + overflowWidth <= containerWidth,
	)

	return { order, visibleCount: lastWithRoomForOverflow + 1 }
}

export function OverflowRow({
	items,
	renderOverflow,
	gap = 8,
	preserveOrder = false,
	maxLines = 1,
}: OverflowRowProps) {
	const [measured, setMeasured] = useState<RowLayout | null>(null)

	const layout =
		measured?.itemCount === items.length ? measured : identityLayout(items)

	const containerRef = useRef<HTMLDivElement>(null)
	const itemRefs = useRef<(HTMLElement | null)[]>([])
	const overflowEl = useRef<HTMLElement | null>(null)

	useLayoutEffect(() => {
		const container = containerRef.current
		if (!container) return

		function recalculate() {
			if (!container) {
				return
			}

			const containerWidth = container.offsetWidth
			const overflowWidth = overflowEl.current
				? overflowEl.current.offsetWidth + gap
				: 0

			const widths = itemRefs.current
				.slice(0, items.length)
				.map((el) => el?.offsetWidth)

			const order = preserveOrder
				? widths.map((_, i) => i)
				: widths
						.map((_, i) => i)
						.sort((a, b) => (widths[a] ?? Infinity) - (widths[b] ?? Infinity))

			const next = {
				itemCount: items.length,
				...packByWidth(
					order,
					widths,
					containerWidth,
					overflowWidth,
					gap,
					maxLines,
				),
			}

			// The observer fires once on attach; bail out so that doesn't re-render
			setMeasured((previous) => (isEqual(previous, next) ? previous : next))
		}

		recalculate()

		const ro = new ResizeObserver(recalculate)
		ro.observe(container)

		return () => ro.disconnect()
	}, [items, gap, preserveOrder, maxLines])

	const remaining = items.length - layout.visibleCount
	const isFullyVisible = remaining === 0
	const hiddenItems = layout.order
		.slice(layout.visibleCount)
		.sort((a, b) => a - b)
		.map((itemIndex) => items[itemIndex])

	return (
		<Row ref={containerRef} $gap={gap} $wrap={maxLines > 1} data-overflow-row>
			{layout.order.map((itemIndex, rank) => {
				const item = items[itemIndex]

				return (
					<ItemWrap
						key={item.key ?? itemIndex}
						$hidden={rank >= layout.visibleCount}
						ref={(el: HTMLSpanElement | null) => {
							itemRefs.current[itemIndex] = el
						}}
					>
						{item}
					</ItemWrap>
				)
			})}

			<OverflowIndicator
				ref={(el: HTMLElement | null) => {
					overflowEl.current = el
				}}
				$hidden={isFullyVisible}
				aria-hidden={isFullyVisible || undefined}
				data-overflow-indicator
			>
				{renderOverflow(
					isFullyVisible ? items.length : remaining,
					isFullyVisible ? items : hiddenItems,
				)}
			</OverflowIndicator>
		</Row>
	)
}

const Row = styled.div<{ $gap: number; $wrap: boolean }>`
  position: relative;
  display: flex;
  flex-wrap: ${({ $wrap }) => ($wrap ? "wrap" : "nowrap")};
  overflow: hidden;
  width: 100%;
  gap: ${({ $gap }) => $gap}px;
`

const ItemWrap = styled.span<{ $hidden: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  min-width: 0;

  ${({ $hidden }) =>
		$hidden &&
		`
    position: absolute;
    visibility: hidden;
    pointer-events: none;
  `}
`

const OverflowIndicator = styled.span<{ $hidden: boolean }>`
  display: inline-flex;
  flex-shrink: 0;

  ${({ $hidden }) =>
		$hidden &&
		`
    position: absolute;
    visibility: hidden;
    pointer-events: none;
  `}
`
