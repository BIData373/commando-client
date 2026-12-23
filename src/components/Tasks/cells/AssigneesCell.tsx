import type { CellContext } from "@tanstack/react-table"
import type { TaskRowDto } from "src/api/model"
import type { AppTableFeatures } from "src/consts/table-features"
import { useTaskTable } from "src/providers/TaskTableProvider"
import {
	hasArchivedAssignee,
	isTaskFullyMerged,
} from "src/utils/task-table-utils"
import { AssigneeAvatars } from "./AssigneeAvatars"

export function AssigneesCell<TTask extends TaskRowDto, TValue>({
	row,
	table,
}: CellContext<AppTableFeatures, TTask, TValue>) {
	const { alwaysShowOtherAssignees } = useTaskTable()
	const { assignee, otherAssignees } = row.original

	if (!assignee) return null

	// Merged rows already show every assignee, so the count only matters when some are missing from the run
	const showOtherAssignees =
		alwaysShowOtherAssignees ||
		hasArchivedAssignee(row.original) ||
		!isTaskFullyMerged(table.getRowModel().rows, row)

	return (
		<AssigneeAvatars
			assignee={assignee}
			otherAssignees={otherAssignees}
			showOtherAssignees={showOtherAssignees}
		/>
	)
}
