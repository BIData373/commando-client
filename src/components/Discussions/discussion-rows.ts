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
	group: DiscussionGroup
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
	const header: DiscussionRow[] = group.title
		? [
				{
					type: "header",
					key: `header-${group.key}`,
					group,
					collapsed,
					gapAfter: collapsed ? GROUP_GAP : HEADER_GAP,
				},
			]
		: []
	if (collapsed) return header

	const lines = chunk(group.discussions, columns)
	const cards = lines.map(
		(discussions, index): DiscussionRow => ({
			type: "cards",
			key: `${group.key}-${discussions[0].id}`,
			discussions,
			gapAfter: index === lines.length - 1 ? GROUP_GAP : DISCUSSION_CARD_GAP,
		}),
	)
	return [...header, ...cards]
}

/** Flattens the groups into header and card-line rows so the list can be virtualized */
export function buildDiscussionRows(
	groups: DiscussionGroup[],
	collapsedGroups: DiscussionGroupKey[],
	columns: number,
) {
	return groups.flatMap((group) =>
		buildGroupRows(group, collapsedGroups.includes(group.key), columns),
	)
}
