import { createFileRoute, Outlet } from "@tanstack/react-router"
import { DiscussionDocumentsTab } from "src/components/DiscussionDocuments/DiscussionDocumentsTab"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/documents",
)({
	component: DiscussionDocumentsPage,
})

function DiscussionDocumentsPage() {
	const { discussionId } = Route.useParams()

	return (
		<>
			<DiscussionDocumentsTab sourceId={Number(discussionId)} />
			<Outlet />
		</>
	)
}
