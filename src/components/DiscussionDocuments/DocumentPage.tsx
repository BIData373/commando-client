import { useEffect } from "react"
import { useGetSourceAttachment } from "../../api/source-attachment/source-attachment"
import { isBrowserPreviewable } from "../../functions/discussion-document-utils"
import { DocumentViewer } from "./DocumentViewer"
import { NoPreviewDocument } from "./NoPreviewDocument"

interface DocumentPageProps {
	documentId: number
}

/** The tab a document opens in: the file itself, or the no-preview page when the browser can't show it. */
export function DocumentPage({ documentId }: DocumentPageProps) {
	const { data: document } = useGetSourceAttachment({ id: documentId })

	useEffect(() => {
		if (document) {
			window.document.title = document.name
		}
	}, [document])

	if (!document) {
		return null
	}

	return isBrowserPreviewable(document.name) ? (
		<DocumentViewer document={document} />
	) : (
		<NoPreviewDocument documentId={documentId} />
	)
}
