import { useNavigate, useRouter } from "@tanstack/react-router"
import { useState } from "react"
import { useWorkspace } from "src/providers/WorkspaceProvider"

/**
 * "Back" leaves the discussion for the screen it was entered from, however many tabs and
 * task panels were opened since: the screen stays mounted across them, so the history index
 * it mounted at is the discussion's first entry. Without an entry before it, such as a link
 * opened in a new tab, it goes to the discussions list.
 */
export function useDiscussionBack() {
	const router = useRouter()
	const navigate = useNavigate()
	const {
		workspace: { urlName },
	} = useWorkspace()
	const [entryIndex] = useState(() => router.history.location.state.__TSR_index)

	function goBack() {
		if (entryIndex > 0) {
			router.history.go(
				entryIndex - 1 - router.history.location.state.__TSR_index,
			)
			return
		}

		navigate({ to: "/workspace/$urlName/discussions", params: { urlName } })
	}

	return { goBack }
}
