import { useNavigate } from "@tanstack/react-router"
import type { DeadlineType, WorkspaceStatusType } from "src/api/model"
import { useOpenTask } from "src/hooks/useOpenTask"
import type { TasksSearchSchemaType } from "src/routes/workspace/$urlName/tasks"
import { WorkspaceTabs } from "../WorkspaceTabs"
import WorkspaceTaskTable from "./WorkspaceTaskTable"

export interface TasksLayoutProps {
	urlName: string
	statusFilter: WorkspaceStatusType[]
	deadlineTypeFilter: DeadlineType[]
	assigneeFilter: string[]
}

function TasksLayout({
	urlName,
	statusFilter = [],
	deadlineTypeFilter = [],
	assigneeFilter = [],
}: TasksLayoutProps) {
	const navigate = useNavigate()
	const { openTask, editTask } = useOpenTask(
		"/workspace/$urlName/tasks/$taskId",
	)

	function navigateToTasks(taskFilter: Partial<TasksSearchSchemaType>) {
		navigate({
			to: "/workspace/$urlName/tasks",
			params: { urlName },
			search: {
				statusFilter,
				deadlineTypeFilter,
				...taskFilter,
			},
		})
	}

	function handleColumnFiltersChange(
		newStatusFilter: WorkspaceStatusType[],
		newDeadlineTypeFilter: DeadlineType[],
	) {
		navigateToTasks({
			statusFilter: newStatusFilter,
			deadlineTypeFilter: newDeadlineTypeFilter,
		})
	}

	function handleClearColumnFilters() {
		navigateToTasks({
			statusFilter: [],
			deadlineTypeFilter: [],
		})
	}

	return (
		<>
			<WorkspaceTabs />
			<WorkspaceTaskTable
				onOpenTask={openTask}
				onEdit={editTask}
				clearColumnFilters={handleClearColumnFilters}
				onColumnFilterChange={handleColumnFiltersChange}
				deadlineTypeFilter={deadlineTypeFilter}
				statusFilter={statusFilter}
				assigneeFilter={assigneeFilter}
			/>
		</>
	)
}

export default TasksLayout
