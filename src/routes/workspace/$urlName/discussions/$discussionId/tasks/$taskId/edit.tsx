import { createFileRoute } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import TaskEditModal from "src/components/CreateTasks/TaskEditModal"
import { useTaskDetail } from "src/hooks/useTaskDetail"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/$taskId/edit",
)({
	component: TaskEdit,
	staticData: { permission: PermissionType.MANAGER },
})

function TaskEdit() {
	const { taskId } = Route.useParams()
	const { task } = useTaskDetail(taskId)

	return <TaskEditModal task={task} />
}
