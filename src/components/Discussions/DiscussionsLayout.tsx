import styled from "@emotion/styled"
import { useDisclosure } from "@mantine/hooks"
import { xor } from "lodash"
import { useState } from "react"
import { PermissionType, type UserViewDiscussionsDto } from "src/api/model"
import { useListSources } from "src/api/source/source"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { TEST_IDS } from "../../consts/test-ids"
import { DiscussionsView } from "../../routes/workspace/$urlName/discussions"
import { CreateButton } from "../shared/CreateButton"
import { ViewToggle, type ViewToggleOption } from "../shared/ViewToggle"
import { Spinner } from "../ui/spinner"
import { DiscussionDetailsModal } from "./DiscussionDetailsModal"
import { DisucssionEmptyState } from "./DiscussionEmptyState"
import { DiscussionCardsPage } from "./DiscussionsCardsPage"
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
	sortAndGroupDiscussions,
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

	const [search, setSearch] = useState("")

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

	function handleSelectedTagsChange(tags: typeof selectedTags) {
		updateView({
			...userView,
			discussions: { ...discussionsView, tags: tags.map(String) },
		})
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
				) : visibleDiscussions.length === 0 ? (
					<DisucssionEmptyState
						onCreate={handleCreate}
						onClearFilters={handleClearFilters}
					/>
				) : (
					<>
						<DiscussionCardsPage
							tags={tags}
							selectedTags={selectedTags}
							visibleDiscussions={visibleDiscussions}
							discussionsView={discussionsView}
							onCardOpen={handleOpen}
							search={search}
							onSearch={setSearch}
						/>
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
