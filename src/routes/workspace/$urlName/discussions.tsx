import { createFileRoute, Outlet } from "@tanstack/react-router"
import { DiscussionsSort, type UserViewDiscussionsDto } from "src/api/model"
import { DiscussionView } from "src/api/model/discussion-view"
import { useUserView } from "src/providers/UserViewProvider"
import { z } from "zod"
import { DiscussionsLayout } from "../../../components/Discussions/DiscussionsLayout"
import { WorkspaceTabs } from "../../../components/WorkspaceTabs"

export const DEFAULT_DISCUSSIONS_VIEW: UserViewDiscussionsDto = {
	sort: DiscussionsSort.DATE_DESC,
	tags: [],
	collapsedGroups: [],
	view: DiscussionView.CARDS,
}

const DiscussionsSearchSchema = z.object({
	view: z.enum(DiscussionView).optional(),
})

export const Route = createFileRoute("/workspace/$urlName/discussions")({
	component: DiscussionsPage,
	validateSearch: DiscussionsSearchSchema,
})

function DiscussionsPage() {
	const { view: searchView } = Route.useSearch()
	const { view: userView } = useUserView()

	const view =
		searchView ?? (userView.discussions ?? DEFAULT_DISCUSSIONS_VIEW).view

	return (
		<>
			<WorkspaceTabs />
			<DiscussionsLayout view={view} />
			<Outlet />
		</>
	)
}
