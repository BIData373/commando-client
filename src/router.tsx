import { createRouter } from "@tanstack/react-router"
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

	interface HistoryState {
		fromViewMore?: boolean
		/** Where the discussion page's back button returns to. */
		returnTo?: string
	}
}

export default router
