import styled from "@emotion/styled"
import type { CellContext } from "@tanstack/react-table"
import { useCallback, useState } from "react"
import { flushSync } from "react-dom"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import {
	getTextFillLayout,
	TABLE_ROW_HEIGHT,
	type TextFillLayout,
	textFillPaddingBlock,
} from "src/functions/cell-text-fill"
import { useTaskTable } from "src/providers/TaskTableProvider"
import { TEST_IDS } from "../../../consts/test-ids"
import FlagIcon from "../../shared/FlagIcon"
import { TitleText } from "./TitleText"

const TITLE_LINE_HEIGHT = 20

export function TitleCell<TTask extends TaskRowDto, TValue>({
	cell,
	row: {
		original: { title, description, flagged },
	},
}: CellContext<AppTableFeatures, TTask, TValue>) {
	const { searchQuery, titleExpanded } = useTaskTable()
	const [isWrapped, setIsWrapped] = useState(false)

	// The title sets its row's height, so it fills only the extra rows of a merged cell
	const rowSpan = cell.getRowSpan()
	const isMerged = rowSpan > 1
	const textFill = isMerged
		? getTextFillLayout(rowSpan * TABLE_ROW_HEIGHT, TITLE_LINE_HEIGHT, 1)
		: null

	// A merged title spans several rows, so its wrapping must not expand only the first row's cells
	const cellRef = useCallback(
		(node: HTMLDivElement | null) => {
			if (!node || !titleExpanded || isMerged) {
				setIsWrapped(false)
				return
			}

			const td = node.closest("td")
			if (!td) return

			const observer = new ResizeObserver(() => {
				// Observer callbacks run before paint, so committing now keeps the row from first painting unwrapped
				flushSync(() => setIsWrapped(td.clientHeight > TABLE_ROW_HEIGHT))
			})

			observer.observe(td)

			return () => observer.disconnect()
		},
		[titleExpanded, isMerged],
	)

	return (
		<CellRoot
			ref={cellRef}
			$expanded={titleExpanded}
			$textFill={textFill}
			data-cell-wrapped={isWrapped ? "" : undefined}
			data-flagged={String(flagged)}
		>
			{flagged && <FlagIcon data-testid={TEST_IDS.tasks.titleFlag} />}
			<TitleText
				title={title}
				description={description}
				searchQuery={searchQuery}
				titleExpanded={titleExpanded}
				textFill={titleExpanded ? null : textFill}
			/>
		</CellRoot>
	)
}

const CellRoot = styled.div<{
	$expanded: boolean
	$textFill: TextFillLayout | null
}>`
  display: flex;
  align-items: ${({ $expanded }) => ($expanded ? "flex-start" : "center")};
  gap: 6px;
  color: var(--sea-ink);
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: ${TITLE_LINE_HEIGHT}px;
  overflow: hidden;
  width: 100%;
  height: 100%;
  cursor: pointer;
  ${({ $textFill }) => textFillPaddingBlock($textFill)}
`
