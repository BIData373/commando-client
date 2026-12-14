import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { DiscussionDetailsModal } from "src/components/Discussions/DiscussionDetailsModal"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AuthorizationWrapper } from "src/wrappers/AuthorizationWrapper"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/edit",
)({
	component: DiscussionTasksEdit,
})

function DiscussionTasksEdit() {
	const { urlName, discussionId } = Route.useParams()
	const { workspace } = useWorkspace()
	const navigate = useNavigate()

	function handleClose() {
		navigate({
			to: "/workspace/$urlName/discussions/$discussionId/tasks",
			params: { urlName, discussionId },
		})
	}

	return (
		<AuthorizationWrapper
			type={PermissionType.MANAGER}
			workspaceId={workspace.id}
		>
			<DiscussionDetailsModal
				sourceId={Number(discussionId)}
				onClose={handleClose}
			/>
		</AuthorizationWrapper>
	)
}
