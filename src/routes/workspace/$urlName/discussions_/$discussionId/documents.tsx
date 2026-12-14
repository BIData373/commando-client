import { createFileRoute } from "@tanstack/react-router"
import { DiscussionDocumentsTab } from "src/components/DiscussionDocuments/DiscussionDocumentsTab"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId/documents",
)({
	component: DiscussionDocumentsPage,
})

function DiscussionDocumentsPage() {
	const { discussionId } = Route.useParams()

	return <DiscussionDocumentsTab sourceId={Number(discussionId)} />
}
