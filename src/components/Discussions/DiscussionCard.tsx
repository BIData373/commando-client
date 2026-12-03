import styled from "@emotion/styled"
import { map, sum } from "lodash"
import { Paperclip } from "lucide-react"
import type { KeyboardEvent } from "react"
import type { SourceWithTaskCountsDto } from "src/api/model"
import { TEST_IDS } from "src/consts/test-ids"
import { mapTasksCounts } from "src/functions/status-counts"
import EllipsisTooltip from "../shared/EllipsisTooltip"
import HighlightMatch from "../shared/HighlightMatch"
import { formatDiscussionDate } from "./filter-discussions"

interface DiscussionCardProps {
	discussion: SourceWithTaskCountsDto
	search: string
	onOpen(id: number): void
}

// TODO: include internal + distribution documents once the API exposes them
function getFilesCount(discussion: SourceWithTaskCountsDto) {
	return discussion.attachmentKey ? 1 : 0
}

function formatFilesCount(count: number) {
	if (count === 0) return "אין קבצים"
	if (count === 1) return "קובץ אחד"
	return `${count} קבצים`
}

export function DiscussionCard({
	discussion,
	search,
	onOpen,
}: DiscussionCardProps) {
	const { id, name, taskCounts } = discussion
	const date = formatDiscussionDate(discussion)
	const filesCount = getFilesCount(discussion)
	const statusCounts = mapTasksCounts(taskCounts)
	const totalTasks = sum(map(statusCounts, "count"))

	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault()
			onOpen(id)
		}
	}

	return (
		<Card
			role="button"
			tabIndex={0}
			data-testid={TEST_IDS.discussions.card}
			data-entity-id={id}
			onClick={() => onOpen(id)}
			onKeyDown={handleKeyDown}
		>
			<Details>
				<Name data-testid={TEST_IDS.discussions.cardName} tooltip={name}>
					<HighlightMatch text={name} query={search} variant="mark" />
				</Name>
				{date && (
					<DateLabel>
						<HighlightMatch text={date} query={search} variant="mark" />
					</DateLabel>
				)}
				<Files>
					{filesCount > 0 && <Paperclip size={12} />}
					{formatFilesCount(filesCount)}
				</Files>
			</Details>

			<Divider />

			{totalTasks === 0 ? (
				<SummaryText>אין הנחיות מהדיון</SummaryText>
			) : (
				<TasksSummary>
					<SummaryText>הנחיות מהדיון · {totalTasks}</SummaryText>
					<StatusRow>
						{statusCounts.map((status) => (
							<StatusItem key={status.id} data-entity-id={status.id}>
								<StatusDot $color={status.color} />
								<StatusCount>{status.count}</StatusCount>
								<SummaryText>{status.name}</SummaryText>
							</StatusItem>
						))}
					</StatusRow>
				</TasksSummary>
			)}
		</Card>
	)
}

const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 326px;
  padding: 8px 16px;
  border: 1px solid var(--card-border);
  border-radius: 8px;
  background: var(--background);
  box-shadow: var(--card-shadow-default);
  cursor: pointer;
  transition:
    box-shadow 0.2s ease,
    border-color 0.2s ease;

  :hover,
  :focus-visible {
    border-color: var(--gradient-base-color-2);
    background: var(--background);
    box-shadow: var(--card-shadow);
  }

  :focus-visible {
    outline: none;
  }
`

const Details = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`

const Name = styled(EllipsisTooltip)`
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 24px;
  color: var(--text-color-2);
`

const DateLabel = styled.span`
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color);
`

const Files = styled.span`
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--text-color-400);
`

const Divider = styled.hr`
  width: 100%;
  margin: 0;
  border: none;
  border-top: 1px solid var(--line);
`

const TasksSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const SummaryText = styled.span`
  font-size: var(--fs-sm);
  line-height: 20px;
  color: var(--text-color);
  white-space: nowrap;
`

const StatusRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  column-gap: 16px;
`

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`

const StatusDot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${({ $color }) => $color};
`

const StatusCount = styled.span`
  font-size: var(--fs-btn);
  font-weight: 500;
  line-height: 22px;
  color: var(--text-color);
`
