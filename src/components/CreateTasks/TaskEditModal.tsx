import { useMatch, useNavigate } from "@tanstack/react-router"
import type { TaskWithWorkspaceDto } from "src/api/model"
import CreateTaskModal from "./CreateTaskModal"

interface TaskEditModalProps {
	task?: TaskWithWorkspaceDto
}

/** Mounted on a task's `edit` route: saving or cancelling goes back to the task, closing to the list. */
function TaskEditModal({ task }: TaskEditModalProps) {
	const navigate = useNavigate()
	const { fullPath } = useMatch({ strict: false })

	if (!task) {
		return null
	}

	function backToTask() {
		navigate({ from: fullPath, to: ".." })
	}

	return (
		<CreateTaskModal
			workspaceId={task.workspace.id}
			task={task}
			onClose={() => navigate({ from: fullPath, to: "../.." })}
			onSave={backToTask}
			onCancel={backToTask}
		/>
	)
}

export default TaskEditModal
