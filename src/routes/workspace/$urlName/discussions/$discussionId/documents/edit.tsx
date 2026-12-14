import { createFileRoute } from "@tanstack/react-router"
import { EditDiscussionDetails } from "src/components/DiscussionScreen/EditDiscussionDetails"
import { DiscussionTab } from "src/functions/discussion-screen-utils"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/documents/edit",
)({
	component: () => <EditDiscussionDetails tab={DiscussionTab.DOCUMENTS} />,
})
