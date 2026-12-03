import styled from "@emotion/styled"
import { TEST_IDS } from "src/consts/test-ids"
import { DiscussionsCardsGroup } from "./DiscussionsCardsGroup"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

interface DiscussionsCardsViewProps {
	groups: DiscussionGroup[]
	collapsedGroups: DiscussionGroupKey[]
	onToggleGroup(key: DiscussionGroupKey): void
	search: string
	onOpen(id: number): void
}

export function DiscussionsCardsView({
	groups,
	collapsedGroups,
	onToggleGroup,
	search,
	onOpen,
}: DiscussionsCardsViewProps) {
	return (
		<ScrollArea data-testid={TEST_IDS.discussions.cardsView}>
			<Groups>
				{groups.map((group) => (
					<DiscussionsCardsGroup
						key={group.key}
						group={group}
						collapsedGroups={collapsedGroups}
						onToggleGroup={onToggleGroup}
						search={search}
						onOpen={onOpen}
					/>
				))}
			</Groups>
		</ScrollArea>
	)
}

const Groups = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 4px;
`

const ScrollArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`
