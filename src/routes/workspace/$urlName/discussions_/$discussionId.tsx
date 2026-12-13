import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { DiscussionScreen } from "src/components/DiscussionScreen/DiscussionScreen"
import { DiscussionDetailsModal } from "src/components/Discussions/DiscussionDetailsModal"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AuthorizationWrapper } from "src/wrappers/AuthorizationWrapper"
import { z } from "zod"

// The edit modal is a search param, so it opens over whichever tab is showing
const DiscussionSearchSchema = z.object({
	editDetails: z.boolean().optional(),
})

// `discussions_` renders the screen as a page of its own, not inside the discussions list layout
export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId",
)({
	component: DiscussionPage,
	validateSearch: DiscussionSearchSchema,
})

function DiscussionPage() {
	const { discussionId } = Route.useParams()
	const { editDetails } = Route.useSearch()
	const { workspace } = useWorkspace()
	const navigate = useNavigate()

	function handleEdit() {
		navigate({
			to: ".",
			search: (prev) => ({ ...prev, editDetails: true }),
		})
	}

	function handleCloseEdit() {
		navigate({
			to: ".",
			search: (prev) => ({ ...prev, editDetails: undefined }),
			replace: true,
		})
	}

	return (
		<>
			<DiscussionScreen discussionId={discussionId} onEdit={handleEdit} />
			{editDetails && (
				<AuthorizationWrapper
					type={PermissionType.MANAGER}
					workspaceId={workspace.id}
				>
					<DiscussionDetailsModal
						sourceId={Number(discussionId)}
						onClose={handleCloseEdit}
					/>
				</AuthorizationWrapper>
			)}
		</>
	)
}
