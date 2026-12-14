import { createFileRoute } from "@tanstack/react-router"
import { DiscussionTasksTab } from "src/components/DiscussionScreen/DiscussionTasksTab"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId/tasks",
)({
	component: DiscussionTasksPage,
})

function DiscussionTasksPage() {
	const { discussionId } = Route.useParams()

	return <DiscussionTasksTab discussionId={discussionId} />
}
