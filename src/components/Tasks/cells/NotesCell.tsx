import styled from "@emotion/styled"
import type { CellContext } from "@tanstack/react-table"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import {
	type TextFillLayout,
	textFillClamp,
	textFillRoot,
} from "src/functions/cell-text-fill"
import { useTextFillLayout } from "src/hooks/useTextFillLayout"
import EllipsisTooltip from "../../shared/EllipsisTooltip"

const NOTES_LINE_HEIGHT = 20

export function NotesCell<TTask extends TaskRowDto, TValue>({
	cell,
	row: {
		original: { notes },
	},
}: CellContext<AppTableFeatures, TTask, TValue>) {
	const { rootProps, layout: textFill } = useTextFillLayout<HTMLDivElement>(
		cell.getRowSpan(),
		NOTES_LINE_HEIGHT,
		1,
	)

	return (
		notes && (
			<NotesRoot {...rootProps} $textFill={textFill}>
				<NotesText tooltip={notes} $textFill={textFill}>
					{notes}
				</NotesText>
			</NotesRoot>
		)
	)
}

// Holds the padding outside the clamped text, since `overflow: hidden` clips at the padding edge and would show the next line in it
const NotesRoot = styled.div<{ $textFill: TextFillLayout | null }>`
  ${({ $textFill }) => textFillRoot($textFill)}
`

const NotesText = styled(EllipsisTooltip)<{
	$textFill: TextFillLayout | null
}>`
  font-size: var(--fs-btn);
  line-height: ${NOTES_LINE_HEIGHT}px;
  color: var(--sea-ink-soft);
  text-align: right;
  ${({ $textFill }) => textFillClamp($textFill)}
`
