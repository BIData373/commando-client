import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { xor } from "lodash"
import { useState } from "react"
import { PermissionType, type UserViewDiscussionsDto } from "src/api/model"
import { useListSources } from "src/api/source/source"
import emptyState from "src/assets/empty-states/empty-state.svg"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { TEST_IDS } from "../../consts/test-ids"
import { DiscussionsView } from "../../routes/workspace/$urlName/discussions"
import { CreateButton } from "../shared/CreateButton"
import { EmptyCardState } from "../shared/EmptyCardState"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { Spinner } from "../ui/spinner"
import { DiscussionDetailsModal } from "./DiscussionDetailsModal"
import { DiscussionsCardsView } from "./DiscussionsCardsView"
import { DiscussionsToolbar } from "./DiscussionsToolbar"
import {
	decodeTagFilter,
	filterDiscussions,
	getDiscussionTags,
} from "./filter-discussions"
import {
	type DiscussionGroupKey,
	DiscussionsSort,
	groupDiscussions,
} from "./group-discussions"

const VIEW_OPTIONS: ViewToggleOption<DiscussionsView>[] = [
	{
		value: DiscussionsView.CARDS,
		label: "כרטיסיות",
		testId: TEST_IDS.discussions.viewToggleCards,
	},
	{
		value: DiscussionsView.CALENDAR,
		label: "לוח שנה",
		testId: TEST_IDS.discussions.viewToggleCalendar,
	},
]

const DEFAULT_DISCUSSIONS_VIEW: UserViewDiscussionsDto = {
	sort: DiscussionsSort.DATE_DESC,
	tags: [],
	collapsedGroups: [],
}

interface DiscussionsLayoutProps {
	view: DiscussionsView
	onViewChange: (view: DiscussionsView) => void
}

export function DiscussionsLayout({
	view,
	onViewChange,
}: DiscussionsLayoutProps) {
	const {
		workspace: { id: workspaceId, permissionType },
	} = useWorkspace()
	const isManager = permissionType === PermissionType.MANAGER
	const [isCreateOpen, modalHandlers] = useDisclosure(false)

	const { data: discussions = [], isLoading } = useListSources({
		workspaceId,
	})

	const { view: userView, updateView } = useUserView()
	const discussionsView = userView.discussions ?? DEFAULT_DISCUSSIONS_VIEW
	const { sort, collapsedGroups } = discussionsView

	const [search, setSearch] = useState("")

	function updateDiscussionsView(patch: Partial<UserViewDiscussionsDto>) {
		updateView({
			...userView,
			discussions: { ...discussionsView, ...patch },
		})
	}

	const tags = getDiscussionTags(discussions)
	const storedTags = (discussionsView.tags ?? []).map(decodeTagFilter)
	// Drop remembered tags that are no longer attached to any discussion
	const selectedTags = storedTags.filter(
		(selected) =>
			selected === EMPTY_FILTER_VALUE ||
			tags.some((tag) => tag.id === selected),
	)

	const visibleDiscussions = filterDiscussions(
		discussions,
		search,
		selectedTags,
	)
	const groups = groupDiscussions(visibleDiscussions, sort)

	function handleSortChange(sort: DiscussionsSort) {
		updateDiscussionsView({ sort })
	}

	function handleSelectedTagsChange(tags: typeof selectedTags) {
		updateDiscussionsView({ tags: tags.map((tag) => String(tag)) })
	}

	function handleToggleGroup(key: DiscussionGroupKey) {
		updateDiscussionsView({ collapsedGroups: xor(collapsedGroups, [key]) })
	}

	function handleClearFilters() {
		setSearch("")
		handleSelectedTagsChange([])
	}

	function handleCreated(_sourceId: number) {
		// TODO: navigate to the discussion screen once its route exists.
	}

	// TODO: navigate to the discussion screen
	function handleOpen(_id: number) {}

	function handleCreate() {}

	return (
		<Root data-testid={TEST_IDS.discussions.page}>
			<Header>
				<ViewToggle
					options={VIEW_OPTIONS}
					view={view}
					onViewChange={onViewChange}
				/>
				{isManager && (
					<CreateButton
						data-testid={TEST_IDS.discussions.createButton}
						label="צור דיון"
						onClick={modalHandlers.open}
					/>
				)}
			</Header>

			{view === DiscussionsView.CARDS &&
				(isLoading ? (
					<LoadingContainer>
						<Spinner />
					</LoadingContainer>
				) : (
					<>
						{discussions.length === 0 ? (
							<EmptyState
								imgSrc={emptyState}
								title="טרם נוצרו דיונים"
								description={
									isManager ? undefined : "דיונים שייווצרו בסביבה יוצגו כאן"
								}
								action={
									isManager && (
										<CreateButton
											data-testid={TEST_IDS.discussions.createFirstButton}
											label="צור דיון ראשון"
											onClick={handleCreate}
										/>
									)
								}
							/>
						) : (
							<>
								<DiscussionsToolbar
									count={visibleDiscussions.length}
									search={search}
									onSearchChange={setSearch}
									sort={sort}
									onSortChange={handleSortChange}
									tags={tags}
									selectedTags={selectedTags}
									onSelectedTagsChange={handleSelectedTagsChange}
								/>
								<DiscussionsCardsView
									groups={groups}
									collapsedGroups={collapsedGroups}
									onToggleGroup={handleToggleGroup}
									search={search}
									filteredDiscussions={visibleDiscussions.length}
									onClearFilters={handleClearFilters}
									onOpen={handleOpen}
								/>
							</>
						)}
					</>
				))}
			{isCreateOpen && (
				<DiscussionDetailsModal
					onClose={modalHandlers.close}
					onCreated={handleCreated}
				/>
			)}
		</Root>
	)
}

export const EmptyState = styled(EmptyCardState)`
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

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding-block: 24px;
  box-sizing: border-box;
  overflow: hidden;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
`
