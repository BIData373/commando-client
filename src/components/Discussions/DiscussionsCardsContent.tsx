import styled from "@emotion/styled"
import { useListSources } from "src/api/source/source"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { DEFAULT_DISCUSSIONS_VIEW } from "src/routes/workspace/$urlName/discussions"
import { Spinner } from "../ui/spinner"
import { DisucssionEmptyState } from "./DiscussionEmptyState"
import { DiscussionCardsPage } from "./DiscussionsCardsPage"
import {
	decodeTagFilter,
	filterDiscussions,
	getDiscussionTags,
} from "./filter-discussions"

interface DiscussionsCardsContentProps {
	search: string
	onSearch(search: string): void
	onCreate(): void
}

export function DiscussionsCardsContent({
	search,
	onSearch,
	onCreate,
}: DiscussionsCardsContentProps) {
	const {
		workspace: { id: workspaceId },
	} = useWorkspace()

	const { data: discussions = [], isLoading } = useListSources({
		workspaceId,
	})

	const { view: userView, updateView } = useUserView()
	const discussionsView = userView.discussions ?? DEFAULT_DISCUSSIONS_VIEW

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
		onSearch("")
		handleSelectedTagsChange([])
	}

	if (isLoading) {
		return (
			<LoadingContainer>
				<Spinner />
			</LoadingContainer>
		)
	}

	const emptyState = (
		<DisucssionEmptyState
			onCreate={onCreate}
			onClearFilters={handleClearFilters}
		/>
	)

	if (discussions.length === 0) {
		return emptyState
	}

	return (
		<DiscussionCardsPage
			tags={tags}
			selectedTags={selectedTags}
			visibleDiscussions={visibleDiscussions}
			discussionsView={discussionsView}
			search={search}
			onSearch={onSearch}
		>
			{emptyState}
		</DiscussionCardsPage>
	)
}

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
`
