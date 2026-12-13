export const EXTRACTION_FILE_EXTENSIONS = [".pdf", ".doc", ".docx"]

export const EXTRACTION_FILE_MIME_TYPES = [
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]

/** The `accept` value for a file input limited to the extraction file types. */
export const EXTRACTION_FILE_ACCEPT = [
	...EXTRACTION_FILE_EXTENSIONS,
	...EXTRACTION_FILE_MIME_TYPES,
].join(",")
