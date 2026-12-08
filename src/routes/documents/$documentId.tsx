import { createFileRoute } from "@tanstack/react-router"
import { NoPreviewDocument } from "../../components/DiscussionDocuments/NoPreviewDocument"

// Outside the workspace layout on purpose: assignees open it from the task panel
// without workspace permission, and it shows no header.
export const Route = createFileRoute("/documents/$documentId")({
	component: DocumentNoPreviewPage,
})

function DocumentNoPreviewPage() {
	const { documentId } = Route.useParams()

	return <NoPreviewDocument documentId={Number(documentId)} />
}
