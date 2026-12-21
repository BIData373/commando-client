import { createFileRoute, Outlet } from "@tanstack/react-router"
import { z } from "zod"
import { DiscussionsLayout } from "../../../../components/Discussions/DiscussionsLayout"
import { WorkspaceTabs } from "../../../../components/WorkspaceTabs"
import { CalendarRange } from "../../../../functions/calendar-range"

// Kept in the URL so "back" from a discussion returns to the same calendar range and search
const DiscussionsSearchSchema = z.object({
	date: z.string().optional(),
	range: z.enum(CalendarRange).optional(),
	search: z.string().optional(),
})

export const Route = createFileRoute("/workspace/$urlName/discussions/_list")({
	component: DiscussionsPage,
	validateSearch: DiscussionsSearchSchema,
	staticData: { restoreScrollByUrl: true },
})

function DiscussionsPage() {
	return (
		<>
			<WorkspaceTabs />
			<DiscussionsLayout />
			<Outlet />
		</>
	)
}
