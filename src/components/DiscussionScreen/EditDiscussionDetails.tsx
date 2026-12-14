import { useNavigate, useParams } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { DiscussionTab } from "src/functions/discussion-screen-utils"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AuthorizationWrapper } from "src/wrappers/AuthorizationWrapper"
import { DiscussionDetailsModal } from "../Discussions/DiscussionDetailsModal"

interface EditDiscussionDetailsProps {
	/** The tab the modal opened over, and returns to on close. */
	tab: DiscussionTab
}

export function EditDiscussionDetails({ tab }: EditDiscussionDetailsProps) {
	const { urlName, discussionId } = useParams({
		from: "/workspace/$urlName/discussions/$discussionId",
	})
	const { workspace } = useWorkspace()
	const navigate = useNavigate()

	function handleClose() {
		navigate({
			to:
				tab === DiscussionTab.DOCUMENTS
					? "/workspace/$urlName/discussions/$discussionId/documents"
					: "/workspace/$urlName/discussions/$discussionId/tasks",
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
