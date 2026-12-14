import {
	createContext,
	type PropsWithChildren,
	useContext,
	useState,
} from "react"

interface DiscussionsSearchContextValue {
	search: string
	setSearch(search: string): void
}

const DiscussionsSearchContext =
	createContext<DiscussionsSearchContextValue | null>(null)

/** Shared between the cards and calendar views so switching keeps the query */
export function DiscussionsSearchProvider({ children }: PropsWithChildren) {
	const [search, setSearch] = useState("")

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
