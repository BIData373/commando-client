import { createFileRoute, Navigate } from "@tanstack/react-router"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId/",
)({
	component: DiscussionIndex,
})

// The screen opens on the tasks tab
function DiscussionIndex() {
	const { urlName, discussionId } = Route.useParams()

	return (
		<Navigate
			to="/workspace/$urlName/discussions/$discussionId/tasks"
			params={{ urlName, discussionId }}
			replace
		/>
	)
}
