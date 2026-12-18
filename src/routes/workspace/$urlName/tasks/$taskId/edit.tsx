import { createFileRoute } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { useTaskDetail } from "src/hooks/useTaskDetail"
import TaskEditModal from "../../../../../components/CreateTasks/TaskEditModal"

export const Route = createFileRoute("/workspace/$urlName/tasks/$taskId/edit")({
	component: TaskEdit,
	staticData: { requiredPermission: PermissionType.MANAGER },
})

function TaskEdit() {
	const { urlName, taskId } = Route.useParams()

	const { task } = useTaskDetail(taskId)

	return (
		<TaskEditModal
			task={task}
			closeTo={{
				to: "/workspace/$urlName/tasks",
				params: { urlName },
			}}
			viewTo={{
				to: "/workspace/$urlName/tasks/$taskId",
				params: { urlName, taskId },
			}}
		/>
	)
}
