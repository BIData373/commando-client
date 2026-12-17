import { formatDateMonthYear } from "../utils/time-format"

export const MAX_DISCUSSION_DOCUMENTS = 15

export const UPLOAD_DOCUMENT_LABEL = "העלה מסמך"
export const DROP_FILES_HINT = "אפשר לגרור קבצים לכאן"
export const UPLOADING_LABEL = "מעלה…"
export const UPLOAD_FAILED_MESSAGE =
	"ההעלאה נכשלה. אפשר לנסות שוב או להסיר את הקובץ."
export const RETRY_UPLOAD_LABEL = "נסה שוב"
export const DOCUMENT_ACTIONS_LABEL = "פעולות מסמך"
export const REMOVE_UPLOAD_LABEL = "הסרה"
export const CLOSE_LABEL = "סגירה"
export const DOWNLOAD_LABEL = "הורדה"
export const DELETE_DOCUMENT_LABEL = "מחיקה"
export const DOCUMENT_DELETED_MESSAGE = "המסמך נמחק"
export const NO_PREVIEW_MESSAGE =
	"אין תצוגה מקדימה לקובץ מסוג זה. אפשר להוריד אותו ולפתוח במחשב."

export const DELETE_DOCUMENT_DIALOG = {
	title: "מחיקת קובץ",
	text: "לאחר המחיקה לא ניתן לשחזר את המסמך.",
	confirm: "מחק קובץ",
	cancel: "ביטול",
} as const

export const LIMIT_REACHED_TOOLTIP = `הגעתם למגבלה של ${MAX_DISCUSSION_DOCUMENTS} קבצים לדיון. כדי להעלות קובץ חדש, צריך למחוק קובץ קיים.`
export const LIMIT_EXCEEDED_TITLE = `אפשר להעלות עד ${MAX_DISCUSSION_DOCUMENTS} קבצים לדיון`

interface DocumentGroupCopy {
	title: string
	description: string
	emptyTitle: string
	moveLabel: string
	movedMessage: string
}

/** Keyed by `visibleToAssignees`: internal documents are hidden from assignees. */
export const DOCUMENT_GROUP_COPY: Record<
	"internal" | "distribution",
	DocumentGroupCopy
> = {
	internal: {
		title: "מסמכים פנימיים",
		description: "זמינים למשתמשים עם הרשאה לסביבה בלבד.",
		emptyTitle: "אין מסמכים פנימיים",
		moveLabel: "העברה למסמכים להפצה",
		movedMessage: "המסמך הועבר למסמכים להפצה",
	},
	distribution: {
		title: "מסמכים להפצה",
		description: "זמינים גם ל'אחראים' מקבלי ההנחיות",
		emptyTitle: "אין מסמכים להפצה",
		moveLabel: "העברה למסמכים פנימיים",
		movedMessage: "המסמך הועבר למסמכים פנימיים",
	},
}

export function getGroupKey(visibleToAssignees: boolean) {
	return visibleToAssignees ? "distribution" : "internal"
}

export function formatUploadDate(createdAt: Date | string): string {
	return `הועלה ב־${formatDateMonthYear(new Date(createdAt))}`
}

export function formatLimitExceededMessage(
	existingCount: number,
	selectedCount: number,
): string {
	const remaining = Math.max(0, MAX_DISCUSSION_DOCUMENTS - existingCount)

	return `בדיון יש כבר ${existingCount} קבצים, ובחרתם ${selectedCount}, ולכן לא הועלה אף קובץ. אפשר להוסיף עוד ${remaining}. בחרו עד ${remaining} קבצים ונסו שוב.`
}
