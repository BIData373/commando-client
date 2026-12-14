import { createFileRoute, Outlet } from "@tanstack/react-router"
import { z } from "zod"
import { DiscussionsLayout } from "../../../../components/Discussions/DiscussionsLayout"
import { WorkspaceTabs } from "../../../../components/WorkspaceTabs"
import { CalendarRange } from "../../../../functions/calendar-range"

export enum DiscussionsView {
	CALENDAR = "CALENDAR",
	CARDS = "CARDS",
}

// Kept in the URL so "back" from a discussion returns to the same calendar range and search
const DiscussionsSearchSchema = z.object({
	view: z.enum(DiscussionsView).default(DiscussionsView.CALENDAR),
	date: z.string().optional(),
	range: z.enum(CalendarRange).optional(),
	search: z.string().optional(),
})

export const Route = createFileRoute("/workspace/$urlName/discussions/_list")({
	component: DiscussionsPage,
	validateSearch: DiscussionsSearchSchema,
})

function DiscussionsPage() {
	const { view } = Route.useSearch()
	const navigate = Route.useNavigate()

	function handleViewChange(newView: DiscussionsView) {
		navigate({ search: (prev) => ({ ...prev, view: newView }) })
	}

	return (
		<>
			<WorkspaceTabs />
			<DiscussionsLayout view={view} onViewChange={handleViewChange} />
			<Outlet />
		</>
	)
}
