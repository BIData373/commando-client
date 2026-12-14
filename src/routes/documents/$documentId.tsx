import { createFileRoute } from "@tanstack/react-router"
import { DocumentPage } from "../../components/DiscussionDocuments/DocumentPage"

// Outside the workspace layout on purpose: assignees open it from the task panel
// without workspace permission, and it shows no header.
export const Route = createFileRoute("/documents/$documentId")({
	component: DocumentRoutePage,
})

function DocumentRoutePage() {
	const { documentId } = Route.useParams()

	return <DocumentPage documentId={Number(documentId)} />
}
