import { useNavigate } from "@tanstack/react-router"
import { useWorkspace } from "../providers/WorkspaceProvider"

export function useOpenDiscussion() {
	const navigate = useNavigate()
	const {
		workspace: { urlName },
	} = useWorkspace()

	function openDiscussion(discussionId: number) {
		navigate({
			to: "/workspace/$urlName/discussions/$discussionId",
			params: { urlName, discussionId: String(discussionId) },
			search: (prev) => prev,
		})
	}

	return { openDiscussion }
}
