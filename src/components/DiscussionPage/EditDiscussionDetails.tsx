import { useNavigate, useParams } from "@tanstack/react-router"
import { DiscussionTab } from "src/functions/discussion-page-utils"
import { DiscussionDetailsModal } from "../Discussions/DiscussionDetailsModal"

interface EditDiscussionDetailsProps {
	/** The tab the modal opened over, and returns to on close. */
	tab: DiscussionTab
}

export function EditDiscussionDetails({ tab }: EditDiscussionDetailsProps) {
	const { urlName, discussionId } = useParams({
		from: "/workspace/$urlName/discussions/$discussionId",
	})
	const navigate = useNavigate()

	function handleClose() {
		navigate({
			to:
				tab === DiscussionTab.DOCUMENTS
					? "/workspace/$urlName/discussions/$discussionId/documents"
					: "/workspace/$urlName/discussions/$discussionId/tasks",
			params: { urlName, discussionId },
		})
	}

	return (
		<DiscussionDetailsModal
			sourceId={Number(discussionId)}
			onClose={handleClose}
		/>
	)
}
