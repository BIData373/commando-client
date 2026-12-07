import { createFileRoute, Navigate } from "@tanstack/react-router"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId/",
)({
	component: DiscussionDetail,
})

// No read-only discussion view exists yet, so the detail route opens the editor
function DiscussionDetail() {
	const { urlName, discussionId } = Route.useParams()

	return (
		<Navigate
			to="/workspace/$urlName/discussions/$discussionId/edit"
			params={{ urlName, discussionId }}
			search={(prev) => prev}
			replace
		/>
	)
}
