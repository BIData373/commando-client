import styled from "@emotion/styled"
import { DiscussionCard } from "./DiscussionCard"
import { DiscussionGroupHeader } from "./DiscussionGroupHeader"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

interface DiscussionsCardsGroupProps {
	group: DiscussionGroup
	collapsedGroups: DiscussionGroupKey[]
	onToggleGroup(key: DiscussionGroupKey): void
	search: string
	onOpen(id: number): void
}

export function DiscussionsCardsGroup({
	group,
	collapsedGroups,
	onToggleGroup,
	search,
	onOpen,
}: DiscussionsCardsGroupProps) {
	const collapsed = collapsedGroups.includes(group.key)

	function handleToggle() {
		onToggleGroup(group.key)
	}

	return (
		<Group>
			{group.title && (
				<DiscussionGroupHeader
					groupKey={group.key}
					title={group.title}
					count={group.discussions.length}
					collapsed={collapsed}
					onToggle={handleToggle}
				/>
			)}
			{!collapsed && (
				<Grid>
					{group.discussions.map((discussion) => (
						<DiscussionCard
							key={discussion.id}
							discussion={discussion}
							search={search}
							onOpen={onOpen}
						/>
					))}
				</Grid>
			)}
		</Group>
	)
}

const Group = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, 326px);
  gap: 20px;
`
