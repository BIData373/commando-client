import { orderBy } from "lodash"
import type { SourceAttachmentDto } from "../api/model"
import { formatDateMonthYear } from "../utils/time-format"

export const MAX_DISCUSSION_DOCUMENTS = 15

export const DocumentKind = {
	PDF: "PDF",
	WORD: "WORD",
	SPREADSHEET: "SPREADSHEET",
	PRESENTATION: "PRESENTATION",
	TEXT: "TEXT",
	IMAGE: "IMAGE",
	VIDEO: "VIDEO",
	AUDIO: "AUDIO",
	ARCHIVE: "ARCHIVE",
	EMAIL: "EMAIL",
	CODE: "CODE",
	OTHER: "OTHER",
} as const

export type DocumentKind = (typeof DocumentKind)[keyof typeof DocumentKind]

const EXTENSIONS_BY_KIND: Record<Exclude<DocumentKind, "OTHER">, string[]> = {
	PDF: ["pdf"],
	WORD: ["doc", "docx"],
	SPREADSHEET: ["xls", "xlsx", "csv"],
	PRESENTATION: ["ppt", "pptx"],
	TEXT: ["txt"],
	IMAGE: ["jpg", "jpeg", "png", "webp"],
	VIDEO: ["mp4", "mov"],
	AUDIO: ["mp3", "wav"],
	ARCHIVE: ["zip", "rar", "7z"],
	EMAIL: ["eml", "msg"],
	CODE: ["js", "html", "css"],
}

export const DOCUMENT_KIND_LABEL: Record<DocumentKind, string> = {
	PDF: "מסמך PDF",
	WORD: "מסמך Word",
	SPREADSHEET: "גיליון אלקטרוני",
	PRESENTATION: "מצגת",
	TEXT: "קובץ טקסט",
	IMAGE: "תמונה",
	VIDEO: "וידאו",
	AUDIO: "שמע",
	ARCHIVE: "קובץ דחוס",
	EMAIL: "הודעת דוא״ל",
	CODE: "קובץ קוד",
	OTHER: "קובץ אחר",
}

/**
 * The files the browser renders by itself, with the type to render them as. The type comes from
 * the extension, never from the uploader: a .txt sent as text/html would run inside the app.
 * Code files are left out for the same reason.
 */
const PREVIEW_MIME_TYPE_BY_EXTENSION: Record<string, string> = {
	pdf: "application/pdf",
	txt: "text/plain;charset=utf-8",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
	mp4: "video/mp4",
	mov: "video/quicktime",
	mp3: "audio/mpeg",
	wav: "audio/wav",
}

export function getFileExtension(fileName: string): string {
	const dotIndex = fileName.lastIndexOf(".")

	return dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : ""
}

export function getDocumentKind(fileName: string): DocumentKind {
	const extension = getFileExtension(fileName)
	const match = Object.entries(EXTENSIONS_BY_KIND).find(([, extensions]) =>
		extensions.includes(extension),
	)

	return match ? (match[0] as DocumentKind) : DocumentKind.OTHER
}

export function getPreviewMimeType(fileName: string): string | undefined {
	return PREVIEW_MIME_TYPE_BY_EXTENSION[getFileExtension(fileName)]
}

export function isBrowserPreviewable(fileName: string): boolean {
	return getPreviewMimeType(fileName) !== undefined
}

/** The short type shown in the file row, e.g. "PDF" or "DOCX". */
export function getDocumentTypeLabel(fileName: string): string {
	const extension = getFileExtension(fileName)

	return extension
		? extension.toUpperCase()
		: DOCUMENT_KIND_LABEL[DocumentKind.OTHER]
}

const UNKNOWN_SIZE_LABEL = "גודל לא ידוע"
const BYTES_IN_KB = 1024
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

	const rounded = unitIndex === 0 ? value : Math.round(value * 10) / 10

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

export const DOCUMENTS_TAB_TITLE = "מסמכים מהדיון"
export const UPLOAD_DOCUMENT_LABEL = "העלה מסמך"
export const DROP_FILES_HINT = "אפשר לגרור קבצים לכאן"
export const UPLOADING_LABEL = "מעלה…"
export const UPLOAD_FAILED_MESSAGE =
	"ההעלאה נכשלה. אפשר לנסות שוב או להסיר את הקובץ."
export const RETRY_UPLOAD_LABEL = "נסה שוב"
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

export function formatLimitExceededMessage(
	existingCount: number,
	selectedCount: number,
): string {
	const remaining = Math.max(0, MAX_DISCUSSION_DOCUMENTS - existingCount)

	return `בדיון יש כבר ${existingCount} קבצים, ובחרתם ${selectedCount}, ולכן לא הועלה אף קובץ. אפשר להוסיף עוד ${remaining}. בחרו עד ${remaining} קבצים ונסו שוב.`
}

interface DocumentGroupCopy {
	title: string
	description: string
	emptyTitle: string
	moveLabel: string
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
	},
	distribution: {
		title: "מסמכים להפצה",
		description: "זמינים גם ל'אחראים' מקבלי ההנחיות",
		emptyTitle: "אין מסמכים להפצה",
		moveLabel: "העברה למסמכים פנימיים",
	},
}

export function getGroupKey(visibleToAssignees: boolean) {
	return visibleToAssignees ? "distribution" : "internal"
}
