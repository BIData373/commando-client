import { createFileRoute } from "@tanstack/react-router"
import TaskDetailView from "src/components/TaskDetail/TaskDetailView"
import { useTaskDetail } from "src/hooks/useTaskDetail"
import { useWorkspaceMismatchError } from "src/hooks/useWorkspaceMismatchError"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/tasks/$taskId/",
)({
	component: DiscussionTaskDetail,
})

function DiscussionTaskDetail() {
	const { taskId } = Route.useParams()
	const { task, isFetched } = useTaskDetail(taskId)

	useWorkspaceMismatchError(isFetched, task)

	return <TaskDetailView task={task} />
}
