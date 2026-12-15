import { Outlet } from "@tanstack/react-router"
import {
	DISCUSSION_COLUMN_ORDER,
	NO_HIDDEN_COLUMNS,
} from "src/functions/discussion-screen-utils"
import { TasksFiltersProvider } from "src/providers/TasksFiltersProvider"
import { LocalUserViewProvider } from "src/providers/UserViewProvider"
import { TooltipProvider } from "../ui/tooltip"
import { DiscussionTasksContent } from "./DiscussionTasksContent"

interface DiscussionTasksTabProps {
	discussionId: string
}

/** Column choices live only while the tab is open: nothing is saved as a preference. */
export function DiscussionTasksTab({ discussionId }: DiscussionTasksTabProps) {
	return (
		<LocalUserViewProvider
			defaultColumnOrder={DISCUSSION_COLUMN_ORDER}
			defaultHiddenColumns={NO_HIDDEN_COLUMNS}
		>
			<TasksFiltersProvider>
				<TooltipProvider>
					<DiscussionTasksContent sourceId={Number(discussionId)} />
				</TooltipProvider>
			</TasksFiltersProvider>
			<Outlet />
		</LocalUserViewProvider>
	)
}
