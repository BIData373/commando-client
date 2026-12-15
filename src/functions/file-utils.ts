import { compact } from "lodash"
import mime from "mime"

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

type MediaKind =
	| typeof DocumentKind.IMAGE
	| typeof DocumentKind.VIDEO
	| typeof DocumentKind.AUDIO

/** The media kinds are told apart by the MIME type the package knows for the extension. */
const MEDIA_KIND_BY_MIME_PREFIX: Record<string, MediaKind> = {
	"image/": DocumentKind.IMAGE,
	"video/": DocumentKind.VIDEO,
	"audio/": DocumentKind.AUDIO,
}

const EXTENSIONS_BY_KIND: Record<
	Exclude<DocumentKind, "OTHER" | MediaKind>,
	string[]
> = {
	PDF: ["pdf"],
	WORD: ["doc", "docx"],
	SPREADSHEET: ["xls", "xlsx", "csv"],
	PRESENTATION: ["ppt", "pptx"],
	TEXT: ["txt"],
	ARCHIVE: ["zip", "rar", "7z"],
	EMAIL: ["eml", "msg"],
	CODE: ["js", "html", "css"],
}

const EXTRACTION_EXTENSIONS = [
	...EXTENSIONS_BY_KIND.PDF,
	...EXTENSIONS_BY_KIND.WORD,
]

const EXTRACTION_MIME_TYPES = compact(
	EXTRACTION_EXTENSIONS.map((extension) => mime.getType(extension)),
)

/** The `accept` value for a file input limited to the files tasks can be extracted from. */
export const EXTRACTION_FILE_ACCEPT = [
	...EXTRACTION_EXTENSIONS.map((extension) => `.${extension}`),
	...EXTRACTION_MIME_TYPES,
].join(",")

const NO_EXTENSION_LABEL = "קובץ אחר"

/**
 * The files the browser renders by itself. The type comes from the extension, never from the
 * uploader: a .txt sent as text/html would run inside the app. Code files are left out for the
 * same reason, so this list stays explicit instead of accepting whatever the library knows.
 */
const PREVIEWABLE_EXTENSIONS = [
	"pdf",
	"txt",
	"jpg",
	"jpeg",
	"png",
	"webp",
	"mp4",
	"mov",
	"mp3",
	"wav",
]

const TEXT_MIME_PREFIX = "text/"
const UTF8_CHARSET = ";charset=utf-8"

const BYTES_IN_KB = 1024
const SIZE_PRECISION = 10
const SIZE_UNITS = ["B", "KB", "MB", "GB"]

/** Lower case, without the dot; empty when the name has none. */
export function getFileExtension(fileName: string): string {
	const dotIndex = fileName.lastIndexOf(".")

	return dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : ""
}

export function isExtractionFile(file: File): boolean {
	return (
		EXTRACTION_EXTENSIONS.includes(getFileExtension(file.name)) ||
		EXTRACTION_MIME_TYPES.includes(file.type)
	)
}

export function getDocumentKind(fileName: string): DocumentKind {
	const extension = getFileExtension(fileName)
	const mimeType = mime.getType(extension) ?? ""
	const mediaPrefix = Object.keys(MEDIA_KIND_BY_MIME_PREFIX).find((prefix) =>
		mimeType.startsWith(prefix),
	)

	if (mediaPrefix) {
		return MEDIA_KIND_BY_MIME_PREFIX[mediaPrefix]
	}

	const kind = (
		Object.keys(EXTENSIONS_BY_KIND) as (keyof typeof EXTENSIONS_BY_KIND)[]
	).find((candidate) => EXTENSIONS_BY_KIND[candidate].includes(extension))

	return kind ?? DocumentKind.OTHER
}

export function getPreviewMimeType(fileName: string): string | undefined {
	const extension = getFileExtension(fileName)

	if (!PREVIEWABLE_EXTENSIONS.includes(extension)) {
		return undefined
	}

	const mimeType = mime.getType(extension) ?? undefined

	return mimeType?.startsWith(TEXT_MIME_PREFIX)
		? mimeType + UTF8_CHARSET
		: mimeType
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
