import { useNavigate, useParams, useRouter } from "@tanstack/react-router"

interface OpenDiscussionOptions {
	/** Defaults to the current route's workspace; required outside one. */
	urlName?: string
	/** Where the discussion page's back button returns; defaults to here. */
	returnTo?: string
	replace?: boolean
}

export function useOpenDiscussion() {
	const navigate = useNavigate()
	const router = useRouter()
	const { urlName: currentUrlName } = useParams({ strict: false })

	function openDiscussion(
		discussionId: number,
		{
			urlName = currentUrlName,
			returnTo = router.state.location.href,
			replace,
		}: OpenDiscussionOptions = {},
	) {
		if (!urlName) {
			throw new Error("openDiscussion needs a urlName outside a workspace")
		}

		navigate({
			to: "/workspace/$urlName/discussions/$discussionId",
			params: { urlName, discussionId: String(discussionId) },
			state: { returnTo },
			replace,
		})
	}

	return { openDiscussion }
}
