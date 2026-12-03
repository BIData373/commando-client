import { uniqBy } from "lodash"
import type { SourceDto } from "src/api/model"
import { EMPTY_FILTER_VALUE } from "src/functions/empty-filter"
import { searchDiscussions } from "src/functions/source-utils"
import { formatDateMonthYear } from "src/utils/time-format"
import type { FilterOption } from "../shared/FilterDropdown"

export type DiscussionTagFilter = number | typeof EMPTY_FILTER_VALUE

export function decodeTagFilter(value: string): DiscussionTagFilter {
	return value === EMPTY_FILTER_VALUE ? EMPTY_FILTER_VALUE : Number(value)
}

export function formatDiscussionDate(discussion: SourceDto) {
	return discussion.date ? formatDateMonthYear(discussion.date) : ""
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

export function filterDiscussions<T extends SourceDto>(
	discussions: T[],
	search: string,
	selectedTags: DiscussionTagFilter[],
) {
	return searchDiscussions(discussions, search).filter((discussion) =>
		matchesTags(discussion, selectedTags),
	)
}

// One tag: its name. Several: the first name and "(N+)" for the rest
export function getTagsLabel(
	selectedTags: DiscussionTagFilter[],
	options: FilterOption<DiscussionTagFilter>[],
) {
	const [first, ...rest] = selectedTags
	if (first === undefined) return "תגיות"

	const firstLabel =
		options.find((option) => option.value === first)?.label ?? "תגיות"
	return rest.length > 0 ? `${firstLabel} (${rest.length}+)` : firstLabel
}

export function getDiscussionTags(discussions: SourceDto[]) {
	return uniqBy(
		discussions.flatMap((discussion) => discussion.tags),
		"id",
	)
}
