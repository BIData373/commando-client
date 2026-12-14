import { createFileRoute } from "@tanstack/react-router"
import { useTaskDetail } from "src/hooks/useTaskDetail"
import TaskDetailView from "../../../../../components/TaskDetail/TaskDetailView"

export const Route = createFileRoute("/workspace/$urlName/archive/$taskId/")({
	component: WorkspaceArchiveTaskDetail,
})

function WorkspaceArchiveTaskDetail() {
	const { taskId } = Route.useParams()
	const { task } = useTaskDetail(taskId)

	return <TaskDetailView task={task} isArchived={true} />
}
