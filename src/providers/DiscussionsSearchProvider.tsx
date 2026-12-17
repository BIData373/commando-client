import { useNavigate, useSearch } from "@tanstack/react-router"
import { createContext, type PropsWithChildren, useContext } from "react"

interface DiscussionsSearchContextValue {
	search: string
	setSearch(search: string): void
}

const DiscussionsSearchContext =
	createContext<DiscussionsSearchContextValue | null>(null)

/**
 * Shared between the cards and calendar views so switching keeps the query. Kept in
 * the URL so "back" from a discussion restores it; replaced, not pushed, per keystroke.
 */
export function DiscussionsSearchProvider({ children }: PropsWithChildren) {
	const search = useSearch({
		from: "/workspace/$urlName/discussions/_list",
		select: (params) => params.search ?? "",
	})
	const navigate = useNavigate({ from: "/workspace/$urlName/discussions/" })

	function setSearch(nextSearch: string) {
		navigate({
			search: (prev) => ({ ...prev, search: nextSearch || undefined }),
			replace: true,
			// The router animates every navigation by default, which freezes the page while typing
			viewTransition: false,
		})
	}

	return (
		<DiscussionsSearchContext.Provider value={{ search, setSearch }}>
			{children}
		</DiscussionsSearchContext.Provider>
	)
}

export function useDiscussionsSearch() {
	const context = useContext(DiscussionsSearchContext)
	if (!context) {
		throw new Error(
			"useDiscussionsSearch must be used inside a DiscussionsSearchProvider",
		)
	}
	return context
}
