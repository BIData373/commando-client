import styled from "@emotion/styled"
import type { CellContext } from "@tanstack/react-table"
import { compact } from "lodash"
import { BsPaperclip as Paperclip } from "react-icons/bs"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import {
	type TextFillLayout,
	textFillClamp,
	textFillRoot,
} from "src/functions/cell-text-fill"
import { useTextFillLayout } from "src/hooks/useTextFillLayout"
import { useTaskTable } from "src/providers/TaskTableProvider"
import { formatDateShort } from "../../../functions/date-utils"
import HighlightMatch from "../../shared/HighlightMatch"

const SOURCE_LINE_HEIGHT = 22

export function SourceCell<TTask extends TaskRowDto, TValue>({
	cell,
	row: {
		original: { source },
	},
}: CellContext<AppTableFeatures, TTask, TValue>) {
	const { searchQuery } = useTaskTable()
	const { rootProps, layout: textFill } = useTextFillLayout<HTMLDivElement>(
		cell.getRowSpan(),
		SOURCE_LINE_HEIGHT,
		1,
	)

	if (!source) {
		return null
	}

	const sourceText = compact([
		source.name,
		...(source.date ? [formatDateShort(source.date)] : []),
	]).join(" | ")

	return (
		<CellRoot {...rootProps} $textFill={textFill}>
			{source.attachments.length > 0 && <SourceAttachmentIcon size={18} />}

			{sourceText && (
				<SourceText $textFill={textFill}>
					<HighlightMatch
						text={sourceText}
						query={searchQuery}
						variant="mark"
					/>
				</SourceText>
			)}
		</CellRoot>
	)
}

const CellRoot = styled.div<{ $textFill: TextFillLayout | null }>`
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--sea-ink-soft);
  ${({ $textFill }) => textFillRoot($textFill)}
  ${({ $textFill }) => $textFill && "align-items: flex-start;"}
`

const SourceAttachmentIcon = styled(Paperclip)`
  flex-shrink: 0;
  color: var(--text-color-400);
`

const SourceText = styled.span<{ $textFill: TextFillLayout | null }>`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: ${SOURCE_LINE_HEIGHT}px;
  color: var(--text-color);
  ${({ $textFill }) => textFillClamp($textFill)}
`
