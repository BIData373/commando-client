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
import { useTaskTable } from "src/providers/TaskTableProvider"
import { UnreadDot } from "../../shared/UnreadDot"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../ui/tooltip"

const COMMENT_LINE_HEIGHT = 16
const COMMENT_SINGLE_ROW_LINES = 2

export function LastMessageCell<TTask extends TaskRowDto, TValue>({
	cell,
	row: {
		original: { lastMessage, messageCount, viewedMessages },
	},
}: CellContext<AppTableFeatures, TTask, TValue>) {
	const { showUnreadDot } = useTaskTable()
	const userName = lastMessage?.user?.info?.name ?? lastMessage?.user?.info?.upn
	const text = userName
		? `${userName}: ${lastMessage.content}`
		: (lastMessage?.content ?? "")

	const isUnread = !!text && !viewedMessages

	const { rootProps, layout: textFill } = useTextFillLayout<HTMLDivElement>(
		cell.getRowSpan(),
		COMMENT_LINE_HEIGHT,
		COMMENT_SINGLE_ROW_LINES,
	)

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<CommentCell {...rootProps} data-unread={isUnread} $textFill={textFill}>
					<CommentText $textFill={textFill}>
						{showUnreadDot && isUnread && <InlineDot />}
						{text}
					</CommentText>
					{messageCount > 1 && <CommentCount>({messageCount})</CommentCount>}
				</CommentCell>
			</TooltipTrigger>
			{text && <CommentTooltip>{text}</CommentTooltip>}
		</Tooltip>
	)
}

const InlineDot = styled(UnreadDot)`
  position: static;
  display: inline-block;
  margin-inline-end: 4px;
  vertical-align: middle;
`

const CommentCell = styled.div<{ $textFill: TextFillLayout | null }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  overflow: hidden;
  width: 100%;
  height: 100%;
  ${({ $textFill }) => textFillRoot($textFill)}
  ${({ $textFill }) => $textFill && "align-items: flex-start;"}
`

const CommentCount = styled.span`
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--text-color-400);
  flex-shrink: 0;
  opacity: 0;

  ${CommentCell}:hover & {
    opacity: 1;
  }
`

const CommentTooltip = styled(TooltipContent)`
  background: var(--Components-Tooltip-Global-colorBgSpotlight);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: 22px;
  color: var(--background);
  text-align: start;
  max-width: 300px;
`

const CommentText = styled.span<{ $textFill: TextFillLayout | null }>`
  font-size: var(--fs-btn);
  font-weight: 400;
  line-height: ${COMMENT_LINE_HEIGHT}px;
  color: var(--text-color-2);
  text-align: start;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: ${COMMENT_SINGLE_ROW_LINES};
  -webkit-box-orient: vertical;
  ${({ $textFill }) => textFillClamp($textFill)}
`
