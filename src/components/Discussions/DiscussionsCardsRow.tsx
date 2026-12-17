import styled from "@emotion/styled"
import { DISCUSSION_CARD_GAP } from "src/consts/discussions"
import { DiscussionCard } from "./DiscussionCard"
import { DiscussionGroupHeader } from "./DiscussionGroupHeader"
import type { DiscussionRow } from "./discussion-rows"
import type { DiscussionGroupKey } from "./group-discussions"

interface DiscussionsCardsRowProps {
	row: DiscussionRow
	onToggleGroup(key: DiscussionGroupKey): void
}

export function DiscussionsCardsRow({
	row,
	onToggleGroup,
}: DiscussionsCardsRowProps) {
	if (row.type === "cards") {
		return (
			<Line>
				{row.discussions.map((discussion) => (
					<DiscussionCard key={discussion.id} discussion={discussion} />
				))}
			</Line>
		)
	}

	const { group, collapsed } = row

	function handleToggle() {
		onToggleGroup(group.key)
	}

	return (
		<DiscussionGroupHeader
			groupKey={group.key}
			title={group.title ?? ""}
			count={group.discussions.length}
			collapsed={collapsed}
			onToggle={handleToggle}
		/>
	)
}

const Line = styled.div`
  display: flex;
  gap: ${DISCUSSION_CARD_GAP}px;
`
