import {
	DiscussionsSort,
	DiscussionsView,
	type UserViewDiscussionsDto,
} from "src/api/model"

export const DEFAULT_DISCUSSIONS_VIEW: UserViewDiscussionsDto = {
	sort: DiscussionsSort.DATE_DESC,
	tags: [],
	collapsedGroups: [],
	view: DiscussionsView.CARDS,
}

export const DISCUSSION_CARD_WIDTH = 326
export const DISCUSSION_CARD_GAP = 20
