import { isValid } from "date-fns"
import { type WorkspaceStatusDto, WorkspaceStatusType } from "src/api/model"
import { formatDateShort } from "./date-utils"

function formatStatusDate(date: Date | null | undefined): string | undefined {
	if (!date) return undefined
	const parsed = new Date(date)
	return isValid(parsed) ? formatDateShort(parsed) : undefined
}

export function getStatusTimeLabel(
	status: Pick<WorkspaceStatusDto, "type">,
	statusUpdatedAt: Date | null | undefined,
): string | undefined {
	switch (status.type) {
		case WorkspaceStatusType.IN_PROGRESS: {
			const date = formatStatusDate(statusUpdatedAt)
			return date && `החל עבודה ב: ${date}`
		}
		case WorkspaceStatusType.COMPLETED: {
			const date = formatStatusDate(statusUpdatedAt)
			return date && `בוצע ב: ${date}`
		}
		default:
			return undefined
	}
}
