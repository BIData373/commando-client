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

const NO_EXTENSION_LABEL = "קובץ אחר"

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

const BYTES_IN_KB = 1024
const SIZE_PRECISION = 10
const SIZE_UNITS = ["B", "KB", "MB", "GB"]

/** Lower case, without the dot; empty when the name has none. */
export function getFileExtension(fileName: string): string {
	const dotIndex = fileName.lastIndexOf(".")

	return dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : ""
}

export function getDocumentKind(fileName: string): DocumentKind {
	const extension = getFileExtension(fileName)
	const kind = Object.values(DocumentKind).find(
		(candidate) =>
			candidate !== DocumentKind.OTHER &&
			EXTENSIONS_BY_KIND[candidate].includes(extension),
	)

	return kind ?? DocumentKind.OTHER
}

export function getPreviewMimeType(fileName: string): string | undefined {
	return PREVIEW_MIME_TYPE_BY_EXTENSION[getFileExtension(fileName)]
}

export function isBrowserPreviewable(fileName: string): boolean {
	return getPreviewMimeType(fileName) !== undefined
}

/** The short type shown next to a file, e.g. "PDF" or "DOCX". */
export function getDocumentTypeLabel(fileName: string): string {
	return getFileExtension(fileName).toUpperCase() || NO_EXTENSION_LABEL
}

export function formatFileSize(bytes: number): string {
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
