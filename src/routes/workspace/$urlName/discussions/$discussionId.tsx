import { createFileRoute } from "@tanstack/react-router"
import { DiscussionPage } from "src/components/Discussion/DiscussionPage"
import { z } from "zod"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/$discussionId",
)({
	component: DiscussionRoute,
	// The edit modal is a search param, so it opens over whichever tab is showing and closes back to it
	validateSearch: z.object({ edit: z.boolean().optional() }),
})

function DiscussionRoute() {
	const { discussionId } = Route.useParams()

	return <DiscussionPage discussionId={discussionId} />
}
