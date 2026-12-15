import AssigneeExpansionPanel from "./AssigneeExpansionPanel"
import type { NewTaskRow } from "./TasksColumns"

interface TaskAssigneeExpansionProps {
	workspaceId: number
	row: NewTaskRow
	onUpdateRow: (id: number, updates: Partial<NewTaskRow>) => void
	onCollapse: (id: number) => void
}

function TaskAssigneeExpansion({
	workspaceId,
	row,
	onUpdateRow,
	onCollapse,
}: TaskAssigneeExpansionProps) {
	function handleDetailChange(assigneeId: number, value: string) {
		onUpdateRow(row.id, {
			assigneeDetails: {
				...row.assigneeDetails,
				[assigneeId]: value,
			},
		})
	}

	function handleRemoveAssignee(assigneeId: number) {
		const nextIds = row.assigneeIds.filter((id) => id !== assigneeId)
		const nextDetails = Object.fromEntries(
			Object.entries(row.assigneeDetails).filter(
				([id]) => Number(id) !== assigneeId,
			),
		)

		onUpdateRow(row.id, {
			assigneeIds: nextIds,
			assigneeDetails: nextDetails,
		})
	}

	function handleCollapse() {
		onCollapse(row.id)
	}

	return (
		<AssigneeExpansionPanel
			workspaceId={workspaceId}
			assigneeIds={row.assigneeIds}
			directiveTitle={row.title}
			assigneeDetails={row.assigneeDetails}
			onDetailChange={handleDetailChange}
			onRemoveAssignee={handleRemoveAssignee}
			onCollapse={handleCollapse}
		/>
	)
}

export default TaskAssigneeExpansion
