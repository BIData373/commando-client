import { startOfDay, startOfWeek, subWeeks } from "date-fns"
import type { SourceWithTaskCountsDto } from "src/api/model"
import { DiscussionGroupKey, DiscussionsSort } from "src/api/model"

// Re-exported so existing imports of the sort/group-key types keep working
export { DiscussionGroupKey, DiscussionsSort }

export interface DiscussionGroup {
	key: DiscussionGroupKey
	title?: string
	discussions: SourceWithTaskCountsDto[]
}

// Newest to oldest
const DATE_GROUPS = [
	{ key: DiscussionGroupKey.LATER, title: "בהמשך" },
	{ key: DiscussionGroupKey.THIS_WEEK, title: "השבוע" },
	{ key: DiscussionGroupKey.LAST_WEEK, title: "שבוע שעבר" },
	{ key: DiscussionGroupKey.TWO_WEEKS_AGO, title: "לפני שבועיים" },
	{ key: DiscussionGroupKey.OLDER, title: "ישן יותר" },
]

export function isDateSort(sort: DiscussionsSort) {
	return sort === DiscussionsSort.DATE_DESC || sort === DiscussionsSort.DATE_ASC
}

function getTime(discussion: SourceWithTaskCountsDto) {
	return discussion.date ? new Date(discussion.date).getTime() : null
}

function compareDiscussions(sort: DiscussionsSort) {
	return (a: SourceWithTaskCountsDto, b: SourceWithTaskCountsDto) => {
		switch (sort) {
			case DiscussionsSort.NAME_ASC:
				return a.name.localeCompare(b.name, "he")
			case DiscussionsSort.NAME_DESC:
				return b.name.localeCompare(a.name, "he")
			default: {
				const aTime = getTime(a)
				const bTime = getTime(b)
				// Discussions without a date always go last
				if (aTime === null || bTime === null) {
					return (aTime === null ? 1 : 0) - (bTime === null ? 1 : 0)
				}
				return sort === DiscussionsSort.DATE_ASC ? aTime - bTime : bTime - aTime
			}
		}
	}
}

// Weeks run Sunday to Saturday
function getDateGroupKey(discussion: SourceWithTaskCountsDto) {
	const now = new Date()
	const time = getTime(discussion)
	if (time === null) return DiscussionGroupKey.OLDER

	const thisWeekStart = startOfWeek(startOfDay(now))
	const nextWeekStart = startOfWeek(subWeeks(thisWeekStart, -1))

	if (time >= nextWeekStart.getTime()) return DiscussionGroupKey.LATER
	if (time >= thisWeekStart.getTime()) return DiscussionGroupKey.THIS_WEEK
	if (time >= subWeeks(thisWeekStart, 1).getTime()) {
		return DiscussionGroupKey.LAST_WEEK
	}
	if (time >= subWeeks(thisWeekStart, 2).getTime()) {
		return DiscussionGroupKey.TWO_WEEKS_AGO
	}
	return DiscussionGroupKey.OLDER
}

// Date sorts are split into week groups; name sorts return a single group
export function sortAndGroupDiscussions(
	discussions: SourceWithTaskCountsDto[],
	sort: DiscussionsSort,
): DiscussionGroup[] {
	const sorted = [...discussions].sort(compareDiscussions(sort))

	if (!isDateSort(sort)) {
		return [{ key: DiscussionGroupKey.ALL, discussions: sorted }]
	}

	const groups = DATE_GROUPS.map((group) => ({
		...group,
		discussions: sorted.filter(
			(discussion) => getDateGroupKey(discussion) === group.key,
		),
	})).filter((group) => group.discussions.length > 0)

	return sort === DiscussionsSort.DATE_ASC ? groups.reverse() : groups
}
