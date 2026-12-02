import styled from "@emotion/styled"
import { useNavigate } from "@tanstack/react-router"
import { useListAssignees } from "src/api/assignee/assignee"
import { PermissionType, type TaskRowDto } from "src/api/model"
import { useGetMyPermission } from "src/api/permission/permission"
import { useListTaskRows } from "src/api/task/task"
import { TEST_IDS } from "src/consts/test-ids"
import { useFilteredTasks } from "src/hooks/useFilteredTasks"
import { useOpenTask } from "src/hooks/useOpenTask"
import { useUserView } from "src/providers/UserViewProvider"
import { useWorkspace } from "src/providers/WorkspaceProvider"
import { CreateTaskButton } from "../shared/CreateTaskButton"
import { TasksDatePicker } from "../shared/TasksDatePicker/TasksDatePicker"
import { AssigneeFilterDropdown } from "./AssigneeFilterDropdown/AssigneeFilterDropdown"
import FocusedInstructions from "./FocusedInstructions"
import RecentlyCompleted from "./RecentlyCompleted"
import StatusCard from "./StatusCard"
import SystemDistribution from "./SystemDistribution"

export function DashboardContent() {
	const {
		workspace: { id, urlName },
	} = useWorkspace()

	const navigate = useNavigate()
	const { openTask } = useOpenTask("/workspace/$urlName/dashboard/$taskId")

	const { view, updateView } = useUserView()
	const assigneeFilter = view.dashboard.assigneeFilter ?? []

	const { data: taskRows = [], isLoading } = useListTaskRows({
		workspaceId: id,
		isArchived: false,
	})

	const { data: myPermission } = useGetMyPermission({ workspaceId: id })

	const { data: assignees = [] } = useListAssignees({ workspaceId: id })

	const selectedAssigneeIds = assignees
		.filter((assignee) => assigneeFilter.includes(assignee.name))
		.map((assignee) => assignee.id)

	const filteredTasks = useFilteredTasks(taskRows, {
		skipQuickFilters: true,
		additionalFilter: (task) => matchesAssigneeFilter(task, assigneeFilter),
	})

	const tasks = [...filteredTasks].sort(
		(a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
	)

	function handleSetAssignees() {
		navigate({
			to: "/workspace/$urlName/settings/assignees",
			params: { urlName },
		})
	}

	function matchesAssigneeFilter(task: TaskRowDto, assigneeNames: string[]) {
		if (assigneeNames.length === 0) return true

		return task.assignee ? assigneeNames.includes(task.assignee.name) : false
	}

	function handleApplyAssigneeFilter(ids: number[]) {
		const names = assignees
			.filter((assignee) => ids.includes(assignee.id))
			.map((assignee) => assignee.name)

		updateView({
			...view,
			dashboard: {
				...view.dashboard,
				assigneeFilter: names,
			},
		})
	}

	return (
		<ContentArea data-testid={TEST_IDS.dashboard.content}>
			<ButtonGroup>
				{myPermission?.type === PermissionType.MANAGER && (
					<CreateTaskButton context="dashboard" />
				)}

				<FilterSlot>
					<AssigneeFilterDropdown
						workspaceId={id}
						selectedIds={selectedAssigneeIds}
						onApply={handleApplyAssigneeFilter}
					/>
				</FilterSlot>

				<DatePickerSlot>
					<TasksDatePicker showPlaceholder />
				</DatePickerSlot>
			</ButtonGroup>

			<GridLayout>
				<FocusedInstructions
					onClick={openTask}
					tasks={tasks}
					isLoading={isLoading}
				/>
				<StatusCard tasks={tasks} isLoading={isLoading} />
				<RecentlyCompleted
					onClick={openTask}
					tasks={tasks}
					isLoading={isLoading}
				/>
				<SystemDistribution
					onSetAssignees={handleSetAssignees}
					tasks={tasks}
					isLoading={isLoading}
				/>
			</GridLayout>
		</ContentArea>
	)
}

const ContentArea = styled.div`
  display: flex;
  flex-direction: column;
  color: var(--sea-ink-soft);
  padding-top: 24px;
`

const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  `

const FilterSlot = styled.div`
  margin-inline-start: auto;
  `

const DatePickerSlot = styled.div``

const GridLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 450px;
  gap: 30px 62px;
  margin-top: 28px;

  @media (max-width: 1300px) {
    grid-template-columns: 1fr 1fr;
    grid-auto-flow: dense;
    gap: 48px 24px;
  }
`
