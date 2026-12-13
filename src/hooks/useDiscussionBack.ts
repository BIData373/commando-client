import { useNavigate, useRouter } from "@tanstack/react-router"
import { useEffect } from "react"
import { useWorkspace } from "src/providers/WorkspaceProvider"

const RETURN_INDEX_KEY = "discussion-return-index"

interface StoredReturnIndex {
	discussionId: number
	index: number
}

function readStoredIndex(discussionId: number) {
	try {
		const stored: StoredReturnIndex = JSON.parse(
			sessionStorage.getItem(RETURN_INDEX_KEY) ?? "null",
		)

		return stored?.discussionId === discussionId ? stored.index : null
	} catch {
		return null
	}
}

function storeIndex(discussionId: number, index: number) {
	sessionStorage.setItem(
		RETURN_INDEX_KEY,
		JSON.stringify({ discussionId, index } satisfies StoredReturnIndex),
	)
}

/**
 * "Back" leaves the discussion for the screen it was entered from, however many
 * tabs and task panels were opened since. The history index of the first
 * discussion entry is kept (in session storage, so a reload keeps it); going back
 * to the entry before it restores that screen's URL state and scroll position.
 * Without such an entry (a link opened in a new tab) it goes to the discussions list.
 */
export function useDiscussionBack(discussionId: number) {
	const router = useRouter()
	const navigate = useNavigate()
	const {
		workspace: { urlName },
	} = useWorkspace()

	function getCurrentIndex() {
		return router.history.location.state.__TSR_index
	}

	useEffect(() => {
		const current = router.history.location.state.__TSR_index
		const stored = readStoredIndex(discussionId)

		if (stored === null || stored > current) {
			storeIndex(discussionId, current)
		}

		return () => {
			sessionStorage.removeItem(RETURN_INDEX_KEY)
		}
	}, [discussionId, router])

	function goBack() {
		const entryIndex = readStoredIndex(discussionId) ?? getCurrentIndex()

		if (entryIndex > 0) {
			router.history.go(entryIndex - 1 - getCurrentIndex())
			return
		}

		navigate({
			to: "/workspace/$urlName/discussions",
			params: { urlName },
		})
	}

	return { goBack }
}
