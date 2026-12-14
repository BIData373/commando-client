import { createFileRoute } from "@tanstack/react-router"
import { DocumentPage } from "../../components/DiscussionDocuments/DocumentPage"

// Outside the workspace layout on purpose: assignees open it from the task panel
// without workspace permission, and it shows no header.
export const Route = createFileRoute("/documents/$documentId")({
	parseParams: ({ documentId }) => ({ documentId: Number(documentId) }),
	stringifyParams: ({ documentId }) => ({ documentId: String(documentId) }),
	component: DocumentRoutePage,
})

function DocumentRoutePage() {
	const { documentId } = Route.useParams()

	return <DocumentPage documentId={documentId} />
}
