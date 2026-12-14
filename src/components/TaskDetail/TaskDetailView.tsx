import { useMatch, useNavigate } from "@tanstack/react-router"
import type { TaskWithWorkspaceDto } from "src/api/model"
import { MobileViewTaskDetail } from "src/components/Mobile/task/MobileViewTaskDetail"
import { useIsMobile } from "src/hooks/use-mobile"
import TaskDetailPanel from "./TaskDetailPanel"

interface TaskDetailViewProps {
	task?: TaskWithWorkspaceDto
	showWorkspace?: boolean
	isArchived?: boolean
	isPersonal?: boolean
}

/** Mounted on a task's route under its list: closing goes up to the list, editing to the `edit` child. */
function TaskDetailView({
	task,
	showWorkspace,
	isArchived = false,
	isPersonal = false,
}: TaskDetailViewProps) {
	const navigate = useNavigate()
	const { fullPath } = useMatch({ strict: false })
	const isMobile = useIsMobile()

	if (!task) {
		return null
	}

	return isMobile ? (
		<MobileViewTaskDetail task={task} />
	) : (
		<TaskDetailPanel
			task={task}
			showWorkspace={showWorkspace}
			onClose={() => navigate({ from: fullPath, to: ".." })}
			onEdit={
				isArchived ? undefined : () => navigate({ to: `${fullPath}/edit` })
			}
			isArchived={isArchived}
			isPersonal={isPersonal}
		/>
	)
}

export default TaskDetailView
