import { createFileRoute } from "@tanstack/react-router"
import { DiscussionPage } from "src/components/DiscussionPage/DiscussionPage"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId",
)({
	component: DiscussionRoute,
})

function DiscussionRoute() {
	const { discussionId } = Route.useParams()

	return <DiscussionPage key={discussionId} discussionId={discussionId} />
}
