import styled from "@emotion/styled"
import { createFileRoute } from "@tanstack/react-router"
import { DiscussionDocumentsTab } from "../../../../../components/DiscussionDocuments/DiscussionDocumentsTab"
import { WorkspaceTabs } from "../../../../../components/WorkspaceTabs"

// TEMPORARY: a standalone page until the discussion screen (header + tabs) exists.
// `discussions_` keeps it out of the discussions list layout.
export const Route = createFileRoute(
	"/workspace/$urlName/discussions_/$discussionId/documents",
)({
	component: DiscussionDocumentsPage,
})

function DiscussionDocumentsPage() {
	const { discussionId } = Route.useParams()

	return (
		<>
			<WorkspaceTabs />
			<Page>
				<DiscussionDocumentsTab sourceId={Number(discussionId)} />
			</Page>
		</>
	)
}

const Page = styled.div`
  padding-block: 24px;
`
