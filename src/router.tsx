import { createRouter } from "@tanstack/react-router"
import type { PermissionType } from "./api/model"
import { queryClient } from "./query-client"
import { routeTree } from "./routeTree.gen"

const router = createRouter({
	routeTree,
	context: { queryClient },
	notFoundMode: "root",
	scrollRestoration: true,
	defaultPreload: "intent",
	defaultPreloadStaleTime: 0,
	defaultViewTransition: true,
})

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router
	}

	interface StaticDataRouteOption {
		/** What the route needs on its workspace, checked once by the workspace layout. VIEWER when left out. */
		permission?: PermissionType
	}

	interface HistoryState {
		fromViewMore?: boolean
		/** Where the discussion page's back button returns to. */
		returnTo?: string
	}
}

export default router
