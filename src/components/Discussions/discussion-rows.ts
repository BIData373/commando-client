import { chunk } from "lodash"
import type { SourceWithTaskCountsDto } from "src/api/model"
import {
	DISCUSSION_CARD_GAP,
	DISCUSSION_CARD_WIDTH,
} from "src/consts/discussions"
import type { DiscussionGroup, DiscussionGroupKey } from "./group-discussions"

const HEADER_GAP = 12
const GROUP_GAP = 24

interface DiscussionHeaderRow {
	type: "header"
	key: string
	groupKey: DiscussionGroupKey
	title: string
	count: number
	collapsed: boolean
	gapAfter: number
}

interface DiscussionCardsRow {
	type: "cards"
	key: string
	discussions: SourceWithTaskCountsDto[]
	gapAfter: number
}

export type DiscussionRow = DiscussionHeaderRow | DiscussionCardsRow

export function getColumnCount(width: number) {
	const columns = Math.floor(
		(width + DISCUSSION_CARD_GAP) /
			(DISCUSSION_CARD_WIDTH + DISCUSSION_CARD_GAP),
	)
	return Math.max(1, columns)
}

function buildGroupRows(
	group: DiscussionGroup,
	collapsed: boolean,
	columns: number,
): DiscussionRow[] {
	const lines = collapsed ? [] : chunk(group.discussions, columns)
	const cards = lines.map(
		(discussions, index): DiscussionCardsRow => ({
			type: "cards",
			key: `${group.key}-${discussions[0].id}`,
			discussions,
			gapAfter: index === lines.length - 1 ? GROUP_GAP : DISCUSSION_CARD_GAP,
		}),
	)

	if (!group.title) {
		return cards
	}

	const header: DiscussionHeaderRow = {
		type: "header",
		key: `header-${group.key}`,
		groupKey: group.key,
		title: group.title,
		count: group.discussions.length,
		collapsed,
		gapAfter: collapsed ? GROUP_GAP : HEADER_GAP,
	}
	return [header, ...cards]
}

export function buildDiscussionRows(
	groups: DiscussionGroup[],
	collapsedGroups: DiscussionGroupKey[],
	columns: number,
) {
	return groups.flatMap((group) =>
		buildGroupRows(group, collapsedGroups.includes(group.key), columns),
	)
}
