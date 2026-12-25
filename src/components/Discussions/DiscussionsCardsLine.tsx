import styled from "@emotion/styled"
import type { SourceWithTaskCountsDto } from "src/api/model"
import { DISCUSSION_CARD_GAP } from "src/consts/discussions"
import { DiscussionCard } from "./DiscussionCard"

interface DiscussionsCardsLineProps {
	discussions: SourceWithTaskCountsDto[]
}

export function DiscussionsCardsLine({
	discussions,
}: DiscussionsCardsLineProps) {
	return (
		<Line>
			{discussions.map((discussion) => (
				<DiscussionCard key={discussion.id} discussion={discussion} />
			))}
		</Line>
	)
}

const Line = styled.div`
  display: flex;
  gap: ${DISCUSSION_CARD_GAP}px;
`
