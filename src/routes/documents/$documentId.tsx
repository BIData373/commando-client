import { createFileRoute } from "@tanstack/react-router"
import { useEffect } from "react"
import { useGetSourceAttachment } from "../../api/source-attachment/source-attachment"
import { DocumentViewer } from "../../components/DiscussionDocuments/DocumentViewer"
import { NoPreviewDocument } from "../../components/DiscussionDocuments/NoPreviewDocument"
import { isBrowserPreviewable } from "../../functions/file-utils"

// Outside the workspace layout on purpose: assignees open it from the task panel
// without workspace permission, and it shows no header.
export const Route = createFileRoute("/documents/$documentId")({
	parseParams: ({ documentId }) => ({ documentId: Number(documentId) }),
	stringifyParams: ({ documentId }) => ({ documentId: String(documentId) }),
	component: DocumentRoutePage,
})

/** The tab a document opens in: the file itself, or the no-preview page when the browser can't show it. */
function DocumentRoutePage() {
	const { documentId } = Route.useParams()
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
		<NoPreviewDocument document={document} />
	)
}
