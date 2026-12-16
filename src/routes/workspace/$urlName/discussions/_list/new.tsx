import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { DiscussionDetailsModal } from "../../../../../components/Discussions/DiscussionDetailsModal"

export const Route = createFileRoute(
	"/workspace/$urlName/discussions/_list/new",
)({
	component: NewDiscussion,
	staticData: { requiredPermission: PermissionType.MANAGER },
})

function NewDiscussion() {
	const { urlName } = Route.useParams()
	const navigate = useNavigate()

	function handleClose() {
		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			search: (prev) => prev,
		})
	}

	return <DiscussionDetailsModal onClose={handleClose} />
}
