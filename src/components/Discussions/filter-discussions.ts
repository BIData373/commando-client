import { uniqBy } from "lodash"
import type { SourceDto } from "src/api/model"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { formatDateMonthYear } from "src/utils/time-format"

export type DiscussionTagFilter = number | typeof EMPTY_FILTER_VALUE

export function decodeTagFilter(value: string): DiscussionTagFilter {
	return value === EMPTY_FILTER_VALUE ? EMPTY_FILTER_VALUE : Number(value)
}

export function formatDiscussionDate(discussion: SourceDto) {
	return discussion.date ? formatDateMonthYear(discussion.date) : ""
}

function matchesSearch(discussion: SourceDto, search: string) {
	const query = search.trim().toLowerCase()
	if (!query) return true

	return (
		discussion.name.toLowerCase().includes(query) ||
		formatDiscussionDate(discussion).includes(query)
	)
}

// No selected tag means every discussion matches
function matchesTags(
	discussion: SourceDto,
	selectedTags: DiscussionTagFilter[],
) {
	if (selectedTags.length === 0) return true
	if (discussion.tags.length === 0) {
		return selectedTags.includes(EMPTY_FILTER_VALUE)
	}

	return discussion.tags.some((tag) => selectedTags.includes(tag.id))
}

export function filterDiscussions(
	discussions: SourceDto[],
	search: string,
	selectedTags: DiscussionTagFilter[],
) {
	return discussions.filter(
		(discussion) =>
			matchesSearch(discussion, search) &&
			matchesTags(discussion, selectedTags),
	)
}

export function getDiscussionTags(discussions: SourceDto[]) {
	return uniqBy(
		discussions.flatMap((discussion) => discussion.tags),
		"id",
	)
}
