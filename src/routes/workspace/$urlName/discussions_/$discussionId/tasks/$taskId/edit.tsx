import { createFileRoute } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import TaskEditModal from "src/components/CreateTasks/TaskEditModal"
import { useTaskDetail } from "src/hooks/useTaskDetail"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { AuthorizationWrapper } from "src/wrappers/AuthorizationWrapper"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId/tasks/$taskId/edit",
)({
	component: DiscussionTaskEdit,
})

function DiscussionTaskEdit() {
	const { urlName, discussionId, taskId } = Route.useParams()
	const { workspace } = useWorkspace()
	const { task } = useTaskDetail(taskId)

	return (
		<AuthorizationWrapper
			type={PermissionType.MANAGER}
			workspaceId={workspace.id}
		>
			<TaskEditModal
				task={task}
				closeTo={{
					to: "/workspace/$urlName/discussions/$discussionId/tasks",
					params: { urlName, discussionId },
				}}
				viewTo={{
					to: "/workspace/$urlName/discussions/$discussionId/tasks/$taskId",
					params: { urlName, discussionId, taskId },
				}}
			/>
		</AuthorizationWrapper>
	)
}
