import { createFileRoute } from "@tanstack/react-router"
import { DiscussionScreen } from "src/components/DiscussionScreen/DiscussionScreen"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId",
)({
	component: DiscussionPage,
})

function DiscussionPage() {
	const { discussionId } = Route.useParams()

	return <DiscussionScreen key={discussionId} discussionId={discussionId} />
}
