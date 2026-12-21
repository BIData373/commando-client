import { createRouter, type ParsedLocation } from "@tanstack/react-router"
import type { PermissionType } from "./api/model"
import { queryClient } from "./query-client"
import { routeTree } from "./routeTree.gen"

const router = createRouter({
	routeTree,
	context: { queryClient },
	notFoundMode: "root",
	scrollRestoration: true,
	getScrollRestorationKey,
	defaultPreload: "intent",
	defaultPreloadStaleTime: 0,
	defaultViewTransition: true,
})

function getScrollRestorationKey(location: ParsedLocation): string {
	const [matchedRoutes] = router.getMatchedRoutes(location.pathname)
	const byUrl = matchedRoutes.some(
		(route) => route.options.staticData?.restoreScrollByUrl,
	)

	return byUrl ? location.href : (location.state.__TSR_key ?? location.href)
}

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router
	}

	interface StaticDataRouteOption {
		/** Checked once by the workspace layout. VIEWER when left out. */
		requiredPermission?: PermissionType
		/** Restore scroll on any visit to the same URL, not only on history back. */
		restoreScrollByUrl?: boolean
	}

	interface HistoryState {
		fromViewMore?: boolean
		/** Where the discussion page's back button returns to. */
		returnTo?: string
	}
}

export default router
