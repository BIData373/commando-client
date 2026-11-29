import styled from "@emotion/styled"
import emptyState from "src/assets/empty-states/empty-state.svg"
import noResultsFound from "src/assets/empty-states/no-results-found.svg"
import { TEST_IDS } from "src/consts/test-ids"
import { CreateButton } from "../shared/CreateButton"
import { EmptyCardState } from "../shared/EmptyCardState"
import { DiscussionCard } from "./DiscussionCard"
import { DiscussionGroupHeader } from "./DiscussionGroupHeader"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

interface DiscussionsCardsViewProps {
	groups: DiscussionGroup[]
	collapsedGroups: DiscussionGroupKey[]
	onToggleGroup: (key: DiscussionGroupKey) => void
	search: string
	filteredDiscussions: number
	canCreate: boolean
	onCreate: () => void
	onClearFilters: () => void
	onOpen: (id: number) => void
}

export function DiscussionsCardsView({
	groups,
	collapsedGroups,
	onToggleGroup,
	search,
	filteredDiscussions,
	canCreate,
	onCreate,
	onClearFilters,
	onOpen,
}: DiscussionsCardsViewProps) {
	if (groups.length === 0) {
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
			<EmptyState
				imgSrc={emptyState}
				title="טרם נוצרו דיונים"
				description={canCreate ? undefined : "דיונים שייווצרו בסביבה יוצגו כאן"}
				action={
					canCreate && (
						<CreateButton
							data-testid={TEST_IDS.discussions.createFirstButton}
							label="צור דיון ראשון"
							onClick={onCreate}
						/>
					)
				}
			/>
		)
	}

	return (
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

const EmptyState = styled(EmptyCardState)`
  gap: 16px;
  padding: 160px 0 40px;

  img {
    width: 120px;
    height: 104px;
    aspect-ratio: auto;
  }

  p {
    line-height: 28px;
    color: var(--text-color-2);
  }

  div {
    font-size: 16px;
    color: var(--text-color);
  }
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
