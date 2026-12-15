import { useNavigate, useRouter } from "@tanstack/react-router"
import { useWorkspace } from "../providers/WorkspaceProvider"

export function useOpenDiscussion() {
	const navigate = useNavigate()
	const router = useRouter()
	const {
		workspace: { urlName },
	} = useWorkspace()

	function openDiscussion(discussionId: number) {
		navigate({
			to: "/workspace/$urlName/discussions/$discussionId",
			params: { urlName, discussionId: String(discussionId) },
			state: { returnTo: router.state.location.href },
		})
	}

	return { openDiscussion }
}
