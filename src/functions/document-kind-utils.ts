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

/** The short type shown in the file row, e.g. "PDF" or "DOCX". */
export function getDocumentTypeLabel(fileName: string): string {
	const extension = getFileExtension(fileName)

	return extension
		? extension.toUpperCase()
		: DOCUMENT_KIND_LABEL[DocumentKind.OTHER]
}
