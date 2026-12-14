import { orderBy } from "lodash"
import type { SourceAttachmentDto } from "../api/model"
import { formatDateMonthYear } from "../utils/time-format"
import { MAX_DISCUSSION_DOCUMENTS } from "./discussion-document-copy"

const UNKNOWN_SIZE_LABEL = "גודל לא ידוע"
const BYTES_IN_KB = 1024
const SIZE_PRECISION = 10
const SIZE_UNITS = ["B", "KB", "MB", "GB"]

/** null: the size could not be read. */
export function formatFileSize(bytes: number | null): string {
	if (bytes === null) {
		return UNKNOWN_SIZE_LABEL
	}

	let value = bytes
	let unitIndex = 0

	while (value >= BYTES_IN_KB && unitIndex < SIZE_UNITS.length - 1) {
		value /= BYTES_IN_KB
		unitIndex++
	}

	const rounded =
		unitIndex === 0
			? value
			: Math.round(value * SIZE_PRECISION) / SIZE_PRECISION

	return `${rounded} ${SIZE_UNITS[unitIndex]}`
}

export function formatUploadDate(createdAt: Date | string): string {
	return `הועלה ב־${formatDateMonthYear(new Date(createdAt))}`
}

export function sortDocumentsNewestFirst(
	documents: SourceAttachmentDto[],
): SourceAttachmentDto[] {
	return orderBy(
		documents,
		[({ createdAt }) => new Date(createdAt).getTime(), "id"],
		["desc", "desc"],
	)
}

export function formatLimitExceededMessage(
	existingCount: number,
	selectedCount: number,
): string {
	const remaining = Math.max(0, MAX_DISCUSSION_DOCUMENTS - existingCount)

	return `בדיון יש כבר ${existingCount} קבצים, ובחרתם ${selectedCount}, ולכן לא הועלה אף קובץ. אפשר להוסיף עוד ${remaining}. בחרו עד ${remaining} קבצים ונסו שוב.`
}
