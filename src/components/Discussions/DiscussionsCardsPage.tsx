import { xor } from "lodash"
import type {
	DiscussionGroupKey,
	SourceDto,
	TagDto,
	UserViewDiscussionsDto,
} from "src/api/model"
import { useUserView } from "src/providers/UserViewProvider"
import { DiscussionsCardsView } from "./DiscussionsCardsView"
import { DiscussionsToolbar } from "./DiscussionsToolbar"
import {
	type DiscussionTagFilter,
	getDiscussionTags,
} from "./filter-discussions"
import {
	type DiscussionsSort,
	sortAndGroupDiscussions,
} from "./group-discussions"

interface DiscussionCardsPageProps {
	tags: TagDto[]
	selectedTags: DiscussionTagFilter[]
	visibleDiscussions: SourceDto[]
	search: string
	onSearch(search: string): void
	discussionsView: UserViewDiscussionsDto
	onCardOpen(id: number): void
}

export function DiscussionCardsPage({
	tags,
	selectedTags,
	visibleDiscussions,
	search,
	onSearch,
	discussionsView,
	onCardOpen,
}: DiscussionCardsPageProps) {
	const { view: userView, updateView } = useUserView()
	const { sort, collapsedGroups } = discussionsView

	function updateDiscussionsView(patch: Partial<UserViewDiscussionsDto>) {
		updateView({
			...userView,
			discussions: { ...discussionsView, ...patch },
		})
	}

	const groups = sortAndGroupDiscussions(visibleDiscussions, sort)

	function handleSortChange(sort: DiscussionsSort) {
		updateDiscussionsView({ sort })
	}

	function handleSelectedTagsChange(tags: typeof selectedTags) {
		updateDiscussionsView({ tags: tags.map((tag) => String(tag)) })
	}

	function handleToggleGroup(key: DiscussionGroupKey) {
		updateDiscussionsView({ collapsedGroups: xor(collapsedGroups, [key]) })
	}

	return (
		<>
			<DiscussionsToolbar
				count={visibleDiscussions.length}
				search={search}
				onSearchChange={onSearch}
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
				onOpen={onCardOpen}
			/>
		</>
	)
}
