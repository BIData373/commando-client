import { countBy, map } from "lodash"
import type {
	TaskRowDto,
	TasksCountsDto,
	WorkspaceStatusDto,
} from "src/api/model"
import { WorkspaceStatusType } from "src/api/model"
import { STATUS_DEFAULTS } from "../consts/status-defaults"

export interface StatusTaskCount
	extends Pick<WorkspaceStatusDto, "name" | "color"> {
	id: string | number
	count: number
}

// Maps a status type to its field on TasksCountsDto
const TASKS_COUNTS_FIELD: Record<WorkspaceStatusType, keyof TasksCountsDto> = {
	[WorkspaceStatusType.NOT_STARTED]: "not_started",
	[WorkspaceStatusType.IN_PROGRESS]: "in_progress",
	[WorkspaceStatusType.COMPLETED]: "done",
}

export function countTasksByStatus(
	tasks: TaskRowDto[],
	statuses: Record<number, WorkspaceStatusDto>,
): StatusTaskCount[] {
	const counts = countBy(tasks, "status.id")

	return map(statuses, (status) => ({
		...status,
		count: counts[status.id] ?? 0,
	}))
}

// Personal tasks span workspaces with their own status ids, so they are grouped by type
export function countTasksByStatusType(tasks: TaskRowDto[]): StatusTaskCount[] {
	const counts = countBy(tasks, "status.type")

	return map(STATUS_DEFAULTS, (status, type) => ({
		...status,
		id: type,
		count: counts[type] ?? 0,
	}))
}

// The API already groups tasks by status, so this only maps it to display shape
export function mapTasksCounts(tasksCounts: TasksCountsDto): StatusTaskCount[] {
	return map(STATUS_DEFAULTS, (status, type) => ({
		...status,
		id: type,
		count: tasksCounts[TASKS_COUNTS_FIELD[type as WorkspaceStatusType]],
	}))
}
