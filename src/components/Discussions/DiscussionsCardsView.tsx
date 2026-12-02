import styled from "@emotion/styled"
import noResultsFound from "src/assets/empty-states/no-results-found.svg"
import { TEST_IDS } from "src/consts/test-ids"
import { DiscussionCard } from "./DiscussionCard"
import { DiscussionGroupHeader } from "./DiscussionGroupHeader"
import { EmptyState } from "./DiscussionsLayout"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

interface DiscussionsCardsViewProps {
	groups: DiscussionGroup[]
	collapsedGroups: DiscussionGroupKey[]
	onToggleGroup(key: DiscussionGroupKey): void
	search: string
	filteredDiscussions: number
	onClearFilters(): void
	onOpen(id: number): void
}

export function DiscussionsCardsView({
	groups,
	collapsedGroups,
	onToggleGroup,
	search,
	filteredDiscussions,
	onClearFilters,
	onOpen,
}: DiscussionsCardsViewProps) {
	return filteredDiscussions === 0 ? (
		<EmptyState
			imgSrc={noResultsFound}
			title="לא נמצאו דיונים"
			description="נסה לשנות את החיפוש או לנקות את המסננים"
			action={
				<ClearButton type="button" onClick={onClearFilters}>
					נקה חיפוש ומסננים
				</ClearButton>
			}
		/>
	) : (
		<ScrollArea data-testid={TEST_IDS.discussions.cardsView}>
			<Groups>
				{groups.map((group) => {
					const collapsed = collapsedGroups.includes(group.key)

					return (
						<Group key={group.key}>
							{group.title && (
								<DiscussionGroupHeader
									groupKey={group.key}
									title={group.title}
									count={group.discussions.length}
									collapsed={collapsed}
									onToggle={() => onToggleGroup(group.key)}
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
				})}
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

const ScrollArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`

const ClearButton = styled.button`
  height: 34px;
  min-width: 194px;
  padding-inline: 15px;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  background: var(--background);
  box-shadow: var(--shadow-button);
  font-size: var(--fs-btn);
  line-height: 22px;
  color: var(--text-color-2);
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;

  :hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`
