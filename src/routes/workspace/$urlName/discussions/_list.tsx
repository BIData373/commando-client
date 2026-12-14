import { createFileRoute, Outlet } from "@tanstack/react-router"
import { DiscussionsView } from "src/api/model"
import { DEFAULT_DISCUSSIONS_VIEW } from "src/consts/discussions"
import { useUserView } from "src/providers/UserViewProvider"
import { z } from "zod"
import { DiscussionsLayout } from "../../../../components/Discussions/DiscussionsLayout"
import { WorkspaceTabs } from "../../../../components/WorkspaceTabs"
import { CalendarRange } from "../../../../functions/calendar-range"

// Kept in the URL so "back" from a discussion returns to the same calendar range and search
const DiscussionsSearchSchema = z.object({
	view: z.enum(DiscussionsView).optional(),
	date: z.string().optional(),
	range: z.enum(CalendarRange).optional(),
	search: z.string().optional(),
})

export const Route = createFileRoute("/workspace/$urlName/discussions/_list")({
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
