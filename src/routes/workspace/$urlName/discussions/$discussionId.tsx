import { createFileRoute, useMatch, useNavigate } from "@tanstack/react-router"
import { DiscussionScreen } from "src/components/DiscussionScreen/DiscussionScreen"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId",
)({
	component: DiscussionPage,
})

function DiscussionPage() {
	const { urlName, discussionId } = Route.useParams()
	const navigate = useNavigate()
	const isDocumentsTab = !!useMatch({
		from: "/workspace/$urlName/discussions/$discussionId/documents",
		shouldThrow: false,
	})

	// The edit modal is a child route of each tab, so it opens over whichever tab is showing
	function handleEdit() {
		navigate({
			to: isDocumentsTab
				? "/workspace/$urlName/discussions/$discussionId/documents/edit"
				: "/workspace/$urlName/discussions/$discussionId/tasks/edit",
			params: { urlName, discussionId },
		})
	}

	return <DiscussionScreen discussionId={discussionId} onEdit={handleEdit} />
}
