import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AuthorizationWrapper } from "src/wrappers/AuthorizationWrapper"
import { DiscussionDetailsModal } from "../../../../../components/Discussions/DiscussionDetailsModal"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/edit",
)({
	component: EditDiscussion,
})

function EditDiscussion() {
	const { urlName, discussionId } = Route.useParams()
	const { workspace } = useWorkspace()
	const navigate = useNavigate()

	function handleClose() {
		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			search: (prev) => prev,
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
