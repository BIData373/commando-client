import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router"
import { PermissionType } from "src/api/model"
import { useOpenDiscussion } from "src/hooks/useOpenDiscussion"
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
	const router = useRouter()
	const { openDiscussion } = useOpenDiscussion()

	function handleClose() {
		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			search: (prev) => prev,
		})
	}

	function handleCreated(discussionId: number) {
		const { href: listHref } = router.buildLocation({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
			search: (prev) => prev,
		})

		openDiscussion(discussionId, { returnTo: listHref, replace: true })
	}

	return (
		<DiscussionDetailsModal onClose={handleClose} onCreated={handleCreated} />
	)
}
