import styled from "@emotion/styled"
import { xor } from "lodash"
import { useState } from "react"
import { PermissionType } from "src/api/model"
import { useListSources } from "src/api/source/source"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { TEST_IDS } from "../../consts/test-ids"
import { DiscussionsView } from "../../routes/workspace/$urlName/discussions"
import { CreateButton } from "../shared/CreateButton"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { Spinner } from "../ui/spinner"
import { DiscussionsCardsView } from "./DiscussionsCardsView"
import { DiscussionsToolbar } from "./DiscussionsToolbar"
import {
	type DiscussionTagFilter,
	filterDiscussions,
	getDiscussionTags,
} from "./filter-discussions"
import {
	type DiscussionGroupKey,
	DiscussionsSort,
	groupDiscussions,
} from "./group-discussions"
import { useDiscussionsStorage } from "./useDiscussionsStorage"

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

interface DiscussionsLayoutProps {
	view: DiscussionsView
	onViewChange: (view: DiscussionsView) => void
}

export function DiscussionsLayout({
	view,
	onViewChange,
}: DiscussionsLayoutProps) {
	const { workspace } = useWorkspace()
	const isManager = workspace.permissionType === PermissionType.MANAGER

	const { data: discussions = [], isLoading } = useListSources({
		workspaceId: workspace.id,
	})

	const [search, setSearch] = useState("")
	const [sort, setSort] = useDiscussionsStorage(
		"sort",
		workspace.id,
		DiscussionsSort.DATE_DESC,
	)

	const [storedTags, setSelectedTags] = useDiscussionsStorage<
		DiscussionTagFilter[]
	>("tags", workspace.id, [])

	const [collapsedGroups, setCollapsedGroups] = useDiscussionsStorage<
		DiscussionGroupKey[]
	>("collapsed-groups", workspace.id, [])

	const tags = getDiscussionTags(discussions)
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

	function handleToggleGroup(key: DiscussionGroupKey) {
		setCollapsedGroups(xor(collapsedGroups, [key]))
	}

	function handleClearFilters() {
		setSearch("")
		setSelectedTags([])
	}

	// TODO: open the create discussion modal
	function handleCreate() {}

	// TODO: navigate to the discussion screen
	function handleOpen(_id: number) {}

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
						onClick={handleCreate}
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
						{discussions.length > 0 && (
							<DiscussionsToolbar
								count={visibleDiscussions.length}
								search={search}
								onSearchChange={setSearch}
								sort={sort}
								onSortChange={setSort}
								tags={tags}
								selectedTags={selectedTags}
								onSelectedTagsChange={setSelectedTags}
							/>
						)}
						<DiscussionsCardsView
							groups={groups}
							collapsedGroups={collapsedGroups}
							onToggleGroup={handleToggleGroup}
							search={search}
							filteredDiscussions={visibleDiscussions.length}
							canCreate={isManager}
							onCreate={handleCreate}
							onClearFilters={handleClearFilters}
							onOpen={handleOpen}
						/>
					</>
				))}
		</Root>
	)
}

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
