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
