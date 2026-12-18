import { createFileRoute } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { EditDiscussionDetails } from "src/components/DiscussionPage/EditDiscussionDetails"
import { DiscussionTab } from "src/functions/discussion-page-utils"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/documents/edit",
)({
	component: () => <EditDiscussionDetails tab={DiscussionTab.DOCUMENTS} />,
	staticData: { requiredPermission: PermissionType.MANAGER },
})
