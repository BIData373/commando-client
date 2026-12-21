import styled from "@emotion/styled"
import type { CellContext } from "@tanstack/react-table"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import { type TextFillLayout, textFillRoot } from "src/functions/cell-text-fill"
import { useTextFillLayout } from "src/hooks/useTextFillLayout"
import { useTaskTable } from "src/providers/TaskTableProvider"
import { TOPIC_TAG_GAP, TOPIC_TAG_HEIGHT, TopicCell } from "../TopicCell"

export function TagsCell<TTask extends TaskRowDto>({
	cell,
	getValue,
}: CellContext<AppTableFeatures, TTask, string[]>) {
	const { searchQuery } = useTaskTable()

	// Each wrapped line of tags takes a tag's height plus the gap above it
	const { rootProps, layout: textFill } = useTextFillLayout<HTMLDivElement>(
		cell.getRowSpan(),
		TOPIC_TAG_HEIGHT + TOPIC_TAG_GAP,
		1,
	)

	return (
		<CellRoot {...rootProps} $textFill={textFill}>
			<TopicCell
				tags={getValue()}
				searchQuery={searchQuery}
				maxLines={textFill?.lineClamp}
			/>
		</CellRoot>
	)
}

const CellRoot = styled.div<{ $textFill: TextFillLayout | null }>`
  ${({ $textFill }) => textFillRoot($textFill)}
`
