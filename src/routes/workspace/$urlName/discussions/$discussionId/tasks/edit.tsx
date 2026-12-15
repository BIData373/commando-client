import { createFileRoute } from "@tanstack/react-router"
import { EditDiscussionDetails } from "src/components/DiscussionPage/EditDiscussionDetails"
import { DiscussionTab } from "src/functions/discussion-page-utils"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/edit",
)({
	component: () => <EditDiscussionDetails tab={DiscussionTab.TASKS} />,
})
