import { createFileRoute } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import TaskEditModal from "src/components/CreateTasks/TaskEditModal"
import { useTaskDetail } from "src/hooks/useTaskDetail"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/$taskId/edit",
)({
	component: DiscussionTaskEdit,
	staticData: { requiredPermission: PermissionType.MANAGER },
})

function DiscussionTaskEdit() {
	const { urlName, discussionId, taskId } = Route.useParams()
	const { task } = useTaskDetail(taskId)

	return (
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
	)
}
