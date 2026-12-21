import { useCallback, useState } from "react"
import { flushSync } from "react-dom"
import {
	getTextFillLayout,
	TABLE_ROW_HEIGHT,
	TEXT_FILL_ATTR,
	type TextFillLayout,
} from "src/functions/cell-text-fill"
import { useTaskTable } from "src/providers/TaskTableProvider"

interface TextFillResult<TElement extends HTMLElement> {
	layout: TextFillLayout | null
	rootProps: {
		ref: (root: TElement | null) => (() => void) | undefined
		[TEXT_FILL_ATTR]: "" | undefined
	}
}

function getCoveredRows(td: HTMLTableCellElement): HTMLTableRowElement[] {
	const row = td.closest("tr")
	const section = td.closest("tbody")
	if (!row || !section) return []

	const { sectionRowIndex } = row

	return Array.from(section.rows).slice(
		sectionRowIndex,
		sectionRowIndex + td.rowSpan,
	)
}

/**
 * Height a cell's text may fill: from the first covered row that starts at or below
 * the root, down to the cell's bottom. A sticky root that scrolled into the cell gets
 * only the rows still fully visible, so its text changes once per row scrolled past.
 */
function getFillHeight(td: HTMLTableCellElement, root: HTMLElement): number {
	const rootTop = root.getBoundingClientRect().top

	// The 1px tolerance absorbs sub-pixel borders that put the root just below its own row's top
	const firstFullRowTop = getCoveredRows(td)
		.map((row) => row.getBoundingClientRect().top)
		.find((rowTop) => rowTop >= rootTop - 1)

	if (firstFullRowTop === undefined) return TABLE_ROW_HEIGHT

	return Math.max(
		td.getBoundingClientRect().bottom - firstFullRowTop,
		TABLE_ROW_HEIGHT,
	)
}

/**
 * Lets a text cell fill the height its row reached instead of a single row. Active in
 * a merged cell, and in every cell while titles are expanded; otherwise `layout` is
 * `null` and the cell keeps its default style. Spread `rootProps` on the cell's root.
 */
export function useTextFillLayout<TElement extends HTMLElement>(
	rowSpan: number,
	lineHeight: number,
	singleRowLines: number,
): TextFillResult<TElement> {
	const { titleExpanded } = useTaskTable()
	const [measuredLineClamp, setMeasuredLineClamp] = useState<number | null>(
		null,
	)

	const isMerged = rowSpan > 1
	const isFilling = titleExpanded || isMerged

	// Stable so the observer and listener aren't re-attached on every render
	const ref = useCallback(
		(root: TElement | null) => {
			const td = root?.closest("td")
			if (!root || !td || !isFilling) return

			const measure = () => {
				const { lineClamp } = getTextFillLayout(
					getFillHeight(td, root),
					lineHeight,
					singleRowLines,
				)

				// Observer and scroll callbacks run before paint, so committing now keeps the old line count from painting.
				// The state holds the line count rather than the height, so scrolling re-renders only when it changes.
				flushSync(() => setMeasuredLineClamp(lineClamp))
			}

			const observer = new ResizeObserver(measure)
			observer.observe(td)

			// Only a merged cell's root is sticky, so only it loses height while its table scrolls
			const scrollContainer = isMerged
				? td.closest('[data-slot="table-container"]')
				: null
			scrollContainer?.addEventListener("scroll", measure, { passive: true })

			return () => {
				observer.disconnect()
				scrollContainer?.removeEventListener("scroll", measure)
			}
		},
		[isFilling, isMerged, lineHeight, singleRowLines],
	)

	if (!isFilling) {
		return { layout: null, rootProps: { ref, [TEXT_FILL_ATTR]: undefined } }
	}

	// Until the first measurement, the cell is assumed to be its collapsed rows
	const collapsedLayout = getTextFillLayout(
		rowSpan * TABLE_ROW_HEIGHT,
		lineHeight,
		singleRowLines,
	)

	return {
		layout: {
			...collapsedLayout,
			lineClamp: measuredLineClamp ?? collapsedLayout.lineClamp,
		},
		rootProps: { ref, [TEXT_FILL_ATTR]: "" },
	}
}
